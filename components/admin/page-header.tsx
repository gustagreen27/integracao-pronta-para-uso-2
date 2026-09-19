import Link from "next/link"
import { ChevronRight, Home } from "lucide-react"
import type { ReactNode } from "react"

interface Crumb {
  label: string
  href?: string
}

interface PageHeaderProps {
  title: string
  description?: string
  breadcrumbs?: Crumb[]
  actions?: ReactNode
}

export function PageHeader({ title, description, breadcrumbs, actions }: PageHeaderProps) {
  return (
    <div className="admin-content__header">
      <div style={{ minWidth: 0 }}>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="admin-breadcrumbs" aria-label="Breadcrumb">
            <Link href="/admin" aria-label="Dashboard">
              <Home size={13} />
            </Link>
            {breadcrumbs.map((crumb, i) => {
              const isLast = i === breadcrumbs.length - 1
              return (
                <span key={crumb.label} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <ChevronRight size={12} />
                  {crumb.href && !isLast ? (
                    <Link href={crumb.href}>{crumb.label}</Link>
                  ) : (
                    <span className="current">{crumb.label}</span>
                  )}
                </span>
              )
            })}
          </nav>
        )}
        <h1 className="admin-content__title text-balance">{title}</h1>
        {description && <p className="admin-content__subtitle">{description}</p>}
      </div>
      {actions && <div className="admin-content__actions">{actions}</div>}
    </div>
  )
}
