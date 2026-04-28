"use client"

import { useState, useEffect, useRef } from "react"

const languages = [
  { code: "EN", name: "English" },
  { code: "AR", name: "Arabic" },
  { code: "BN", name: "Bengali" },
  { code: "DE", name: "German" },
  { code: "ES", name: "Spanish" },
  { code: "FA", name: "Farsi" },
  { code: "FR", name: "French" },
  { code: "HI", name: "Hindi" },
  { code: "IT", name: "Italian" },
  { code: "JA", name: "Japanese" },
  { code: "KO", name: "Korean" },
  { code: "MS", name: "Malay" },
  { code: "PT", name: "Portugues" },
  { code: "RU", name: "Russian" },
  { code: "TR", name: "Turkish" },
  { code: "UR", name: "Urdu" },
  { code: "VI", name: "Vietnamese" },
  { code: "ZH", name: "Simplified Chinese" },
]

const LANGUAGE_STORAGE_KEY = "veriftools.language"

export function LanguageDropdown() {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState(languages[0]) // English default
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Carrega o idioma salvo no localStorage ao montar o componente
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY)
      if (stored) {
        const found = languages.find((l) => l.code === stored)
        if (found) {
          setSelectedLanguage(found)
          document.documentElement.lang = found.code.toLowerCase()
        }
      }
    } catch {
      // ignora erros de acesso ao localStorage (ex.: SSR ou modo privado)
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside)
      document.addEventListener("keydown", handleEscKey)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscKey)
    }
  }, [isOpen])

  const handleLanguageSelect = (language: (typeof languages)[0]) => {
    setSelectedLanguage(language)
    setIsOpen(false)
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language.code)
      document.documentElement.lang = language.code.toLowerCase()
    } catch {
      // ignora erros de acesso ao localStorage
    }
  }

  return (
    <div ref={dropdownRef} className={`language-dropdown${isOpen ? " active" : ""}`}>
      <div
        className="language-dropdown__preview"
        onClick={() => setIsOpen(!isOpen)}
        role="button"
        tabIndex={0}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setIsOpen(!isOpen) } }}
      >
        <span>{selectedLanguage.code}</span>
        <div className="arrow-container">
          <div
            className="generator-menu__icon arrow"
            style={{ 
              backgroundImage: 'url("/img/svg/arrow.svg")',
              backgroundSize: 'contain',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center',
              width: '100%',
              height: 'auto',
              aspectRatio: '1 / 1',
            }}
          />
        </div>
      </div>
      <div className="language-dropdown__dropdown" role="listbox" aria-label="Select language">
        {languages.map((language) => (
          <div
            key={language.code}
            className={`language-dropdown__dropdown-item${language.code === selectedLanguage.code ? " active" : ""}`}
            onClick={() => handleLanguageSelect(language)}
            role="option"
            aria-selected={language.code === selectedLanguage.code}
          >
            {language.name}
          </div>
        ))}
      </div>
    </div>
  )
}
