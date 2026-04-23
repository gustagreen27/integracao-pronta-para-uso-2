"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import type { MenuItem } from "@/lib/menu-data"

interface MenuItemProps {
  item: MenuItem
  level: number
}

export function MenuItemComponent({ item, level }: MenuItemProps) {
  const [isOpen, setIsOpen] = useState(false)
  const hasChildren = item.children && item.children.length > 0
  const menuItemRef = useRef<HTMLLIElement>(null)

  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false)
      }
    }

    document.addEventListener("keydown", handleEscKey)
    return () => {
      document.removeEventListener("keydown", handleEscKey)
    }
  }, [isOpen])

  const buildPath = (item: MenuItem): string => {
    return `/generator/${item.id}`
  }

  return (
    <li
      ref={menuItemRef}
      itemProp="itemListElement"
      itemScope
      itemType="https://schema.org/ItemList"
      className={`generator-menu__type ${isOpen ? "is-active open active" : ""}`}
    >
      {hasChildren ? (
        <div
          className={`generator-menu__type-button ${isOpen ? "active" : ""}`}
          onClick={() => setIsOpen(!isOpen)}
          style={{ cursor: "pointer" }}
          aria-haspopup="true"
          aria-expanded={isOpen}
        >
          <div className="generator-menu__type-icon">
            <div className="generator-menu__icon" style={{ backgroundImage: `url('${item.icon}')` }}></div>
          </div>
          <div className="generator-menu__type-content">
            <h3 itemProp="name">{item.name}</h3>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 330.002 330.002"
              style={{ enableBackground: "new 0 0 330.002 330.002" } as React.CSSProperties}
              xmlSpace="preserve"
              className="arrow"
            >
              <path d="M329.155 100.036a15 15 0 0 0-14.154-10.035h-300a14.999 14.999 0 0 0-9.37 26.713l150.004 120a14.976 14.976 0 0 0 9.37 3.287c3.316 0 6.631-1.096 9.371-3.287l149.996-120a15 15 0 0 0 4.783-16.678z"></path>
            </svg>
          </div>
        </div>
      ) : level >= 3 ? (
        <Link href={buildPath(item)} className="generator-menu__type-button" itemProp="url">
          <div className="generator-menu__type-icon">
            <div className="generator-menu__icon" style={{ backgroundImage: `url('${item.icon}')` }}></div>
          </div>
          <div className="generator-menu__type-content" itemProp="name">
            <h4>{item.name}</h4>
          </div>
        </Link>
      ) : (
        <div className="generator-menu__type-button">
          <div className="generator-menu__type-icon">
            <div className="generator-menu__icon" style={{ backgroundImage: `url('${item.icon}')` }}></div>
          </div>
          <div className="generator-menu__type-content" itemProp="name">
            <h3>{item.name}</h3>
            <div
              className="generator-menu__icon arrow"
              style={{ backgroundImage: "url(/img/svg/arrow.svg)" }}
            />
          </div>
        </div>
      )}

      {hasChildren && (
        <ul
          className={`generator-menu__type-wrapper ${isOpen ? "active" : ""}`}
          itemScope
          itemType="https://schema.org/ItemList"
          itemProp="itemListElement"
        >
          {item.children!.map((child) => (
            <MenuItemComponent key={child.id} item={child} level={level + 1} />
          ))}
        </ul>
      )}
    </li>
  )
}
