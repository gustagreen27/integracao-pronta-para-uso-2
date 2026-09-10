import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"

// Use environment variable for webhook URL or fallback to production URL
const WEBHOOK_URL = process.env.NEXT_PUBLIC_APP_URL 
  ? `${process.env.NEXT_PUBLIC_APP_URL}/api/webhook/nowpayments`
  : "https://veriftools.works/api/webhook/nowpayments"

// Get NOWPayments API key from database
async function getNowPaymentsApiKey(): Promise<string | null> {
  const configuredEnvKey = process.env.NOWPAYMENTS_API_KEY
  if (configuredEnvKey?.trim()) return configuredEnvKey.trim()

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    console.error("Missing Supabase credentials")
    return null
  }

  const supabaseAdmin = createAdminClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const { data, error } = await supabaseAdmin
    .from("settings")
    .select("value")
    .eq("key", "nowpayments_api_key")
    .single()

  if (error || !data) {
    console.error("Error fetching API key:", error)
    return null
  }

  // Parse JSON value (stored as quoted string)
  try {
    return JSON.parse(data.value)
  } catch {
    return data.value
  }
}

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

async function createPayment(amount: number, method: string): Promise<PaymentResult> {
  try {
    if (!amount || amount < 1) {
      return { success: false, error: "Minimum amount is $1" }
    }

    // Get current user
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "You must be logged in" }
    }

    // Map method to pay_currency
    let pay_currency = "btc"
    if (method === "bitcart_usdt" || method === "usdt" || method === "usdttrc20") {
      pay_currency = "usdttrc20"
    } else if (method === "Solana" || method === "sol") {
      pay_currency = "sol"
    } else if (method === "ltc" || method === "litecoin") {
      pay_currency = "ltc"
    } else if (method === "btc" || method === "bitcoin") {
      pay_currency = "btc"
    }

    // Create deposit record in database
    const { data: deposit, error: depositError } = await supabase
      .from("deposits")
      .insert({
        user_id: user.id,
        amount: amount,
        status: "pending",
        payment_method: pay_currency,
      })
      .select()
      .single()

    if (depositError) {
      console.error("Deposit error:", depositError)
      // Continue without deposit record if table doesn't exist
    }

    const orderId = deposit?.id || `order_${Date.now()}`

    // Get API key from database
    const apiKey = await getNowPaymentsApiKey()
    if (!apiKey) {
      return {
        success: false,
        error: "Payment system not configured. Add NOWPayments API key in Admin > Settings.",
      }
    }

    // Create payment via NOWPayments API
    const postData = {
      price_amount: amount,
      price_currency: "usd",
      pay_currency: pay_currency,
      order_id: orderId.toString(),
      order_description: `Top up $${amount} - User ${user.email}`,
      ipn_callback_url: WEBHOOK_URL,
      is_fixed_rate: false,
      is_fee_paid_by_user: false,
    }

    const response = await fetch("https://api.nowpayments.io/v1/payment", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(postData),
    })

    const apiData = await response.json()

    if (!response.ok || !apiData.pay_address) {
      return { success: false, error: apiData.message || "Failed to create payment" }
    }

    // Update deposit with crypto details
    if (deposit?.id) {
      await supabase
        .from("deposits")
        .update({
          crypto_amount: apiData.pay_amount,
          crypto_currency: apiData.pay_currency.toUpperCase(),
          crypto_address: apiData.pay_address,
          payment_id: apiData.payment_id,
        })
        .eq("id", deposit.id)
    }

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
        order_id: orderId.toString(),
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

  const result = await createPayment(parseFloat(amount), currency)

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
