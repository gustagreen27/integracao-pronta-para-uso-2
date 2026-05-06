import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import crypto from "crypto"

// NOWPayments IPN Statuses
// waiting - waiting for payment
// confirming - payment detected, waiting for confirmations
// confirmed - payment confirmed
// sending - sending to destination
// partially_paid - partial payment received
// finished - payment completed
// failed - payment failed
// refunded - payment refunded
// expired - payment expired

interface IPNPayload {
  payment_id: number
  payment_status: string
  pay_address: string
  price_amount: number
  price_currency: string
  pay_amount: number
  pay_currency: string
  order_id: string
  order_description: string
  actually_paid: number
  actually_paid_at_fiat?: number
  outcome_amount?: number
  outcome_currency?: string
}

// Get IPN secret from database
async function getIPNSecret(): Promise<string | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    return null
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const { data } = await supabase
    .from("settings")
    .select("value")
    .eq("key", "nowpayments_ipn_secret")
    .single()

  if (!data) return null

  try {
    return JSON.parse(data.value)
  } catch {
    return data.value
  }
}

// Recursively sort object keys (required by NOWPayments)
function sortObject(obj: Record<string, unknown>): Record<string, unknown> {
  return Object.keys(obj).sort().reduce(
    (result: Record<string, unknown>, key: string) => {
      const value = obj[key]
      result[key] = (value && typeof value === 'object' && !Array.isArray(value)) 
        ? sortObject(value as Record<string, unknown>) 
        : value
      return result
    },
    {}
  )
}

// Verify IPN signature using NOWPayments method
function verifySignature(payload: Record<string, unknown>, signature: string, secret: string): boolean {
  const sortedPayload = sortObject(payload)
  const hmac = crypto.createHmac("sha512", secret)
  hmac.update(JSON.stringify(sortedPayload))
  const calculatedSignature = hmac.digest("hex")
  return calculatedSignature === signature
}

// Create Supabase admin client
function getSupabaseAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Missing Supabase credentials")
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get("x-nowpayments-sig")

    console.log("[v0] NOWPayments webhook received")

    // Parse payload
    let payload: IPNPayload
    try {
      payload = JSON.parse(body)
    } catch {
      console.error("[v0] Invalid JSON payload")
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
    }

    console.log("[v0] Payment ID:", payload.payment_id)
    console.log("[v0] Status:", payload.payment_status)
    console.log("[v0] Order ID:", payload.order_id)

    // Verify signature if IPN secret is configured
    const ipnSecret = await getIPNSecret()
    if (ipnSecret && signature) {
      const isValid = verifySignature(payload as unknown as Record<string, unknown>, signature, ipnSecret)
      if (!isValid) {
        console.error("[v0] Invalid IPN signature")
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
      }
      console.log("[v0] IPN signature verified successfully")
    }

    const supabase = getSupabaseAdmin()

    // Find deposit by order_id (which is the deposit id)
    const { data: deposit, error: depositError } = await supabase
      .from("deposits")
      .select("*, profiles:user_id(id, balance)")
      .eq("id", payload.order_id)
      .single()

    if (depositError || !deposit) {
      // Try to find by payment_id
      const { data: depositByPaymentId } = await supabase
        .from("deposits")
        .select("*, profiles:user_id(id, balance)")
        .eq("payment_id", payload.payment_id.toString())
        .single()

      if (!depositByPaymentId) {
        console.error("[v0] Deposit not found:", payload.order_id)
        return NextResponse.json({ error: "Deposit not found" }, { status: 404 })
      }

      // Use deposit found by payment_id
      Object.assign(deposit || {}, depositByPaymentId)
    }

    // Update deposit status
    const newStatus = mapPaymentStatus(payload.payment_status)
    await supabase
      .from("deposits")
      .update({
        status: newStatus,
        payment_id: payload.payment_id.toString(),
        actually_paid: payload.actually_paid,
        updated_at: new Date().toISOString(),
      })
      .eq("id", deposit.id)

    console.log("[v0] Deposit status updated to:", newStatus)

    // Credit balance only when payment is confirmed or finished
    if (
      (payload.payment_status === "confirmed" || payload.payment_status === "finished") &&
      deposit.status !== "completed" &&
      deposit.status !== "confirmed"
    ) {
      const userId = deposit.user_id
      const currentBalance = deposit.profiles?.balance || 0
      const amountToCredit = payload.price_amount || deposit.amount

      // Update user balance
      const { error: balanceError } = await supabase
        .from("profiles")
        .update({ balance: currentBalance + amountToCredit })
        .eq("id", userId)

      if (balanceError) {
        console.error("[v0] Failed to update balance:", balanceError)
        return NextResponse.json({ error: "Failed to update balance" }, { status: 500 })
      }

      console.log("[v0] Balance credited:", amountToCredit, "to user:", userId)

      // Log the transaction
      await supabase.from("balance_transactions").insert({
        user_id: userId,
        amount: amountToCredit,
        reason: `Crypto deposit via ${payload.pay_currency.toUpperCase()} - Payment #${payload.payment_id}`,
        created_by: userId,
      })

      // Mark deposit as completed
      await supabase
        .from("deposits")
        .update({ status: "completed" })
        .eq("id", deposit.id)

      console.log("[v0] Deposit marked as completed")
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Webhook error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// Map NOWPayments status to our status
function mapPaymentStatus(status: string): string {
  switch (status) {
    case "waiting":
      return "pending"
    case "confirming":
      return "confirming"
    case "confirmed":
      return "confirmed"
    case "sending":
      return "processing"
    case "partially_paid":
      return "partial"
    case "finished":
      return "completed"
    case "failed":
      return "failed"
    case "refunded":
      return "refunded"
    case "expired":
      return "expired"
    default:
      return "pending"
  }
}

// GET handler for testing
export async function GET() {
  return NextResponse.json({ 
    status: "ok", 
    message: "NOWPayments webhook endpoint is active",
    timestamp: new Date().toISOString()
  })
}
