"use client"

import { useState } from "react"
import { ShoppingCart } from "lucide-react"
import { LanguageDropdown } from "./language-dropdown"
import { LoginModal } from "./login-modal"

export function Header() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [loginMode, setLoginMode] = useState<'login' | 'signup'>('login')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const userEmail = "gustavotolentino321@gmail.com"
  const cartCount = 0

  const handleSignup = () => {
    setLoginMode('signup')
    setIsLoginModalOpen(true)
  }

  const handleLogin = () => {
    setLoginMode('login')
    setIsLoginModalOpen(true)
  }

  return (
    <>
      <header className="header">
        <div className="header-content">
          {isLoggedIn ? (
            <>
              <a className="header-content__cart" href="/cart">
                <div className="header-content__cart-icon">
                  <ShoppingCart className="h-6 w-6" style={{ color: "var(--orange)" }} />
                </div>
                {cartCount > 0 && (
                  <div className="header-content__cart-items">{cartCount}</div>
                )}
              </a>
              <span className="header-content__email">{userEmail}</span>
              <button
                type="button"
                className="button grey"
                onClick={() => setIsLoggedIn(false)}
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
      />
    </>
  )
}
