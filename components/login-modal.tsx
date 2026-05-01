"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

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

  // Sincronizar mode quando initialMode muda (ex: clicou em "Sign up" ou "Log in" no header)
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
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setError(error.message)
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

    if (password.length < 8) {
      setError("Password must be at least 8 characters long")
      return
    }

    setIsLoading(true)

    try {
      const supabase = createClient()
      
      // Sign up the user
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      })

      if (signUpError) {
        setError(signUpError.message)
        return
      }

      // If user was created but no session (email not confirmed), auto-confirm via API
      if (signUpData.user && !signUpData.session) {
        // Call API to auto-confirm the user
        const confirmResponse = await fetch('/api/auth/confirm-user', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: signUpData.user.id }),
        })

        if (!confirmResponse.ok) {
          const confirmError = await confirmResponse.json()
          setError(confirmError.error || 'Failed to create account')
          return
        }

        // Now sign in the confirmed user
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        
        if (signInError) {
          setError(signInError.message)
          return
        }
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
                    minLength={8}
                  />
                  <p className="rules">
                    The password must be at least 8 characters long, contain numbers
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
