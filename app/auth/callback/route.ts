import { NextRequest, NextResponse } from 'next/server'

// This route was used by Supabase OAuth callback.
// With JWT auth, we no longer need code exchange.
// Redirect to login if someone hits this endpoint.
export async function GET(request: NextRequest) {
  const { origin } = request.nextUrl
  return NextResponse.redirect(`${origin}/auth/login`)
}