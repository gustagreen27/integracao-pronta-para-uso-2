import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/server"
import { fetchPayment, handleIpn, type ProcessArgs } from "@/lib/payments/nowpayments"

export const dynamic = "force-dynamic"

// NOWPayments IPN endpoint. Path kept unchanged so callbacks of existing payments keep working.
// Every notification must carry a valid x-nowpayments-sig (HMAC-SHA512 with NOWPAYMENTS_IPN_SECRET);
// the payment is then re-fetched from the NOWPayments API and applied atomically in the database.
export async function POST(request: NextRequest) {
  const secret = process.env.NOWPAYMENTS_IPN_SECRET?.trim() ?? ""
  if (!secret) {
    console.error("[nowpayments] NOWPAYMENTS_IPN_SECRET is not configured; rejecting IPN")
  }

  try {
    const rawBody = await request.text()
    const result = await handleIpn(rawBody, request.headers.get("x-nowpayments-sig"), {
      secret,
      fetchPayment: (paymentId) => fetchPayment(paymentId),
      processPayment: async (a: ProcessArgs) => {
        const { data, error } = await createAdminClient().rpc("process_nowpayments_payment", {
          p_deposit_id: a.depositId,
          p_payment_id: a.paymentId,
          p_status: a.status,
          p_price_amount: a.priceAmount,
          p_price_currency: a.priceCurrency,
          p_actually_paid: a.actuallyPaid,
          p_pay_currency: a.payCurrency,
        })
        if (error) throw new Error(`process_nowpayments_payment failed: ${error.code ?? ""}`)
        return String(data)
      },
      log: (msg, data) => console.log(`[nowpayments] ${msg}`, data ?? ""),
    })
    return NextResponse.json(result.body, { status: result.status })
  } catch (error) {
    console.error("[nowpayments] webhook error:", (error as Error).message)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ status: "ok" })
}
