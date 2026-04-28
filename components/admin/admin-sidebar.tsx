"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  Zap,
  ImageIcon,
  Layers,
  BarChart3,
  Key,
  FolderTree,
  FileText,
  Settings,
  LogOut,
} from "lucide-react"
import { Button } from "@/components/ui/button"

const menuItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Usuários", href: "/admin/users", icon: Users },
  { label: "Créditos", href: "/admin/credits", icon: Zap },
  { label: "Templates", href: "/admin/templates", icon: Layers },
  { label: "Gerações", href: "/admin/generations", icon: ImageIcon },
  { label: "API Keys", href: "/admin/api", icon: Key },
  { label: "Categorias", href: "/admin/categories", icon: FolderTree },
  { label: "Logs", href: "/admin/logs", icon: FileText },
  { label: "Configurações", href: "/admin/settings", icon: Settings },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 border-r border-border bg-sidebar flex flex-col fixed left-0 top-0 h-screen">
      {/* Logo */}
      <div className="h-16 border-b border-border flex items-center px-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white font-bold text-sm">
            V
          </div>
          <span className="font-semibold text-foreground">VerifTools Admin</span>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-4 space-y-2">
        <form action="/auth/sign-out" method="post">
          <Button
            type="submit"
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-foreground"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sair
          </Button>
        </form>
      </div>
    </aside>
  )
}
