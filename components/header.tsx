"use client"

import { useState, useEffect } from "react"
import { LanguageDropdown } from "./language-dropdown"
import { LoginModal } from "./login-modal"

// Cart SVG icon component (matches original design)
function CartIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" style={{ fill: "var(--orange)" }}>
      <path d="M10 20h13.438a3 3 0 0 0 2.911-2.272l2.311-9.244A2 2 0 0 0 26.719 6h-19L7.4 5.051A3 3 0 0 0 4.559 3H3a1 1 0 0 0 0 2h1.559a1 1 0 0 1 .949.684l.534 1.6a.68.68 0 0 0 .019.054l3.565 10.7a2.984 2.984 0 0 0-.657 5.768A3 3 0 1 0 13.22 24h7.56a3 3 0 1 0 4.44 0h.48a1 1 0 0 0 0-2H10a1 1 0 0 1 0-2Zm9.58-8-.166 2H16.18l-.333-2Zm-4.066-2-.334-2h4.734l-.167 2Zm9.706 4h-3.8l.166-2h4.134Zm-8.373 4-.333-2h2.733l-.167 2Zm-2.694-4h-3.765l-.667-2h4.1Zm.333 2 .334 2h-3.1l-.667-2Zm8.952 2h-2.352l.167-2h3.467l-.311 1.242a1 1 0 0 1-.971.758ZM26.72 8l-.5 2h-4.467l.167-2ZM13.153 8l.333 2H9.054l-.666-2ZM23 27a1 1 0 1 1 1-1 1 1 0 0 1-1 1Zm-12 0a1 1 0 1 1 1-1 1 1 0 0 1-1 1Z" data-name="Mall/Shop" />
    </svg>
  )
}

// Email extraction helpers (adaptado do PHP header.php)
function extractEmailFromJWT(jwt: string): string {
  try {
    if (typeof jwt !== "string" || !jwt.includes(".")) return ""
    const parts = jwt.split(".")
    if (parts.length < 2) return ""
    
    let payloadB64 = parts[1]
    // base64url decode
    payloadB64 = payloadB64.replace(/-/g, "+").replace(/_/g, "/")
    const rem = payloadB64.length % 4
    if (rem) payloadB64 += "=".repeat(4 - rem)
    
    const json = atob(payloadB64)
    const data = JSON.parse(json)
    
    if (typeof data !== "object" || !data) return ""
    
    // Check common fields
    for (const field of ["email", "mail", "upn", "preferred_username"]) {
      if (data[field] && typeof data[field] === "string") return data[field]
    }
    
    // Recursive search para encontrar algum email em objetos aninhados
    function findEmail(obj: any): string {
      if (typeof obj === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(obj)) {
        return obj
      }
      if (typeof obj === "object" && obj !== null) {
        for (const key in obj) {
          const result = findEmail(obj[key])
          if (result) return result
        }
      }
      return ""
    }
    
    return findEmail(data)
  } catch {
    return ""
  }
}

function extractEmailFromString(s: string): string {
  if (!s || typeof s !== "string") return ""
  const match = s.match(/([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/i)
  return match ? match[1] : ""
}

// Resolver email do usuário logado (de múltiplas fontes)
function resolveUserEmail(): string {
  // 1. Verificar localStorage para dados da sessão
  try {
    const stored = localStorage.getItem("user_email")
    if (stored && typeof stored === "string" && stored.match(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/)) {
      return stored
    }
  } catch {}
  
  // 2. Verificar cookies
  try {
    const cookies = document.cookie.split("; ").reduce((acc, cookie) => {
      const [key, value] = cookie.split("=")
      acc[key] = decodeURIComponent(value || "")
      return acc
    }, {} as Record<string, string>)
    
    // Procurar em cookies comuns
    for (const key of ["user_email", "usuario_email", "email", "auth_token", "token", "access_token"]) {
      if (cookies[key]) {
        if (key.includes("token")) {
          const email = extractEmailFromJWT(cookies[key])
          if (email) return email
        } else {
          const email = extractEmailFromString(cookies[key])
          if (email) return email
        }
      }
    }
  } catch {}
  
  // 3. Verificar Authorization header (via API)
  try {
    const auth = localStorage.getItem("authorization")
    if (auth && auth.includes("Bearer ")) {
      const jwt = auth.replace(/Bearer\s+/i, "")
      const email = extractEmailFromJWT(jwt)
      if (email) return email
    }
  } catch {}
  
  return ""
}

export function Header() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [loginMode, setLoginMode] = useState<"login" | "signup">("login")
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userEmail, setUserEmail] = useState("")
  const [cartCount] = useState(0)

  useEffect(() => {
    // Expor estado de login ao window (para scripts do cliente)
    window.IS_LOGGED = isLoggedIn
    window.USER_LOGGED_IN = isLoggedIn
    window.isLoggedIn = () => !!isLoggedIn
  }, [isLoggedIn])

  useEffect(() => {
    // Resolver email do usuário
    const email = resolveUserEmail()
    if (email) {
      setUserEmail(email)
      setIsLoggedIn(true)
    }
  }, [])

  useEffect(() => {
    // Aplicar padding baseado na altura real do header
    const applyHeaderPadding = () => {
      try {
        if (window.RG_SKIP_BODY_PADDING) {
          document.body.style.paddingTop = "0px"
          return
        }
        
        const header = document.querySelector(".header")
        const height = header ? header.getBoundingClientRect().height : 0
        const px = Math.max(0, Math.min(120, Math.round(height)))
        
        document.documentElement.style.setProperty("--header-height", `${px}px`)
        document.body.style.paddingTop = px ? `${px}px` : ""
      } catch {}
    }

    // Aplicar imediatamente e em eventos
    applyHeaderPadding()
    document.addEventListener("DOMContentLoaded", applyHeaderPadding)
    window.addEventListener("load", applyHeaderPadding)
    
    let resizeScheduled = false
    const handleResize = () => {
      if (resizeScheduled) return
      resizeScheduled = true
      requestAnimationFrame(() => {
        resizeScheduled = false
        applyHeaderPadding()
      })
    }
    window.addEventListener("resize", handleResize)

    return () => {
      document.removeEventListener("DOMContentLoaded", applyHeaderPadding)
      window.removeEventListener("load", applyHeaderPadding)
      window.removeEventListener("resize", handleResize)
    }
  }, [])

  const handleSignup = () => {
    setLoginMode("signup")
    setIsLoginModalOpen(true)
  }

  const handleLogin = () => {
    setLoginMode("login")
    setIsLoginModalOpen(true)
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setUserEmail("")
    try {
      localStorage.removeItem("user_email")
      document.cookie = "user_email=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;"
    } catch {}
  }

  const handleLoginSuccess = (email: string) => {
    setUserEmail(email)
    setIsLoggedIn(true)
    setIsLoginModalOpen(false)
    try {
      localStorage.setItem("user_email", email)
    } catch {}
  }

  return (
    <>
      <header className="header">
        <div className="header-content">
          {isLoggedIn ? (
            <>
              <a className="header-content__cart" href="/en/cart">
                <div className="header-content__cart-icon">
                  <CartIcon />
                </div>
                <div className="header-content__cart-items">{cartCount}</div>
              </a>
              <a href="/en/cart" className="header-content__email">{userEmail}</a>
              <button
                type="button"
                className="button grey"
                onClick={handleLogout}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="button grey"
                onClick={handleSignup}
              >
                Sign up
              </button>
              <button
                type="button"
                className="button green"
                onClick={handleLogin}
              >
                Log in
              </button>
            </>
          )}
          <LanguageDropdown />
        </div>
      </header>

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        mode={loginMode}
        onSuccess={handleLoginSuccess}
      />
    </>
  )
}
