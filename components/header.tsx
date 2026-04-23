"use client"

import { useState } from "react"
import { ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LanguageDropdown } from "./language-dropdown"
import { Logo } from "./logo"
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
              <div className="relative">
                <ShoppingCart className="h-6 w-6 text-brand-orange" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand-orange text-xs text-white">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="text-sm text-gray-700">{userEmail}</span>
              <button
                type="button"
                className="button grey"
                onClick={() => setIsLoggedIn(false)}
              >
                Terminar sessão
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="button grey"
                onClick={handleSignup}
              >
                Inscrever-se
              </button>
              <button
                type="button"
                className="button green"
                onClick={handleLogin}
              >
                Iniciar sessão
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
