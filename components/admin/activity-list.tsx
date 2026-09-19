import Link from "next/link"
import { StatusBadge } from "@/components/admin/status-badge"
import { EmptyState } from "@/components/admin/empty-state"
import { Activity } from "lucide-react"

interface ActivityItem {
  id: string
  user: string
  action: string
  detail: string
  status: string
  createdAt: string
}

function relativeTime(iso: string) {
  const date = new Date(iso)
  const diffMs = Date.now() - date.getTime()
  const minutes = Math.round(diffMs / 60000)
  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`
  const days = Math.round(hours / 24)
  return `${days} day${days === 1 ? "" : "s"} ago`
}

export function ActivityList({ activities }: { activities: ActivityItem[] }) {
  return (
    <div className="admin-card">
      <div className="admin-card__header">
        <h3 className="admin-card__title">Recent activity</h3>
        <Link href="/admin/generations" className="admin-btn secondary small">
          View all
        </Link>
      </div>
      <div className="admin-card__body" style={{ padding: 0 }}>
        {activities.length === 0 ? (
          <div style={{ padding: "24px" }}>
            <EmptyState
              icon={<Activity size={20} />}
              title="No activity found"
              description="Once users start generating documents, their activity will show up here."
            />
          </div>
        ) : (
          activities.map((activity) => (
            <div key={activity.id} className="admin-activity">
              <div className="admin-activity__avatar">{activity.user.charAt(0).toUpperCase()}</div>
              <div className="admin-activity__body">
                <p className="admin-activity__title">
                  <span className="user">{activity.user}</span> &mdash; {activity.action}
                </p>
                <p className="admin-activity__detail">{activity.detail}</p>
              </div>
              <div className="admin-activity__meta">
                <span className="admin-activity__time" title={new Date(activity.createdAt).toLocaleString("en-US")}>
                  {relativeTime(activity.createdAt)}
                </span>
                <StatusBadge status={activity.status} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
