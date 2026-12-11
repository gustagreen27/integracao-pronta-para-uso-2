/**
 * Server-side JWT validation and user fetching from the new Fastify backend.
 * Used in Server Components, Route Handlers, and Server Actions.
 */

import { cookies } from 'next/headers'

const AUTH_COOKIE_NAME = 'veriftools_auth_token'

export interface AuthUser {
  id: string
  email: string
}

export interface AuthProfile extends AuthUser {
  full_name: string | null
  is_admin: boolean
}

/**
 * Get the API base URL for server-side requests.
 * Uses NEXT_PUBLIC_API_URL (available on both client and server).
 */
function getApiUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || 'https://api.veriftools.info'
}

/**
 * Get the JWT token from the request cookie.
 * For use in Server Components and Route Handlers.
 */
export async function getTokenFromCookie(): Promise<string | null> {
  try {
    const cookieStore = await cookies()
    return cookieStore.get(AUTH_COOKIE_NAME)?.value ?? null
  } catch {
    return null
  }
}

/**
 * Set the JWT token as an httpOnly cookie.
 * Called after successful login/signup to persist the session.
 */
export function setAuthCookie(token: string): void {
  // This is a helper for use in Route Handlers where we have access to NextResponse
  // The actual cookie setting happens in the route handler via response.cookies.set()
  // This function exists for documentation and potential future use
}

/**
 * Validate a JWT token by calling the backend's profile endpoint.
 * Returns the user profile if valid, null otherwise.
 */
export async function validateToken(token: string): Promise<AuthProfile | null> {
  const apiUrl = getApiUrl()

  try {
    // Backend uses /api/auth/me, not /api/profiles/me
    const response = await fetch(`${apiUrl}/api/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      // Don't cache auth checks
      cache: 'no-store',
    })

    if (!response.ok) {
      return null
    }

    const data = await response.json()
    return {
      id: data.id,
      email: data.email,
      full_name: data.full_name ?? null,
      is_admin: data.is_admin ?? false,
    }
  } catch {
    return null
  }
}

/**
 * Get the current authenticated user from the request cookie.
 * Validates the token against the backend API.
 * Returns null if not authenticated or token is invalid.
 */
export async function getUser(): Promise<AuthProfile | null> {
  const token = await getTokenFromCookie()
  if (!token) return null

  return validateToken(token)
}

/**
 * Check if the current user is an admin.
 * Returns false if not authenticated or not an admin.
 */
export async function isAdmin(): Promise<boolean> {
  const user = await getUser()
  return user?.is_admin ?? false
}

/**
 * Create an authenticated fetch wrapper for server-side API calls.
 * Automatically includes the Authorization header from the cookie.
 */
export async function createAuthenticatedFetch(): Promise<typeof fetch> {
  const token = await getTokenFromCookie()

  return async (input: RequestInfo | URL, init?: RequestInit) => {
    const headers = new Headers(init?.headers)
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
    return fetch(input, { ...init, headers })
  }
}

/**
 * Make an authenticated request to the backend API.
 * Convenience wrapper for common API calls.
 */
export async function apiRequest<T>(
  path: string,
  options?: RequestInit
): Promise<{ data: T | null; error: string | null }> {
  const token = await getTokenFromCookie()
  const apiUrl = getApiUrl()

  try {
    const headers = new Headers(options?.headers)
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
    if (options?.body && typeof options.body === 'string') {
      headers.set('Content-Type', 'application/json')
    }

    const response = await fetch(`${apiUrl}${path}`, {
      ...options,
      headers,
      cache: 'no-store',
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Request failed' }))
      return { data: null, error: errorData.error || `HTTP ${response.status}` }
    }

    const data = await response.json()
    return { data, error: null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Network error' }
  }
}

/**
 * Login via the backend API (server-side).
 * Returns the token and user on success.
 */
export async function serverLogin(
  email: string,
  password: string
): Promise<{ token: string; user: AuthUser } | { error: string }> {
  const apiUrl = getApiUrl()

  try {
    const response = await fetch(`${apiUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
      cache: 'no-store',
    })

    const data = await response.json()

    if (!response.ok) {
      return { error: data.error || 'Login failed' }
    }

    // Backend returns access_token, not token
    return { token: data.access_token || data.token, user: data.user }
  } catch {
    return { error: 'Network error. Please try again.' }
  }
}

/**
 * Sign up via the backend API (server-side).
 * Returns the token and user on success.
 */
export async function serverSignup(
  email: string,
  password: string
): Promise<{ token: string; user: AuthUser } | { error: string }> {
  const apiUrl = getApiUrl()

  try {
    // Backend uses /auth/register, not /auth/signup
    const response = await fetch(`${apiUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
      cache: 'no-store',
    })

    const data = await response.json()

    if (!response.ok) {
      return { error: data.error || 'Signup failed' }
    }

    // Backend returns access_token, not token
    return { token: data.access_token || data.token, user: data.user }
  } catch {
    return { error: 'Network error. Please try again.' }
  }
}