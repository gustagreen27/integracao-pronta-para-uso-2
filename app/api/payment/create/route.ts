import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const NOWPAYMENTS_API_KEY = "Z7ZR9X8-CTJMVTC-GGF01AG-KFYS3ET"
const WEBHOOK_URL = "https://pay.veriftools.blog/webhook.php"

export async function POST(request: Request) {
  try {
    const { amount, method } = await request.json()

    if (!amount || amount < 1) {
      return NextResponse.json(
        { error: "Minimum amount is $1" },
        { status: 400 }
      )
    }

    // Get current user
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in" },
        { status: 401 }
      )
    }

    // Map method to pay_currency
    let pay_currency = "btc"
    if (method === "bitcart_usdt" || method === "usdt") {
      pay_currency = "usdttrc20"
    } else if (method === "Solana" || method === "sol") {
      pay_currency = "sol"
    } else if (method === "ltc") {
      pay_currency = "ltc"
    }

    // Create deposit record in database
    const { data: deposit, error: depositError } = await supabase
      .from("deposits")
      .insert({
        user_id: user.id,
        amount: parseFloat(amount),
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

    // Create payment via NOWPayments API
    const postData = {
      price_amount: parseFloat(amount),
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
        "x-api-key": NOWPAYMENTS_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(postData),
    })

    const apiData = await response.json()

    if (!response.ok || !apiData.pay_address) {
      return NextResponse.json(
        { error: apiData.message || "Failed to create payment" },
        { status: 400 }
      )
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
    let coinIcon = "https://pay.veriftools.fans/imlegacy/bitcoin.svg"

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

    return NextResponse.json({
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
    })
  } catch (error) {
    console.error("Payment creation error:", error)
    return NextResponse.json(
      { error: "Failed to create payment" },
      { status: 500 }
    )
  }
}
