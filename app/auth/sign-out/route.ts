import { NextResponse } from "next/server"

const AUTH_COOKIE_NAME = 'veriftools_auth_token'

export async function POST(request: Request) {
  const url = new URL("/auth/login", request.url)
  const response = NextResponse.redirect(url, { status: 303 })

  // Clear the JWT auth cookie
  response.cookies.delete(AUTH_COOKIE_NAME)

  return response
}