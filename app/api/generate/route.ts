import { type NextRequest, NextResponse } from "next/server"

const BACKEND_URL = "https://verif.tools"

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Received generation request")

    const body = await request.json()
    const { generatorUrl, userData, documentData, images } = body

    console.log("[v0] Parsed request body:", {
      generatorUrl,
      hasUserData: !!userData,
      documentFieldsCount: Object.keys(documentData || {}).length,
      imagesCount: Object.keys(images || {}).length,
    })

    if (!generatorUrl || !userData?.login || !userData?.password) {
      console.error("[v0] Missing required fields")
      return NextResponse.json({ error: "Missing required fields: generatorUrl, login, or password" }, { status: 400 })
    }

    // The actual API mimics the Python library's generate_image function
    const generateResponse = await fetch(generatorUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user: {
          login: userData.login,
          password: userData.password,
        },
        data: documentData,
        images: images,
      }),
    })

    console.log("[v0] Backend response status:", generateResponse.status)

    if (!generateResponse.ok) {
      const errorText = await generateResponse.text()
      console.error("[v0] Generation failed:", errorText)
      return NextResponse.json(
        { error: "Document generation failed. Please check your credentials and data." },
        { status: generateResponse.status },
      )
    }

    const contentType = generateResponse.headers.get("content-type")
    let result

    if (contentType?.includes("application/json")) {
      result = await generateResponse.json()
    } else {
      const text = await generateResponse.text()
      console.log("[v0] Backend returned non-JSON response:", text.substring(0, 200))
      result = { url: text }
    }

    console.log("[v0] Generation successful")

    return NextResponse.json({
      success: true,
      imageUrl: result.url || result.image_url,
    })
  } catch (error) {
    console.error("[v0] Document generation error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    )
  }
}
