"use client"

import { useEffect, useState } from "react"
import { AdminSidebar } from "./admin-sidebar"
import { AdminTopbar } from "./admin-topbar"

export function AdminShell({ children, userEmail }: { children: React.ReactNode; userEmail: string }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const stored = window.localStorage.getItem("admin-sidebar-collapsed")
    if (stored === "true") setCollapsed(true)
  }, [])

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev
      window.localStorage.setItem("admin-sidebar-collapsed", String(next))
      return next
    })
  }

  return (
    <div className="admin-shell" data-collapsed={collapsed ? "true" : "false"}>
      <AdminSidebar
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        userEmail={userEmail}
      />
      <div className="admin-main">
        <AdminTopbar userEmail={userEmail} onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="admin-content">{children}</main>
      </div>
    </div>
  )
}
