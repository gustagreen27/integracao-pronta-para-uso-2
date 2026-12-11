import { NextRequest, NextResponse } from "next/server"
import { apiRequest } from "@/lib/auth/server"

export const dynamic = "force-dynamic"

const NO_CACHE = { "Cache-Control": "no-cache, no-store, must-revalidate" }

// Returns the status of a payment that belongs to the logged-in user.
export async function GET(request: NextRequest) {
  const paymentId = request.nextUrl.searchParams.get("payment_id") ?? ""
  if (!/^\d{1,20}$/.test(paymentId)) {
    return NextResponse.json({ error: "Payment ID required" }, { status: 400 })
  }

  // Call backend to get deposit status (backend validates ownership)
  const { data, error } = await apiRequest<{
    id: string
    status: string
    payment_id: string
    crypto_amount: number | null
  }>(`/api/deposits/${paymentId}/status`)

  if (error) {
    if (error.includes("404") || error.includes("Not found")) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    if (error.includes("401") || error.includes("Unauthorized")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    console.error("[payment/status] error:", error)
    return NextResponse.json({ error: "Failed to check payment status" }, { status: 502 })
  }

  if (!data) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  return NextResponse.json(
    {
      payment_id: data.payment_id || paymentId,
      payment_status: data.status,
      actually_paid: data.crypto_amount,
    },
    { headers: NO_CACHE }
  )
}