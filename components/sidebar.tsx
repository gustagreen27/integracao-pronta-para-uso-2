"use client"

import { useState } from "react"
import Link from "next/link"
import { MenuItemComponent } from "./menu-item"
import type { MenuItem } from "@/lib/menu-types"
import { Logo } from "./logo"

interface SidebarProps {
  items: MenuItem[]
}

export function Sidebar({ items }: SidebarProps) {
  const [query, setQuery] = useState("")
  const [showGenerators, setShowGenerators] = useState(true)

  return (
    <header className="ltr left-menu">
      <Link
        aria-current="page"
        href="/en/"
        itemProp="url"
        aria-label="Go to home Page"
      >
        <div className="content_block logo_block" itemProp="name">
          <Logo />
        </div>
      </Link>

      <nav
        className="generator-menu left-menu-content content_block"
        itemType="https://schema.org/SiteNavigationElement"
        itemScope
      >
        <h2 className="generator-menu__header" itemProp="name">All generators</h2>

        <div
          itemScope
          itemType="https://schema.org/SearchAction"
          className="generator-menu__input"
        >
          <div
            className="generator-menu__icon loupe"
            style={{ backgroundImage: "url(/img/svg/search.svg)", width: 24, height: 24, minWidth: 24 }}
          />
          <input
            aria-label="Search"
            id="query-input"
            itemProp="query-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search..."
          />
        </div>

        <button
          type="button"
          className="button green generator-menu__show"
          onClick={() => setShowGenerators(!showGenerators)}
        >
          {showGenerators ? "Hide generators" : "Show generators"}
        </button>

        <div className={`generator-menu__wrapper${showGenerators ? "" : " collapsed"}`}>
          <ul
            itemScope
            itemType="https://schema.org/ItemList"
            itemProp="about"
          >
            {items
              .filter((item) =>
                query === "" ||
                item.name.toLowerCase().includes(query.toLowerCase()) ||
                item.children?.some((c) =>
                  c.name.toLowerCase().includes(query.toLowerCase()) ||
                  c.children?.some((g) => g.name.toLowerCase().includes(query.toLowerCase()))
                )
              )
              .map((item) => (
                <MenuItemComponent key={item.id} item={item} level={1} />
              ))}
          </ul>
        </div>
      </nav>
    </header>
  )
}
