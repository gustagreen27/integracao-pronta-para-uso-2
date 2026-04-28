import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const taskId = searchParams.get("taskId")

  if (!taskId) {
    return NextResponse.json({ error: "Task ID required" }, { status: 400 })
  }

  try {
    const response = await fetch(
      `https://api.veriftools.fans/api/integration/generation-status/${taskId}/`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    )

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(
        { error: data.detail || data.error || "Failed to get status" },
        { status: response.status }
      )
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Status check error:", error)
    return NextResponse.json({ error: "Failed to check generation status" }, { status: 500 })
  }
}
