import { NextRequest, NextResponse } from "next/server"
import { apiRequest, getUser } from "@/lib/auth/server"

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
    // Validate amount client-side before calling backend
    const amount = typeof rawAmount === "string" ? parseFloat(rawAmount) : Number(rawAmount)
    if (!Number.isFinite(amount) || amount < 1 || amount > 10000) {
      return { success: false, error: "Amount must be between $1 and $10,000" }
    }

    // Round to 2 decimals
    const roundedAmount = Math.round(amount * 100) / 100

    // Check authentication
    const user = await getUser()
    if (!user) {
      return { success: false, error: "You must be logged in" }
    }

    // Call backend to create deposit and NOWPayments payment
    const { data, error } = await apiRequest<{
      payment_id: string
      pay_address: string
      pay_amount: number
      pay_currency: string
      deposit_id: string
    }>("/api/deposits", {
      method: "POST",
      body: JSON.stringify({
        amount: roundedAmount,
        currency: String(method || "btc").toLowerCase(),
      }),
    })

    if (error || !data) {
      return { success: false, error: error || "Failed to create payment" }
    }

    // Get coin label and icon based on payment method
    let coinLabel = "Bitcoin"
    let coinSymbol = "BTC"
    let coinIcon = "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Bitcoin.svg/120px-Bitcoin.svg.png"

    const payCurrency = String(data.pay_currency || method).toLowerCase()
    if (payCurrency === "usdttrc20" || payCurrency === "usdt") {
      coinLabel = "Tether"
      coinSymbol = "USDT"
      coinIcon = "https://cryptologos.cc/logos/tether-usdt-logo.svg"
    } else if (payCurrency === "ltc") {
      coinLabel = "Litecoin"
      coinSymbol = "LTC"
      coinIcon = "data:image/svg+xml,%3Csvg id='Layer_1' data-name='Layer 1' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 82.6 82.6'%3E%3Ctitle%3Elitecoin-ltc-logo%3C/title%3E%3Ccircle cx='41.3' cy='41.3' r='36.83' style='fill:%23fff'/%3E%3Cpath d='M41.3,0A41.3,41.3,0,1,0,82.6,41.3h0A41.18,41.18,0,0,0,41.54,0ZM42,42.7,37.7,57.2h23a1.16,1.16,0,0,1,1.2,1.12v.38l-2,6.9a1.49,1.49,0,0,1-1.5,1.1H23.2l5.9-20.1-6.6,2L24,44l6.6-2,8.3-28.2a1.51,1.51,0,0,1,1.5-1.1h8.9a1.16,1.16,0,0,1,1.2,1.12v.38L43.5,38l6.6-2-1.4,4.8Z' style='fill:%23345d9d'/%3E%3C/svg%3E"
    } else if (payCurrency === "sol") {
      coinLabel = "Solana"
      coinSymbol = "SOL"
      coinIcon = "https://cryptologos.cc/logos/solana-sol-logo.svg"
    }

    return {
      success: true,
      payment: {
        payment_id: String(data.payment_id),
        pay_address: data.pay_address,
        pay_amount: data.pay_amount,
        pay_currency: data.pay_currency,
        price_amount: data.price_amount || roundedAmount,
        price_currency: data.price_currency || "USD",
        order_id: data.order_id || data.deposit_id,
        coin_label: coinLabel,
        coin_symbol: coinSymbol,
        coin_icon: coinIcon,
        exchange_rate: data.pay_amount ? (roundedAmount / data.pay_amount).toFixed(2) : "1.00",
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