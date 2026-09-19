import Link from "next/link"
import { FolderPlus, Users, ShoppingCart, Zap, FileEdit, FileText } from "lucide-react"

const actions = [
  { label: "Create generator", href: "/admin/generators", icon: FolderPlus },
  { label: "View users", href: "/admin/users", icon: Users },
  { label: "View orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Manage credits", href: "/admin/credits", icon: Zap },
  { label: "Create blog post", href: "/admin/blog", icon: FileEdit },
  { label: "Open system logs", href: "/admin/logs", icon: FileText },
]

export function QuickActions() {
  return (
    <div className="admin-card">
      <div className="admin-card__header">
        <h3 className="admin-card__title">Quick actions</h3>
      </div>
      <div className="admin-card__body">
        <div className="admin-quick-actions">
          {actions.map((action) => {
            const Icon = action.icon
            return (
              <Link key={action.href} href={action.href} className="admin-quick-action">
                <span className="admin-quick-action__icon">
                  <Icon size={18} />
                </span>
                <span className="admin-quick-action__label">{action.label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
