import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const incoming = await request.formData()
    const generator = String(incoming.get("generator") || "").trim()
    const data = String(incoming.get("data") || "{}")

    if (!generator) {
      return NextResponse.json({ error: "Generator slug is required" }, { status: 400 })
    }

    if (!process.env.PSD_API_KEY) {
      return NextResponse.json({ error: "PSD API is not configured" }, { status: 503 })
    }

    const formData = new FormData()
    formData.set("data", data)
    formData.set("format", String(incoming.get("format") || "png"))
    formData.set("quality", String(incoming.get("quality") || "90"))

    for (const [key, value] of incoming.entries()) {
      if (key === "generator" || key === "data" || key === "format" || key === "quality") continue
      if (typeof value !== "string") formData.append(key, value, value.name)
    }

    const response = await fetch(`https://layer-palette-api.lovable.app/api/v1/generate/${encodeURIComponent(generator)}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.PSD_API_KEY}` },
      body: formData,
      cache: "no-store",
    })

    const result = await response.json()

    if (!response.ok || result.success === false) {
      return NextResponse.json(
        {
          error: result.error?.message || result.detail || result.error || "Failed to generate",
          code: result.error?.code,
          request_id: result.request_id,
        },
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
