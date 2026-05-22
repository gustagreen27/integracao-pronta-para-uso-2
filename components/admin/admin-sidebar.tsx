"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  Zap,
  ImageIcon,
  Layers,
  Key,
  FolderTree,
  FileText,
  Settings,
  LogOut,
  Newspaper,
  HelpCircle,
  ShoppingCart,
  BookOpen,
} from "lucide-react"

const mainMenuItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Generators", href: "/admin/generators", icon: FolderTree },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Generations", href: "/admin/generations", icon: ImageIcon },
]

const contentMenuItems = [
  { label: "Blog", href: "/admin/blog", icon: BookOpen },
  { label: "Templates", href: "/admin/templates", icon: Layers },
  { label: "Categories", href: "/admin/categories", icon: FolderTree },
  { label: "News", href: "/admin/news", icon: Newspaper },
  { label: "FAQ", href: "/admin/faq", icon: HelpCircle },
]

const systemMenuItems = [
  { label: "Credits", href: "/admin/credits", icon: Zap },
  { label: "API Keys", href: "/admin/api", icon: Key },
  { label: "Logs", href: "/admin/logs", icon: FileText },
  { label: "Settings", href: "/admin/settings", icon: Settings },
]

export function AdminSidebar() {
  const pathname = usePathname()

  const renderLinks = (items: typeof mainMenuItems) => (
    items.map((item) => {
      const Icon = item.icon
      const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href))
      return (
        <Link
          key={item.href}
          href={item.href}
          className={`admin-sidebar__link${isActive ? " active" : ""}`}
        >
          <Icon />
          {item.label}
        </Link>
      )
    })
  )

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__logo">
        <div className="admin-sidebar__logo-icon">V</div>
        <span className="admin-sidebar__logo-text">VerifTools</span>
      </div>

      <nav className="admin-sidebar__nav">
        <div className="admin-sidebar__section">
          <div className="admin-sidebar__section-title">Main</div>
          {renderLinks(mainMenuItems)}
        </div>

        <div className="admin-sidebar__section">
          <div className="admin-sidebar__section-title">Content</div>
          {renderLinks(contentMenuItems)}
        </div>

        <div className="admin-sidebar__section">
          <div className="admin-sidebar__section-title">System</div>
          {renderLinks(systemMenuItems)}
        </div>
      </nav>

      <div className="admin-sidebar__footer">
        <form action="/auth/sign-out" method="post">
          <button type="submit" className="admin-sidebar__link" style={{ width: "100%" }}>
            <LogOut />
            Sign Out
          </button>
        </form>
      </div>
    </aside>
  )
}
