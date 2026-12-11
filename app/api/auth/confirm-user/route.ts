import { NextResponse } from "next/server"

// Backend auto-confirms users on registration, so this endpoint is no longer needed.
// Kept as a no-op for backwards compatibility with any existing client calls.
export async function POST(request: Request) {
  try {
    // Accept the request but do nothing - backend handles confirmation automatically
    const body = await request.json().catch(() => ({}))

    return NextResponse.json({
      success: true,
      message: "User confirmation is handled automatically by the backend"
    })
  } catch (error) {
    console.error("Confirm user error:", error)
    return NextResponse.json(
      { success: true, message: "User confirmation is handled automatically" },
      { status: 200 }
    )
  }
}