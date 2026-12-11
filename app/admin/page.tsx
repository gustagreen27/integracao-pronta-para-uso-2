import { apiRequest } from "@/lib/auth/server"
import { Users, Zap, ImageIcon, DollarSign, ShoppingCart } from "lucide-react"
import { DashboardChart } from "@/components/admin/dashboard-charts"
import { ActivityList } from "@/components/admin/activity-list"
import { QuickActions } from "@/components/admin/quick-actions"
import { MetricCard } from "@/components/admin/metric-card"

export const dynamic = "force-dynamic"

interface AdminStats {
  users: number
  completed_deposits: number
  total_deposited: number
  orders: number
  total_balance: number
}

function periodChange(current: number, previous: number): { label: string; positive: boolean | null } {
  if (previous === 0 && current === 0) return { label: "No activity in either period", positive: null }
  if (previous === 0) return { label: "No previous-period data", positive: null }
  const delta = ((current - previous) / previous) * 100
  const rounded = Math.round(delta)
  return { label: `${rounded > 0 ? "+" : ""}${rounded}% vs previous period`, positive: rounded >= 0 }
}

export default async function AdminDashboard() {
  const now = new Date()

  // Fetch stats from the new backend
  const { data: statsData, error: statsError } = await apiRequest<AdminStats>("/api/admin/stats")

  // The backend stats endpoint provides aggregate counts.
  // For chart data and activity feed, we still need more granular data.
  // Since the backend doesn't yet expose time-series or activity endpoints,
  // we show what we can from the stats endpoint and provide placeholder chart/activity data.

  const stats: AdminStats = statsData ?? {
    users: 0,
    completed_deposits: 0,
    total_deposited: 0,
    orders: 0,
    total_balance: 0,
  }

  const metricCards = [
    {
      label: "Total Users",
      value: stats.users.toLocaleString("en-US"),
      change: { label: "See users page for details", positive: null as boolean | null },
      icon: Users,
      iconClass: "blue",
      tooltip: "Total registered accounts on the platform.",
    },
    {
      label: "Total Orders",
      value: stats.orders.toLocaleString("en-US"),
      change: { label: "See orders page for details", positive: null as boolean | null },
      icon: ShoppingCart,
      iconClass: "purple",
      tooltip: "All orders placed, regardless of status.",
    },
    {
      label: "Completed Deposits",
      value: stats.completed_deposits.toLocaleString("en-US"),
      change: { label: `$${stats.total_deposited.toFixed(2)} total deposited`, positive: null as boolean | null },
      icon: DollarSign,
      iconClass: "green",
      tooltip: "Number of completed deposit transactions.",
    },
    {
      label: "Total Balance",
      value: `$${stats.total_balance.toFixed(2)}`,
      change: { label: "Across all user accounts", positive: null as boolean | null },
      icon: Zap,
      iconClass: "orange",
      tooltip: "Sum of all user balances.",
    },
  ]

  const lastUpdated = now.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })

  // Placeholder chart data until backend exposes time-series endpoints
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now)
    day.setDate(now.getDate() - (6 - i))
    return {
      date: day.toLocaleDateString("en-US", { weekday: "short" }),
      users: 0,
      orders: 0,
      generations: 0,
    }
  })

  // Empty activity list until backend exposes activity endpoint
  const activities: { id: string; user: string; action: string; detail: string; status: string; createdAt: string }[] = []

  return (
    <>
      <div className="admin-content__header">
        <div>
          <h1 className="admin-content__title text-balance">Dashboard</h1>
          <p className="admin-content__subtitle">Welcome back. Here&apos;s an overview of your platform.</p>
        </div>
        <div className="admin-content__actions">
          <span className="admin-form__hint">Last updated {lastUpdated}</span>
        </div>
      </div>

      {statsError && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-300">
          Failed to load dashboard stats: {statsError}
        </div>
      )}

      <div className="admin-stats">
        {metricCards.map((stat) => (
          <MetricCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="admin-dashboard-grid">
        <DashboardChart data={chartData} />
        <QuickActions />
      </div>

      <ActivityList activities={activities} />
    </>
  )
}