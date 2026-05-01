import { NextRequest, NextResponse } from "next/server"

const NOWPAYMENTS_API_KEY = "Z7ZR9X8-CTJMVTC-GGF01AG-KFYS3ET"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const paymentId = searchParams.get("payment_id")

  if (!paymentId) {
    return NextResponse.json(
      { error: "Payment ID required" },
      { status: 400 }
    )
  }

  try {
    const response = await fetch(
      `https://api.nowpayments.io/v1/payment/${paymentId}`,
      {
        headers: {
          "x-api-key": NOWPAYMENTS_API_KEY,
        },
        cache: "no-store",
      }
    )

    const data = await response.json()

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    })
  } catch (error) {
    console.error("Payment status error:", error)
    return NextResponse.json(
      { error: "Failed to check payment status" },
      { status: 500 }
    )
  }
}
