import { type NextRequest, NextResponse } from "next/server"

// Disable caching for this route
export const dynamic = 'force-dynamic'
export const revalidate = 0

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
        cache: 'no-store', // Prevent fetch caching
      }
    )

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(
        { error: data.detail || data.error || "Failed to get status" },
        { status: response.status }
      )
    }

    // Return with no-cache headers to prevent CDN/proxy/browser caching
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate, max-age=0',
        'Pragma': 'no-cache',
        'Expires': '0',
      }
    })
  } catch (error) {
    console.error("Status check error:", error)
    return NextResponse.json({ error: "Failed to check generation status" }, { status: 500 })
  }
}
