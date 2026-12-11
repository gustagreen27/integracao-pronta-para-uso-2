import crypto from "node:crypto"

// Server-only NOWPayments helpers. Never import this from client components.

export const NOWPAYMENTS_API_BASE = "https://api.nowpayments.io/v1"

export class ConfigError extends Error {}

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) throw new ConfigError(`${name} is not configured`)
  return value
}

export function getApiKey(): string {
  return requiredEnv("NOWPAYMENTS_API_KEY")
}

export function getIpnSecret(): string {
  return requiredEnv("NOWPAYMENTS_IPN_SECRET")
}

/**
 * Callback URL sent to NOWPayments as ipn_callback_url.
 * Read at request time (not build time) so it can be changed in Coolify with a restart only.
 */
export function getCallbackUrl(): string {
  const raw = requiredEnv("NOWPAYMENTS_CALLBACK_URL")
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new ConfigError("NOWPAYMENTS_CALLBACK_URL is not a valid URL")
  }
  if (url.protocol !== "https:") throw new ConfigError("NOWPAYMENTS_CALLBACK_URL must use https")
  if (url.username || url.password) throw new ConfigError("NOWPAYMENTS_CALLBACK_URL must not contain credentials")
  return url.toString()
}

// ---------------------------------------------------------------------------
// Signature (https://documenter.getpostman.com/view/7907941/2s93JusNJt#api-documentation
// "IPN": sort keys recursively, JSON.stringify, HMAC-SHA512 with the IPN secret, hex)

export function sortObject(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortObject)
  if (value && typeof value === "object") {
    return Object.keys(value as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortObject((value as Record<string, unknown>)[key])
        return acc
      }, {})
  }
  return value
}

export function signPayload(payload: unknown, secret: string): string {
  return crypto.createHmac("sha512", secret).update(JSON.stringify(sortObject(payload))).digest("hex")
}

export function verifySignature(payload: unknown, signature: string | null | undefined, secret: string): boolean {
  if (!secret || !signature) return false
  const sig = signature.trim().toLowerCase()
  if (!/^[0-9a-f]{128}$/.test(sig)) return false
  const expected = Buffer.from(signPayload(payload, secret), "hex")
  const received = Buffer.from(sig, "hex")
  return expected.length === received.length && crypto.timingSafeEqual(expected, received)
}

// ---------------------------------------------------------------------------
// NOWPayments API

export interface NowPayment {
  payment_id: string
  payment_status: string
  order_id: string | null
  price_amount: number
  price_currency: string
  pay_currency: string
  actually_paid: number | null
}

export class UpstreamError extends Error {}

export async function fetchPayment(
  paymentId: string,
  opts: { apiKey?: string; fetchImpl?: typeof fetch; timeoutMs?: number; baseUrl?: string } = {},
): Promise<NowPayment> {
  if (!/^\d{1,20}$/.test(paymentId)) throw new UpstreamError("invalid payment id")
  const apiKey = opts.apiKey ?? getApiKey()
  const doFetch = opts.fetchImpl ?? fetch
  let res: Response
  try {
    res = await doFetch(`${opts.baseUrl ?? NOWPAYMENTS_API_BASE}/payment/${paymentId}`, {
      headers: { "x-api-key": apiKey },
      cache: "no-store",
      signal: AbortSignal.timeout(opts.timeoutMs ?? 10_000),
    })
  } catch (e) {
    throw new UpstreamError(`NOWPayments unreachable: ${(e as Error).name}`)
  }
  if (!res.ok) throw new UpstreamError(`NOWPayments responded ${res.status}`)
  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null
  if (!data || data.payment_id == null || typeof data.payment_status !== "string") {
    throw new UpstreamError("NOWPayments returned an unexpected body")
  }
  return {
    payment_id: String(data.payment_id),
    payment_status: data.payment_status,
    order_id: data.order_id == null ? null : String(data.order_id),
    price_amount: Number(data.price_amount),
    price_currency: String(data.price_currency ?? "").toLowerCase(),
    pay_currency: String(data.pay_currency ?? "").toLowerCase(),
    actually_paid: data.actually_paid == null ? null : Number(data.actually_paid),
  }
}

// ---------------------------------------------------------------------------
// IPN handling (framework-independent, dependencies injected for testing)

export interface ProcessArgs {
  depositId: string
  paymentId: string
  status: string
  priceAmount: number
  priceCurrency: string
  actuallyPaid: number | null
  payCurrency: string
}

export interface IpnDeps {
  secret: string
  fetchPayment: (paymentId: string) => Promise<NowPayment>
  processPayment: (args: ProcessArgs) => Promise<string>
  log?: (msg: string, data?: Record<string, unknown>) => void
}

export interface IpnResult {
  status: number
  body: Record<string, unknown>
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Results after which NOWPayments should stop retrying. */
const FINAL_RESULTS = new Set(["credited", "already_credited", "unknown_status"])

export async function handleIpn(rawBody: string, signature: string | null, deps: IpnDeps): Promise<IpnResult> {
  const log = deps.log ?? (() => {})

  if (!deps.secret) return { status: 503, body: { error: "IPN not configured" } }
  if (!signature) return { status: 401, body: { error: "Missing signature" } }

  let payload: Record<string, unknown>
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return { status: 400, body: { error: "Invalid JSON" } }
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { status: 400, body: { error: "Invalid payload" } }
  }

  if (!verifySignature(payload, signature, deps.secret)) {
    log("ipn_invalid_signature")
    return { status: 401, body: { error: "Invalid signature" } }
  }

  const paymentId = payload.payment_id == null ? "" : String(payload.payment_id)
  const orderId = payload.order_id == null ? "" : String(payload.order_id)
  if (!/^\d{1,20}$/.test(paymentId) || !UUID_RE.test(orderId)) {
    log("ipn_bad_identifiers", { paymentId })
    return { status: 400, body: { error: "Invalid identifiers" } }
  }

  // Source of truth: the NOWPayments API, not the webhook body.
  let payment: NowPayment
  try {
    payment = await deps.fetchPayment(paymentId)
  } catch (e) {
    log("ipn_upstream_error", { paymentId, error: (e as Error).message })
    return { status: 502, body: { error: "Could not confirm payment" } } // NOWPayments retries
  }

  if (payment.payment_id !== paymentId || payment.order_id !== orderId) {
    log("ipn_identity_mismatch", { paymentId })
    return { status: 409, body: { error: "Payment does not match notification" } }
  }

  const result = await deps.processPayment({
    depositId: orderId,
    paymentId,
    status: payment.payment_status,
    priceAmount: payment.price_amount,
    priceCurrency: payment.price_currency,
    actuallyPaid: payment.actually_paid,
    payCurrency: payment.pay_currency,
  })
  log("ipn_processed", { paymentId, status: payment.payment_status, result })

  if (result === "deposit_not_found") return { status: 404, body: { result } }
  if (/_mismatch$/.test(result)) return { status: 409, body: { result } }
  return { status: 200, body: { result, final: FINAL_RESULTS.has(result) } }
}

// ---------------------------------------------------------------------------
// Payment creation input validation

export const PAY_CURRENCIES: Record<string, string> = {
  btc: "btc",
  bitcoin: "btc",
  usdt: "usdttrc20",
  usdttrc20: "usdttrc20",
  bitcart_usdt: "usdttrc20",
  sol: "sol",
  solana: "sol",
  ltc: "ltc",
  litecoin: "ltc",
}

export const MIN_DEPOSIT = 1
export const MAX_DEPOSIT = 10_000

export function parseDepositAmount(input: unknown): number | null {
  const n = typeof input === "string" ? Number(input) : input
  if (typeof n !== "number" || !Number.isFinite(n)) return null
  if (n < MIN_DEPOSIT || n > MAX_DEPOSIT) return null
  if (Number(n.toFixed(2)) !== n) return null // max 2 decimals
  return n
}

export function resolvePayCurrency(method: unknown): string | null {
  if (typeof method !== "string") return null
  return PAY_CURRENCIES[method.trim().toLowerCase()] ?? null
}
