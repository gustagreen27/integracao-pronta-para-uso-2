/**
 * Middleware authentication using JWT validation against the new Fastify backend.
 * Replaces the Supabase session update in middleware.
 */

import { NextResponse, type NextRequest } from 'next/server'

const AUTH_COOKIE_NAME = 'veriftools_auth_token'

/**
 * Get the API base URL for server-side requests.
 */
function getApiUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || 'https://api.veriftools.info'
}

/**
 * Validate a JWT token by calling the backend's profile endpoint.
 * Returns user data if valid, null otherwise.
 */
async function validateToken(token: string): Promise<{ id: string; email: string; is_admin: boolean } | null> {
  const apiUrl = getApiUrl()

  try {
    // Backend uses /api/auth/me, not /api/profiles/me
    const response = await fetch(`${apiUrl}/api/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      cache: 'no-store',
    })

    if (!response.ok) {
      return null
    }

    return await response.json()
  } catch {
    return null
  }
}

/**
 * Update session / protect routes using JWT authentication.
 * This replaces the Supabase updateSession function.
 *
 * - Validates the JWT token from the cookie
 * - Redirects to login for protected routes (/admin) if not authenticated
 * - Clears invalid tokens
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  const response = NextResponse.next({ request })
  const pathname = request.nextUrl.pathname

  // Get token from cookie
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value

  // If no token and accessing admin, redirect to login
  if (pathname.startsWith('/admin') && !token) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth/login'
    url.searchParams.set('next', pathname)
    return NextResponse.redirect(url)
  }

  // If we have a token, validate it
  if (token) {
    const user = await validateToken(token)

    if (!user) {
      // Token is invalid - clear it
      response.cookies.delete(AUTH_COOKIE_NAME)

      // If on admin route, redirect to login
      if (pathname.startsWith('/admin')) {
        const url = request.nextUrl.clone()
        url.pathname = '/auth/login'
        url.searchParams.set('next', pathname)
        return NextResponse.redirect(url)
      }
    }
    // Token is valid - continue with request
  }

  return response
}