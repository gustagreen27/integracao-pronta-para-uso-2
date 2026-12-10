import { NextRequest, NextResponse } from "next/server"
import { createAdminClient, createClient } from "@/lib/supabase/server"
import {
  ConfigError,
  NOWPAYMENTS_API_BASE,
  getApiKey,
  getCallbackUrl,
  parseDepositAmount,
  resolvePayCurrency,
} from "@/lib/payments/nowpayments"

export const dynamic = "force-dynamic"

interface PaymentResult {
  success: boolean
  error?: string
  payment?: {
    payment_id: string
    pay_address: string
    pay_amount: number
    pay_currency: string
    price_amount: number
    price_currency: string
    order_id: string
    coin_label: string
    coin_symbol: string
    coin_icon: string
    exchange_rate: string
  }
}

async function createPayment(rawAmount: unknown, method: unknown): Promise<PaymentResult> {
  try {
    const amount = parseDepositAmount(rawAmount)
    if (amount === null) {
      return { success: false, error: "Amount must be between $1 and $10,000 (max 2 decimals)" }
    }
    const pay_currency = resolvePayCurrency(method)
    if (!pay_currency) return { success: false, error: "Unsupported payment method" }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return { success: false, error: "You must be logged in" }

    let apiKey: string
    let callbackUrl: string
    try {
      apiKey = getApiKey()
      callbackUrl = getCallbackUrl()
    } catch (e) {
      if (e instanceof ConfigError) {
        console.error("[payment/create] configuration error:", e.message)
        return { success: false, error: "Payment system is temporarily unavailable" }
      }
      throw e
    }

    // Deposits are created by the backend only (users cannot insert them via RLS).
    const admin = createAdminClient()
    const { data: deposit, error: depositError } = await admin
      .from("deposits")
      .insert({ user_id: user.id, amount, status: "pending", payment_method: pay_currency, price_currency: "usd" })
      .select("id")
      .single()
    if (depositError || !deposit) {
      console.error("[payment/create] deposit insert failed:", depositError?.code)
      return { success: false, error: "Failed to create payment" }
    }
    const orderId: string = deposit.id

    const response = await fetch(`${NOWPAYMENTS_API_BASE}/payment`, {
      method: "POST",
      headers: { "x-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        price_amount: amount,
        price_currency: "usd",
        pay_currency,
        order_id: orderId,
        order_description: `Top up $${amount} - Deposit ${orderId}`,
        ipn_callback_url: callbackUrl,
        is_fixed_rate: false,
        is_fee_paid_by_user: false,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    })
    const apiData = await response.json().catch(() => ({}))

    if (!response.ok || !apiData.pay_address || apiData.payment_id == null) {
      await admin.from("deposits").update({ status: "failed", updated_at: new Date().toISOString() }).eq("id", orderId)
      return { success: false, error: apiData.message || "Failed to create payment" }
    }

    await admin
      .from("deposits")
      .update({
        crypto_amount: apiData.pay_amount,
        crypto_currency: String(apiData.pay_currency).toUpperCase(),
        crypto_address: apiData.pay_address,
        payment_id: String(apiData.payment_id),
        updated_at: new Date().toISOString(),
      })
      .eq("id", orderId)

    // Get coin label and icon
    let coinLabel = "Bitcoin"
    let coinSymbol = "BTC"
    let coinIcon = "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Bitcoin.svg/120px-Bitcoin.svg.png"

    if (pay_currency === "usdttrc20") {
      coinLabel = "Tether"
      coinSymbol = "USDT"
      coinIcon = "https://cryptologos.cc/logos/tether-usdt-logo.svg"
    } else if (pay_currency === "ltc") {
      coinLabel = "Litecoin"
      coinSymbol = "LTC"
      coinIcon = "https://pay.veriftools.fans/imlegacy/litecoin.svg"
    } else if (pay_currency === "sol") {
      coinLabel = "Solana"
      coinSymbol = "SOL"
      coinIcon = "https://cryptologos.cc/logos/solana-sol-logo.svg"
    }

    return {
      success: true,
      payment: {
        payment_id: apiData.payment_id,
        pay_address: apiData.pay_address,
        pay_amount: apiData.pay_amount,
        pay_currency: apiData.pay_currency,
        price_amount: amount,
        price_currency: "USD",
        order_id: orderId,
        coin_label: coinLabel,
        coin_symbol: coinSymbol,
        coin_icon: coinIcon,
        exchange_rate: (amount / apiData.pay_amount).toFixed(2),
      },
    }
  } catch (error) {
    console.error("Payment creation error:", error)
    return { success: false, error: "Failed to create payment" }
  }
}

// GET handler for currency change redirect
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const amount = searchParams.get("amount")
  const currency = searchParams.get("currency")

  if (!amount || !currency) {
    return NextResponse.redirect(new URL("/cart", request.url))
  }

  const result = await createPayment(amount, currency)

  if (!result.success || !result.payment) {
    return NextResponse.redirect(new URL(`/cart?error=${encodeURIComponent(result.error || "Payment failed")}`, request.url))
  }

  // Redirect to checkout with payment data
  const paymentData = Buffer.from(JSON.stringify(result.payment)).toString("base64")
  return NextResponse.redirect(new URL(`/checkout?data=${paymentData}`, request.url))
}

// POST handler for form submission
export async function POST(request: Request) {
  try {
    const { amount, method } = await request.json()

    const result = await createPayment(amount, method)

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      payment: result.payment,
    })
  } catch (error) {
    console.error("Payment creation error:", error)
    return NextResponse.json(
      { error: "Failed to create payment" },
      { status: 500 }
    )
  }
}
