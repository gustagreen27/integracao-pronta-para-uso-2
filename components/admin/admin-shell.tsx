"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, FolderTree, Newspaper, HelpCircle, Users, ShoppingCart, Settings, LogOut, Home } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/generators", label: "Geradores", icon: FolderTree },
  { href: "/admin/news", label: "Notícias", icon: Newspaper },
  { href: "/admin/faq", label: "FAQ", icon: HelpCircle },
  { href: "/admin/users", label: "Usuários", icon: Users },
  { href: "/admin/orders", label: "Pedidos", icon: ShoppingCart },
  { href: "/admin/settings", label: "Configurações", icon: Settings },
]

export function AdminShell({ children, userEmail }: { children: React.ReactNode; userEmail: string }) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen flex" style={{ background: "var(--grey-10)" }}>
      <aside className="w-64 bg-white border-r flex flex-col">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold" style={{ color: "var(--orange)" }}>
            Verif Tools
          </h1>
          <p className="text-xs text-muted-foreground">Admin Panel</p>
        </div>

        <nav className="flex-1 p-3 flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                  active ? "bg-orange-50 font-semibold" : "hover:bg-gray-50",
                )}
                style={active ? { color: "var(--orange)" } : { color: "var(--black)" }}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-3 border-t flex flex-col gap-1">
          <Link
            href="/"
            className="flex items-center gap-3 px-3 py-2 rounded-md text-sm hover:bg-gray-50"
            style={{ color: "var(--black)" }}
          >
            <Home className="h-4 w-4" />
            Voltar ao site
          </Link>
          <form action="/auth/sign-out" method="post">
            <button
              type="submit"
              className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm hover:bg-gray-50 text-left"
              style={{ color: "var(--danger)" }}
            >
              <LogOut className="h-4 w-4" />
              Sair
            </button>
          </form>
          <div className="px-3 pt-2 text-xs text-muted-foreground truncate" title={userEmail}>
            {userEmail}
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-8">{children}</div>
      </main>
    </div>
  )
}
