"use client"

import type React from "react"
import { useState } from "react"

interface LoginModalProps {
  isOpen: boolean
  onClose: () => void
  mode?: 'login' | 'signup'
  onSuccess?: (email: string) => void
}

export function LoginModal({ isOpen, onClose, mode: initialMode = 'login', onSuccess }: LoginModalProps) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [passwordConfirm, setPasswordConfirm] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  if (!isOpen) return null

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // TODO: Implement actual login logic
    console.log("[v0] Login attempt:", { email, password })

    setTimeout(() => {
      setIsLoading(false)
      if (onSuccess) onSuccess(email)
      onClose()
    }, 1000)
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()

    if (password !== passwordConfirm) {
      alert("Passwords do not match")
      return
    }

    setIsLoading(true)

    // TODO: Implement actual signup logic
    console.log("[v0] Signup attempt:", { email, password })

    setTimeout(() => {
      setIsLoading(false)
      if (onSuccess) onSuccess(email)
      onClose()
    }, 1000)
  }

  const toggleMode = () => {
    setMode(mode === "login" ? "signup" : "login")
    setEmail("")
    setPassword("")
    setPasswordConfirm("")
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* X laranja no canto superior direito, fora do card */}
        <span className="modal-close" onClick={onClose} />

        <div className="modal-card">
          <div className="login">
            {mode === "login" ? (
              <form className="login-form" onSubmit={handleLogin}>
                <div className="login-form__field">
                  <label htmlFor="email">Email or login*</label>
                  <input
                    className="input"
                    type="text"
                    id="email"
                    placeholder="Enter email or login"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="login-form__field">
                  <label htmlFor="password">Password*</label>
                  <input
                    className="input"
                    type="password"
                    id="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="button green" disabled={isLoading}>
                  {isLoading ? "Logging in..." : "Log in"}
                </button>
                <button type="button" className="button grey" onClick={toggleMode}>
                  Sign up
                </button>
              </form>
            ) : (
              <form className="login-form" onSubmit={handleSignup}>
                <div className="login-form__field">
                  <label htmlFor="email">Email*</label>
                  <input
                    className="input"
                    type="email"
                    id="email"
                    placeholder="Enter email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="login-form__field">
                  <label htmlFor="password">Password*</label>
                  <input
                    className="input"
                    type="password"
                    id="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                  />
                  <p className="rules">
                    The password must be at least 8 characters long, contain numbers and Latin letters, including
                    capital letters, and must not coincide with the login.
                  </p>
                </div>
                <div className="login-form__field">
                  <label htmlFor="password_again">Password confirmation*</label>
                  <input
                    className="input"
                    type="password"
                    id="password_again"
                    placeholder="Confirm password"
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="button green" disabled={isLoading}>
                  {isLoading ? "Signing up..." : "Sign up"}
                </button>
                <button type="button" className="button grey" onClick={toggleMode}>
                  Log in
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
