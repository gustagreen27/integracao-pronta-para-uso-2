"use client"

import { AdminSidebar } from "./admin-sidebar"
import { AdminTopbar } from "./admin-topbar"

export function AdminShell({ children, userEmail }: { children: React.ReactNode; userEmail: string }) {
  return (
    <div className="admin-shell">
      <AdminSidebar />
      <div className="admin-main">
        <AdminTopbar userEmail={userEmail} />
        <main className="admin-content">{children}</main>
      </div>
    </div>
  )
}

