"use client"

import { Bell, Search, Menu } from "lucide-react"
import { useState } from "react"

interface AdminTopbarProps {
  userEmail: string
}

export function AdminTopbar({ userEmail }: AdminTopbarProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const userInitial = userEmail ? userEmail.charAt(0).toUpperCase() : "A"

  return (
    <header className="admin-topbar">
      <div className="admin-topbar__left" style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <button className="admin-topbar__btn" style={{ display: "none" }}>
          <Menu size={18} />
        </button>
        <div style={{ position: "relative" }}>
          <Search size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--admin-text-muted)" }} />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="admin-form__input"
            style={{ paddingLeft: "36px", width: "280px", height: "36px" }}
          />
        </div>
      </div>

      <div className="admin-topbar__actions">
        <button className="admin-topbar__btn">
          <Bell size={18} />
        </button>

        <div className="admin-topbar__divider" />

        <div className="admin-topbar__user">
          <div className="admin-topbar__user-info">
            <p className="admin-topbar__user-name">Administrator</p>
            <p className="admin-topbar__user-email">{userEmail}</p>
          </div>
          <div className="admin-topbar__avatar">{userInitial}</div>
        </div>
      </div>
    </header>
  )
}
