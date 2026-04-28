"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import type { MenuItem } from "@/lib/menu-types"
import {
  Home,
  Wrench,
  Newspaper,
  HelpCircle,
  Mail,
  Globe,
  FileText,
  CreditCard,
  User,
  Settings,
  ChevronDown,
  type LucideIcon,
} from "lucide-react"

interface MenuItemProps {
  item: MenuItem
  level: number
}

// Mapeamento de nomes de ícones para componentes Lucide
const iconMap: Record<string, LucideIcon> = {
  home: Home,
  tool: Wrench,
  newspaper: Newspaper,
  "help-circle": HelpCircle,
  mail: Mail,
  globe: Globe,
  file: FileText,
  "credit-card": CreditCard,
  user: User,
  settings: Settings,
}

function IconComponent({ name, className }: { name: string; className?: string }) {
  // Se o ícone for uma URL (http/https) ou caminho de imagem
  if (name && (name.startsWith("http://") || name.startsWith("https://") || name.startsWith("/") || name.includes("."))) {
    return (
      <div 
        className={className}
        style={{ 
          backgroundImage: `url('${name}')`,
          backgroundSize: "contain",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
          width: "100%",
          height: "auto",
          aspectRatio: "1 / 1",
        }}
      />
    )
  }
  
  // Caso contrário, usar ícone Lucide com mesmo estilo
  const Icon = iconMap[name] || FileText
  return (
    <div className={className} style={{ width: "100%", height: "auto", aspectRatio: "1 / 1", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Icon style={{ width: "100%", height: "100%" }} />
    </div>
  )
}

const ArrowSvg = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 330.002 330.002"
    style={{ enableBackground: "new 0 0 330.002 330.002" } as React.CSSProperties}
    xmlSpace="preserve"
    className="arrow"
  >
    <path d="M329.155 100.036a15 15 0 0 0-14.154-10.035h-300a14.999 14.999 0 0 0-9.37 26.713l150.004 120a14.976 14.976 0 0 0 9.37 3.287c3.316 0 6.631-1.096 9.371-3.287l149.996-120a15 15 0 0 0 4.783-16.678z" />
  </svg>
)

export function MenuItemComponent({ item, level }: MenuItemProps) {
  const [isOpen, setIsOpen] = useState(false)
  const hasChildren = item.children && item.children.length > 0

  const buildPath = (item: MenuItem): string => {
    return `/generator/${item.id}`
  }

  // Level 1: top-level category (e.g. "Countries") — collapsible with arrow
  if (level === 1) {
    return (
      <li
        itemProp="itemListElement"
        itemScope
        itemType="https://schema.org/ItemList"
        className="generator-menu__type"
      >
        <div
          className={`generator-menu__type-button${isOpen ? " active" : ""}`}
          onClick={() => setIsOpen(!isOpen)}
          style={{ cursor: "pointer" }}
        >
          <div className="generator-menu__type-icon">
            <IconComponent name={item.icon} />
          </div>
          <div className="generator-menu__type-content">
            <h3 itemProp="name">{item.name}</h3>
            <ArrowSvg />
          </div>
        </div>

        {hasChildren && (
          <ul
            className={`generator-menu__type-wrapper${isOpen ? " active" : ""}`}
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

  // Level 2: country (e.g. "United States") — collapsible, no itemType on <li>
  if (level === 2 && hasChildren) {
    return (
      <li itemType="https://schema.org/ItemList" itemProp="itemListElement" itemScope>
        <div
          className={`generator-menu__type-button${isOpen ? " active" : ""}`}
          itemProp="itemListElement"
          onClick={() => setIsOpen(!isOpen)}
          style={{ cursor: "pointer" }}
        >
          <div className="generator-menu__type-icon">
            <IconComponent name={item.icon} />
          </div>
          <div className="generator-menu__type-content">
            <h3 itemProp="name">{item.name}</h3>
            <ArrowSvg />
          </div>
        </div>

        <ul
          className={`generator-menu__type-wrapper${isOpen ? " active" : ""}`}
          itemScope
          itemType="https://schema.org/ItemList"
          itemProp="itemListElement"
        >
          {item.children!.map((child) => (
            <MenuItemComponent key={child.id} item={child} level={level + 1} />
          ))}
        </ul>
      </li>
    )
  }

  // Level 3+: leaf generator — link
  return (
    <li>
      <Link
        href={item.href || buildPath(item)}
        className="generator-menu__type-button"
        itemProp="url"
      >
        <div className="generator-menu__type-icon">
          <IconComponent name={item.icon} />
        </div>
        <div className="generator-menu__type-content" itemProp="name">
          <h4>{item.name}</h4>
        </div>
      </Link>
    </li>
  )
}
