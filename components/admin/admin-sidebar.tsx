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
  PanelLeftClose,
  PanelLeftOpen,
  ChevronsUpDown,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useState } from "react"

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

interface AdminSidebarProps {
  collapsed: boolean
  onToggleCollapsed: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
  userEmail: string
}

export function AdminSidebar({ collapsed, onToggleCollapsed, mobileOpen, onCloseMobile, userEmail }: AdminSidebarProps) {
  const pathname = usePathname()
  const [signOutOpen, setSignOutOpen] = useState(false)
  const userInitial = userEmail ? userEmail.charAt(0).toUpperCase() : "A"

  const renderLinks = (items: typeof mainMenuItems) =>
    items.map((item) => {
      const Icon = item.icon
      const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href))
      const link = (
        <Link
          key={item.href}
          href={item.href}
          onClick={onCloseMobile}
          className={`admin-sidebar__link${isActive ? " active" : ""}`}
        >
          <Icon />
          <span className="admin-sidebar__link-label">{item.label}</span>
        </Link>
      )
      if (!collapsed) return link
      return (
        <Tooltip key={item.href}>
          <TooltipTrigger asChild>{link}</TooltipTrigger>
          <TooltipContent side="right">{item.label}</TooltipContent>
        </Tooltip>
      )
    })

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          aria-hidden="true"
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 49 }}
          className="mobile-only"
        />
      )}
      <aside className={`admin-sidebar${mobileOpen ? " open" : ""}`}>
        <div className="admin-sidebar__logo">
          <div className="admin-sidebar__logo-brand">
            <div className="admin-sidebar__logo-icon">V</div>
            <span className="admin-sidebar__logo-text">VerifTools</span>
          </div>
          <button
            type="button"
            className="admin-sidebar__collapse-btn desktop-only"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" className="admin-sidebar__profile">
                <div className="admin-topbar__avatar">{userInitial}</div>
                <div className="admin-sidebar__profile-info">
                  <p className="admin-sidebar__profile-name">Administrator</p>
                  <p className="admin-sidebar__profile-email">{userEmail}</p>
                </div>
                <ChevronsUpDown size={14} className="admin-sidebar__link-label" style={{ color: "var(--admin-text-muted)" }} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" side="top" className="w-56">
              <DropdownMenuItem asChild>
                <Link href="/admin/settings">
                  <Settings className="mr-2 h-4 w-4" /> Account settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault()
                  setSignOutOpen(true)
                }}
              >
                <LogOut className="mr-2 h-4 w-4" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      <AlertDialog open={signOutOpen} onOpenChange={setSignOutOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out of the admin panel?</AlertDialogTitle>
            <AlertDialogDescription>
              You will need to sign in again to access {userEmail}&apos;s administrator session.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <form action="/auth/sign-out" method="post">
              <AlertDialogAction type="submit">Sign out</AlertDialogAction>
            </form>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
