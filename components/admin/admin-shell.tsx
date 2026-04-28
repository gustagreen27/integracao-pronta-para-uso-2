"use client"

import { AdminSidebar } from "./admin-sidebar"
import { AdminTopbar } from "./admin-topbar"

export function AdminShell({ children, userEmail }: { children: React.ReactNode; userEmail: string }) {
  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar fixa */}
      <AdminSidebar />

      {/* Área principal */}
      <div className="flex-1 flex flex-col ml-64">
        {/* Topbar */}
        <AdminTopbar userEmail={userEmail} />

        {/* Conteúdo principal */}
        <main className="flex-1 overflow-auto pt-16">
          <div className="p-8 max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  )
}

