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
    if (!process.env.PSD_API_KEY) {
      return NextResponse.json({ error: "PSD API is not configured" }, { status: 503 })
    }

    const response = await fetch(
      `https://layer-palette-api.lovable.app/api/v1/jobs/${encodeURIComponent(taskId)}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${process.env.PSD_API_KEY}` },
        cache: "no-store",
      },
    )

    const data = await response.json()

    if (!response.ok || data.success === false) {
      return NextResponse.json(
        {
          error: data.error?.message || data.detail || data.error || "Failed to get status",
          code: data.error?.code,
          request_id: data.request_id,
        },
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
