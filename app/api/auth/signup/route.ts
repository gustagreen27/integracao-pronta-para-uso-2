import { NextResponse } from "next/server"

const AUTH_COOKIE_NAME = 'veriftools_auth_token'

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      )
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.veriftools.info'

    // Call new backend register endpoint (creates user + profile atomically)
    const response = await fetch(`${apiUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
      cache: 'no-store',
    })

    const data = await response.json()

    if (!response.ok) {
      // Handle duplicate user
      if (data.error?.includes('already registered') || data.error?.includes('already exists')) {
        return NextResponse.json(
          { error: "This email is already registered. Please login instead." },
          { status: 400 }
        )
      }
      return NextResponse.json(
        { error: data.error || "Unable to create account" },
        { status: response.status }
      )
    }

    if (!data.access_token || !data.user) {
      return NextResponse.json(
        { error: "Unable to create user" },
        { status: 500 }
      )
    }

    // Set auth cookie and return success
    const result = NextResponse.json({
      success: true,
      user: {
        id: data.user.id,
        email: data.user.email,
      },
    })

    result.cookies.set(AUTH_COOKIE_NAME, data.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    })

    return result
  } catch {
    return NextResponse.json(
      { error: "An error occurred during sign up" },
      { status: 500 }
    )
  }
}