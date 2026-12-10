import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { fetchPayment } from "@/lib/payments/nowpayments"

export const dynamic = "force-dynamic"

const NO_CACHE = { "Cache-Control": "no-cache, no-store, must-revalidate" }

// Returns the status of a payment that belongs to the logged-in user.
export async function GET(request: NextRequest) {
  const paymentId = request.nextUrl.searchParams.get("payment_id") ?? ""
  if (!/^\d{1,20}$/.test(paymentId)) {
    return NextResponse.json({ error: "Payment ID required" }, { status: 400 })
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  // RLS (deposits_select_own) guarantees the deposit belongs to this user.
  const { data: deposit } = await supabase
    .from("deposits")
    .select("id")
    .eq("payment_id", paymentId)
    .eq("user_id", user.id)
    .maybeSingle()
  if (!deposit) return NextResponse.json({ error: "Not found" }, { status: 404 })

  try {
    const p = await fetchPayment(paymentId)
    return NextResponse.json(
      { payment_id: p.payment_id, payment_status: p.payment_status, actually_paid: p.actually_paid },
      { headers: NO_CACHE },
    )
  } catch (error) {
    console.error("[payment/status] error:", (error as Error).message)
    return NextResponse.json({ error: "Failed to check payment status" }, { status: 502 })
  }
}
