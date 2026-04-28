"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { LanguageDropdown } from "./language-dropdown"
import { LoginModal } from "./login-modal"
import { createClient } from "@/lib/supabase/client"

// Cart SVG icon component (matches original design)
function CartIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" style={{ fill: "var(--orange)" }}>
      <path d="M10 20h13.438a3 3 0 0 0 2.911-2.272l2.311-9.244A2 2 0 0 0 26.719 6h-19L7.4 5.051A3 3 0 0 0 4.559 3H3a1 1 0 0 0 0 2h1.559a1 1 0 0 1 .949.684l.534 1.6a.68.68 0 0 0 .019.054l3.565 10.7a2.984 2.984 0 0 0-.657 5.768A3 3 0 1 0 13.22 24h7.56a3 3 0 1 0 4.44 0h.48a1 1 0 0 0 0-2H10a1 1 0 0 1 0-2Zm9.58-8-.166 2H16.18l-.333-2Zm-4.066-2-.334-2h4.734l-.167 2Zm9.706 4h-3.8l.166-2h4.134Zm-8.373 4-.333-2h2.733l-.167 2Zm-2.694-4h-3.765l-.667-2h4.1Zm.333 2 .334 2h-3.1l-.667-2Zm8.952 2h-2.352l.167-2h3.467l-.311 1.242a1 1 0 0 1-.971.758ZM26.72 8l-.5 2h-4.467l.167-2ZM13.153 8l.333 2H9.054l-.666-2ZM23 27a1 1 0 1 1 1-1 1 1 0 0 1-1 1Zm-12 0a1 1 0 1 1 1-1 1 1 0 0 1-1 1Z" data-name="Mall/Shop" />
    </svg>
  )
}

export function Header() {
  const router = useRouter()
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [loginMode, setLoginMode] = useState<"login" | "signup">("login")
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userEmail, setUserEmail] = useState("")
  const [cartCount] = useState(0)

  useEffect(() => {
    // Verificar sessão do Supabase
    const checkSession = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        setIsLoggedIn(true)
        setUserEmail(user.email || "")
      } else {
        setIsLoggedIn(false)
        setUserEmail("")
      }
    }
    
    checkSession()

    // Ouvir mudanças de autenticação
    const supabase = createClient()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setIsLoggedIn(true)
        setUserEmail(session.user.email || "")
      } else {
        setIsLoggedIn(false)
        setUserEmail("")
      }
    })

    return () => {
      subscription.unsubscribe()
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

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    setIsLoggedIn(false)
    setUserEmail("")
    router.refresh()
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
              <a className="header-content__cart" href="/cart">
                <div className="header-content__cart-icon">
                  <CartIcon />
                </div>
                <div className="header-content__cart-items">{cartCount}</div>
              </a>
              <a href="/cart" className="header-content__email">{userEmail}</a>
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
