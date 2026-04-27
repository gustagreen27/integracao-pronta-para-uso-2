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

export function LanguageDropdown() {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState(languages[0]) // English default
  const dropdownRef = useRef<HTMLDivElement>(null)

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
  }

  return (
    <div ref={dropdownRef} className={`language-dropdown dropdown ${isOpen ? "is-active open active" : ""}`}>
      <div
        className="language-dropdown__preview dropdown__preview"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <span>{selectedLanguage.code}</span>
        <div className="arrow-container">
          <div className="generator-menu__icon arrow" style={{ backgroundImage: 'url("/img/svg/arrow.svg")' }} />
        </div>
      </div>
      {isOpen && (
        <div className="language-dropdown__dropdown">
          {languages.map((language) => (
            <div
              key={language.code}
              className={`language-dropdown__dropdown-item ${language.code === selectedLanguage.code ? "active" : ""}`}
              onClick={() => handleLanguageSelect(language)}
            >
              {language.name}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
