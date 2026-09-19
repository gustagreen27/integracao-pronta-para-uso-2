"use client"

import { Bell, Search, Menu, ExternalLink, Settings, LogOut, ChevronRight } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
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
import { EmptyState } from "@/components/admin/empty-state"

const LABELS: Record<string, string> = {
  admin: "Dashboard",
  generators: "Generators",
  users: "Users",
  orders: "Orders",
  generations: "Generations",
  blog: "Blog",
  templates: "Templates",
  categories: "Categories",
  news: "News",
  faq: "FAQ",
  credits: "Credits",
  api: "API Keys",
  logs: "Logs",
  settings: "Settings",
}

interface AdminTopbarProps {
  userEmail: string
  onOpenMobileMenu: () => void
}

export function AdminTopbar({ userEmail, onOpenMobileMenu }: AdminTopbarProps) {
  const pathname = usePathname()
  const [searchQuery, setSearchQuery] = useState("")
  const [signOutOpen, setSignOutOpen] = useState(false)
  const userInitial = userEmail ? userEmail.charAt(0).toUpperCase() : "A"

  const segments = pathname.split("/").filter(Boolean)
  const crumbs = segments.map((seg, i) => ({
    label: LABELS[seg] ?? seg.charAt(0).toUpperCase() + seg.slice(1),
    href: "/" + segments.slice(0, i + 1).join("/"),
  }))

  return (
    <header className="admin-topbar">
      <div style={{ display: "flex", alignItems: "center", gap: "14px", minWidth: 0, flex: 1 }}>
        <button className="admin-topbar__btn mobile-only" onClick={onOpenMobileMenu} aria-label="Open menu">
          <Menu size={18} />
        </button>

        <nav className="admin-topbar__breadcrumb desktop-only" aria-label="Breadcrumb">
          {crumbs.map((crumb, i) => {
            const isLast = i === crumbs.length - 1
            return (
              <span key={crumb.href} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                {i > 0 && <ChevronRight size={12} />}
                {isLast ? <span className="current">{crumb.label}</span> : <Link href={crumb.href}>{crumb.label}</Link>}
              </span>
            )
          })}
        </nav>

        <div style={{ position: "relative", marginLeft: "auto", maxWidth: "280px", width: "100%" }} className="desktop-only">
          <Search
            size={16}
            style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--admin-text-muted)" }}
          />
          <input
            type="text"
            placeholder="Search users, orders, generators..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="admin-form__input"
            style={{ paddingLeft: "36px", height: "36px" }}
            aria-label="Global search"
          />
        </div>
      </div>

      <div className="admin-topbar__actions">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="admin-topbar__btn" aria-label="Notifications">
              <Bell size={17} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <div style={{ padding: "4px" }}>
              <EmptyState title="No new notifications" description="You're all caught up." />
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <Link href="/" target="_blank" rel="noopener noreferrer" className="admin-topbar__btn desktop-only" aria-label="View site">
          <ExternalLink size={16} />
        </Link>

        <div className="admin-topbar__divider desktop-only" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="admin-topbar__user">
              <div className="admin-topbar__user-info desktop-only">
                <p className="admin-topbar__user-name">Administrator</p>
                <p className="admin-topbar__user-email">{userEmail}</p>
              </div>
              <div className="admin-topbar__avatar">{userInitial}</div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem asChild>
              <Link href="/admin/settings">
                <Settings className="mr-2 h-4 w-4" /> Account settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" /> View site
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
    </header>
  )
}
