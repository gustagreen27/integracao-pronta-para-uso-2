"use client"

import type React from "react"
import { useState, useEffect } from "react"

interface LoginModalProps {
  isOpen: boolean
  onClose: () => void
  mode?: "login" | "signup"
  onSuccess?: (email: string) => void
}

export function LoginModal({ isOpen, onClose, mode: initialMode = "login", onSuccess }: LoginModalProps) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [passwordConfirm, setPasswordConfirm] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  // Sync mode when initialMode changes
  useEffect(() => {
    setMode(initialMode)
    setEmail("")
    setPassword("")
    setPasswordConfirm("")
    setError("")
  }, [initialMode, isOpen])

  if (!isOpen) return null

  const switchMode = () => {
    setMode(mode === "login" ? "signup" : "login")
    setEmail("")
    setPassword("")
    setPasswordConfirm("")
    setError("")
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error || 'Login failed')
        return
      }

      if (onSuccess) onSuccess(email)
      onClose()
      window.location.reload()
    } catch {
      setError("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (password !== passwordConfirm) {
      setError("Passwords do not match")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long")
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error || 'Failed to create account')
        return
      }

      if (onSuccess) onSuccess(email)
      onClose()

      // Reload page to reflect logged in state
      window.location.reload()
    } catch {
      setError("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-card">
          <div className="login">
            {mode === "signup" ? (
              /* ===== SIGN UP MODAL ===== */
              <form className="login-form" onSubmit={handleSignup}>
                <div className="login-form__field">
                  <label htmlFor="signup-email">Email*</label>
                  <input
                    className="input"
                    type="text"
                    id="signup-email"
                    placeholder="Enter email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="login-form__field">
                  <label htmlFor="signup-password">Password*</label>
                  <input
                    className="input"
                    type="password"
                    id="signup-password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                  <p className="rules">
                    The password must be at least 6 characters long, contain numbers
                    and Latin letters, including capital letters, and must not
                    coincide with the login.
                  </p>
                </div>
                <div className="login-form__field">
                  <label htmlFor="signup-password-again">Password confirmation*</label>
                  <input
                    className="input"
                    type="password"
                    id="signup-password-again"
                    placeholder="Confirm password"
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                    required
                  />
                </div>
                {error && <p className="login-form__error">{error}</p>}
                <button type="submit" className="button green" disabled={isLoading}>
                  {isLoading ? "Signing up..." : "Sign up"}
                </button>
                <button type="button" className="button grey" onClick={switchMode}>
                  Log in
                </button>
              </form>
            ) : (
              /* ===== LOG IN MODAL ===== */
              <form className="login-form" onSubmit={handleLogin}>
                <div className="login-form__field">
                  <label htmlFor="login-email">Email or login*</label>
                  <input
                    className="input"
                    type="text"
                    id="login-email"
                    placeholder="Enter email or login"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="login-form__field">
                  <label htmlFor="login-password">Password*</label>
                  <input
                    className="input"
                    type="password"
                    id="login-password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                {error && <p className="login-form__error">{error}</p>}
                <button type="submit" className="button green" disabled={isLoading}>
                  {isLoading ? "Logging in..." : "Log in"}
                </button>
                <button type="button" className="button grey" onClick={switchMode}>
                  Sign up
                </button>
              </form>
            )}
          </div>
        </div>
        <span className="modal-close" onClick={onClose} />
      </div>
    </div>
  )
}