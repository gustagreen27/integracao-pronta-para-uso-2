import type { ReactNode } from "react"
import { Inbox, AlertTriangle } from "lucide-react"

export function EmptyState({
  title = "No results found",
  description,
  icon,
  action,
}: {
  title?: string
  description?: string
  icon?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="admin-empty">
      <div className="admin-empty__icon">{icon ?? <Inbox size={20} />}</div>
      <p className="admin-empty__title">{title}</p>
      {description && <p className="admin-empty__desc">{description}</p>}
      {action}
    </div>
  )
}

export function ErrorState({ message = "Something went wrong. Please try again." }: { message?: string }) {
  return (
    <div className="admin-error">
      <AlertTriangle size={20} />
      <p style={{ fontSize: "13px" }}>{message}</p>
    </div>
  )
}

export function TableSkeleton({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r}>
              {Array.from({ length: columns }).map((__, c) => (
                <td key={c}>
                  <div className="admin-skeleton" style={{ height: "14px", width: c === 0 ? "70%" : "50%" }} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
