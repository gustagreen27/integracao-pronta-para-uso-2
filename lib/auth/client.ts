/**
 * Browser-side JWT token management for the new Fastify backend.
 * This module handles token storage, retrieval, and authentication flows
 * using the new API instead of Supabase Auth.
 */

const TOKEN_KEY = 'veriftools_auth_token'
const USER_KEY = 'veriftools_auth_user'

export interface AuthUser {
  id: string
  email: string
}

export interface AuthResponse {
  token: string
  user: AuthUser
}

/**
 * Get the stored JWT token from localStorage.
 * Returns null if no token is stored or if running on the server.
 */
export function getToken(): string | null {
  if (typeof window === 'undefined') return null
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

/**
 * Store the JWT token in localStorage.
 */
export function setToken(token: string): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    // localStorage may be unavailable (private browsing, etc.)
  }
}

/**
 * Remove the JWT token from localStorage.
 */
export function clearToken(): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  } catch {
    // Ignore errors during cleanup
  }
}

/**
 * Get the cached user object from localStorage.
 * For fresh data, use fetchUser() instead.
 */
export function getCachedUser(): AuthUser | null {
  if (typeof window === 'undefined') return null
  try {
    const stored = localStorage.getItem(USER_KEY)
    return stored ? JSON.parse(stored) : null
  } catch {
    return null
  }
}

/**
 * Cache the user object in localStorage.
 */
export function setCachedUser(user: AuthUser): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  } catch {
    // Ignore storage errors
  }
}

/**
 * Check if a user is currently authenticated (has a stored token).
 * Note: This does NOT validate the token - use fetchUser() for that.
 */
export function isAuthenticated(): boolean {
  return getToken() !== null
}

/**
 * Login with email and password via the new backend API.
 * Stores the token and user on success.
 */
export async function login(email: string, password: string): Promise<{ error?: string; user?: AuthUser }> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.veriftools.info'

  try {
    const response = await fetch(`${apiUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()

    if (!response.ok) {
      return { error: data.error || 'Login failed' }
    }

    // Store token and user
    setToken(data.token)
    setCachedUser(data.user)

    return { user: data.user }
  } catch {
    return { error: 'Network error. Please try again.' }
  }
}

/**
 * Sign up with email and password via the new backend API.
 * Stores the token and user on success (auto-login after signup).
 */
export async function signup(email: string, password: string): Promise<{ error?: string; user?: AuthUser }> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.veriftools.info'

  try {
    const response = await fetch(`${apiUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()

    if (!response.ok) {
      return { error: data.error || 'Signup failed' }
    }

    // Store token and user (backend returns token on signup for auto-login)
    setToken(data.token)
    setCachedUser(data.user)

    return { user: data.user }
  } catch {
    return { error: 'Network error. Please try again.' }
  }
}

/**
 * Logout by calling the backend and clearing local storage.
 */
export async function logout(): Promise<void> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.veriftools.info'
  const token = getToken()

  try {
    if (token) {
      await fetch(`${apiUrl}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      })
    }
  } catch {
    // Best-effort logout - clear local state regardless
  }

  clearToken()
}

/**
 * Fetch the current user's profile from the backend API.
 * Validates the token and returns fresh user data.
 * Returns null if not authenticated or token is invalid.
 */
export async function fetchUser(): Promise<AuthUser | null> {
  const token = getToken()
  if (!token) return null

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.veriftools.info'

  try {
    const response = await fetch(`${apiUrl}/api/profiles/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      // Token is invalid or expired - clear it
      if (response.status === 401) {
        clearToken()
      }
      return null
    }

    const data = await response.json()
    const user: AuthUser = { id: data.id, email: data.email }
    setCachedUser(user)
    return user
  } catch {
    return null
  }
}

/**
 * Create an Authorization header value for API requests.
 * Returns null if no token is available.
 */
export function getAuthHeader(): { Authorization: string } | null {
  const token = getToken()
  if (!token) return null
  return { Authorization: `Bearer ${token}` }
}