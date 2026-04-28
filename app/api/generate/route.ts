import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    
    // Forward the request to the external API
    const response = await fetch("https://api.veriftools.fans/api/integration/generate/", {
      method: "POST",
      body: formData,
    })

    const result = await response.json()

    if (!response.ok) {
      return NextResponse.json(
        { error: result.detail || result.error || "Failed to generate" },
        { status: response.status }
      )
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("Generate API error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
