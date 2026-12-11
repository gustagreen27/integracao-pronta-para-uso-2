// Run: node --experimental-strip-types --test tests/
import { test } from "node:test"
import assert from "node:assert/strict"
import http from "node:http"
import {
  fetchPayment, getCallbackUrl, handleIpn, parseDepositAmount, resolvePayCurrency,
  signPayload, verifySignature, UpstreamError, type NowPayment, type ProcessArgs,
} from "../lib/payments/nowpayments.ts"

const SECRET = "test-secret-not-real"
const DEPOSIT = "11111111-2222-4333-8444-555555555555"
const ipn = (o: Record<string, unknown> = {}) => ({
  payment_id: 5077125051, payment_status: "finished", order_id: DEPOSIT,
  price_amount: 50, price_currency: "usd", pay_currency: "btc", actually_paid: 0.0007, ...o,
})
const apiPayment = (o: Partial<NowPayment> = {}): NowPayment => ({
  payment_id: "5077125051", payment_status: "finished", order_id: DEPOSIT,
  price_amount: 50, price_currency: "usd", pay_currency: "btc", actually_paid: 0.0007, ...o,
})
function deps(o: { payment?: NowPayment | Error; result?: string } = {}) {
  const calls: ProcessArgs[] = []
  return {
    calls,
    d: {
      secret: SECRET,
      fetchPayment: async () => { if (o.payment instanceof Error) throw o.payment; return o.payment ?? apiPayment() },
      processPayment: async (a: ProcessArgs) => { calls.push(a); return o.result ?? "credited" },
    },
  }
}
const send = (body: object, d: any, sig?: string | null) => {
  const raw = JSON.stringify(body)
  return handleIpn(raw, sig === undefined ? signPayload(body, SECRET) : sig, d)
}

test("signature: valid, key order independent, nested sorted", () => {
  const p = { b: 1, a: { d: 2, c: 3 } }
  assert.ok(verifySignature({ a: { c: 3, d: 2 }, b: 1 }, signPayload(p, SECRET), SECRET))
  assert.ok(verifySignature(p, signPayload(p, SECRET).toUpperCase(), SECRET))
})
test("signature: rejects wrong secret, tampered body, garbage, empty", () => {
  const p = ipn(); const sig = signPayload(p, SECRET)
  assert.equal(verifySignature(p, signPayload(p, "other"), SECRET), false)
  assert.equal(verifySignature({ ...p, price_amount: 5000 }, sig, SECRET), false)
  assert.equal(verifySignature(p, "abc", SECRET), false)
  assert.equal(verifySignature(p, sig.slice(0, 127) + "z", SECRET), false)
  assert.equal(verifySignature(p, "", SECRET), false)
  assert.equal(verifySignature(p, sig, ""), false)
})

test("ipn: missing signature -> 401, nothing processed", async () => {
  const { d, calls } = deps(); const r = await send(ipn(), d, null)
  assert.equal(r.status, 401); assert.equal(calls.length, 0)
})
test("ipn: invalid signature -> 401", async () => {
  const { d, calls } = deps(); const r = await send(ipn(), d, "0".repeat(128))
  assert.equal(r.status, 401); assert.equal(calls.length, 0)
})
test("ipn: no secret configured -> 503 even with signature", async () => {
  const { d, calls } = deps(); const r = await send(ipn(), { ...d, secret: "" })
  assert.equal(r.status, 503); assert.equal(calls.length, 0)
})
test("ipn: invalid JSON -> 400", async () => {
  const { d } = deps(); const r = await handleIpn("{nope", "a".repeat(128), d)
  assert.equal(r.status, 400)
})
test("ipn: bad identifiers -> 400", async () => {
  const { d, calls } = deps()
  assert.equal((await send(ipn({ order_id: "order_123" }), d)).status, 400)
  assert.equal((await send(ipn({ payment_id: "1;drop" }), d)).status, 400)
  assert.equal(calls.length, 0)
})
test("ipn: tampered amount in signed body is ignored; API values are used", async () => {
  const { d, calls } = deps(); const r = await send(ipn({ price_amount: 99999, payment_status: "finished" }), d)
  assert.equal(r.status, 200); assert.equal(calls[0].priceAmount, 50)
})
test("ipn: body says finished but API says waiting -> processed as waiting", async () => {
  const { d, calls } = deps({ payment: apiPayment({ payment_status: "waiting" }), result: "status_pending" })
  const r = await send(ipn(), d); assert.equal(r.status, 200); assert.equal(calls[0].status, "waiting")
})
test("ipn: API order_id differs from notification -> 409, nothing processed", async () => {
  const { d, calls } = deps({ payment: apiPayment({ order_id: "99999999-2222-4333-8444-555555555555" }) })
  assert.equal((await send(ipn(), d)).status, 409); assert.equal(calls.length, 0)
})
test("ipn: NOWPayments unreachable -> 502 (retry), nothing processed", async () => {
  const { d, calls } = deps({ payment: new UpstreamError("down") })
  assert.equal((await send(ipn(), d)).status, 502); assert.equal(calls.length, 0)
})
test("ipn: DB mismatch results map to 409/404; duplicate to 200", async () => {
  assert.equal((await send(ipn(), deps({ result: "amount_mismatch" }).d)).status, 409)
  assert.equal((await send(ipn(), deps({ result: "deposit_not_found" }).d)).status, 404)
  const r = await send(ipn(), deps({ result: "already_credited" }).d)
  assert.equal(r.status, 200); assert.equal(r.body.final, true)
})

test("fetchPayment: against a local mock server (ok, 500, bad body, timeout)", async () => {
  let mode = "ok"
  const srv = http.createServer((req, res) => {
    assert.equal(req.headers["x-api-key"], "k")
    if (mode === "ok") { res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ payment_id: 7, payment_status: "finished", order_id: DEPOSIT, price_amount: "50", price_currency: "USD", pay_currency: "BTC", actually_paid: 1 })) }
    else if (mode === "500") { res.statusCode = 500; res.end("x") }
    else if (mode === "bad") { res.end("not json") }
    else { setTimeout(() => res.end("{}"), 2000) }
  })
  await new Promise<void>((r) => srv.listen(0, r))
  const baseUrl = `http://127.0.0.1:${(srv.address() as any).port}`
  try {
    const p = await fetchPayment("7", { apiKey: "k", baseUrl })
    assert.deepEqual([p.payment_id, p.price_amount, p.price_currency], ["7", 50, "usd"])
    for (const m of ["500", "bad", "slow"]) {
      mode = m
      await assert.rejects(fetchPayment("7", { apiKey: "k", baseUrl, timeoutMs: 300 }), UpstreamError)
    }
    await assert.rejects(fetchPayment("../x", { apiKey: "k", baseUrl }), UpstreamError)
  } finally { srv.closeAllConnections(); srv.close() }
})

test("callback url: https only, no hardcoded fallback", () => {
  const old = process.env.NOWPAYMENTS_CALLBACK_URL
  delete process.env.NOWPAYMENTS_CALLBACK_URL; assert.throws(getCallbackUrl)
  process.env.NOWPAYMENTS_CALLBACK_URL = "http://x.example/api/webhook/nowpayments"; assert.throws(getCallbackUrl)
  process.env.NOWPAYMENTS_CALLBACK_URL = "https://u:p@x.example/a"; assert.throws(getCallbackUrl)
  process.env.NOWPAYMENTS_CALLBACK_URL = "https://pay.any-domain.example/api/webhook/nowpayments"
  assert.equal(getCallbackUrl(), "https://pay.any-domain.example/api/webhook/nowpayments")
  if (old === undefined) delete process.env.NOWPAYMENTS_CALLBACK_URL; else process.env.NOWPAYMENTS_CALLBACK_URL = old
})
test("amount and currency validation", () => {
  assert.equal(parseDepositAmount(10.01), 10.01); assert.equal(parseDepositAmount("25"), 25)
  for (const v of [0, 0.5, -5, 10.001, 10001, NaN, Infinity, "abc", null]) assert.equal(parseDepositAmount(v), null)
  assert.equal(resolvePayCurrency("Bitcoin"), "btc"); assert.equal(resolvePayCurrency("Solana"), "sol")
  assert.equal(resolvePayCurrency("doge"), null)
})
