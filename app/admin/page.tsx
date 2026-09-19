import { createAdminClient } from "@/lib/supabase/server"
import { Users, Zap, ImageIcon, DollarSign, ShoppingCart } from "lucide-react"
import { DashboardChart } from "@/components/admin/dashboard-charts"
import { ActivityList } from "@/components/admin/activity-list"
import { QuickActions } from "@/components/admin/quick-actions"
import { MetricCard } from "@/components/admin/metric-card"

export const dynamic = "force-dynamic"

function startOfDay(d: Date) {
  const copy = new Date(d)
  copy.setHours(0, 0, 0, 0)
  return copy
}

function bucketByDay(dates: string[], days: number) {
  const buckets = new Map<string, number>()
  const today = startOfDay(new Date())
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(today)
    day.setDate(today.getDate() - i)
    buckets.set(day.toISOString().slice(0, 10), 0)
  }
  for (const iso of dates) {
    const day = startOfDay(new Date(iso)).toISOString().slice(0, 10)
    if (buckets.has(day)) buckets.set(day, (buckets.get(day) ?? 0) + 1)
  }
  return buckets
}

function periodChange(current: number, previous: number): { label: string; positive: boolean | null } {
  if (previous === 0 && current === 0) return { label: "No activity in either period", positive: null }
  if (previous === 0) return { label: "No previous-period data", positive: null }
  const delta = ((current - previous) / previous) * 100
  const rounded = Math.round(delta)
  return { label: `${rounded > 0 ? "+" : ""}${rounded}% vs previous period`, positive: rounded >= 0 }
}

export default async function AdminDashboard() {
  const supabase = createAdminClient()
  const now = new Date()
  const fourteenDaysAgo = new Date(now)
  fourteenDaysAgo.setDate(now.getDate() - 14)
  const sevenDaysAgo = new Date(now)
  sevenDaysAgo.setDate(now.getDate() - 7)

  const [usersRes, ordersRes, generationsRes, revenueRes, activityRes] = await Promise.all([
    supabase.from("profiles").select("created_at").gte("created_at", fourteenDaysAgo.toISOString()),
    supabase.from("orders").select("created_at").gte("created_at", fourteenDaysAgo.toISOString()),
    supabase.from("generations").select("created_at").gte("created_at", fourteenDaysAgo.toISOString()),
    supabase.from("orders").select("total_amount, amount, price, created_at").eq("status", "completed"),
    supabase
      .from("generations")
      .select("id, status, generator_slug, image_url, error_message, created_at, profiles(email, full_name)")
      .order("created_at", { ascending: false })
      .limit(8),
  ])

  const [totalUsersRes, totalOrdersRes, totalGenerationsRes] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("generations").select("id", { count: "exact", head: true }),
  ])

  const usersDates = (usersRes.data ?? []).map((r) => r.created_at as string)
  const ordersDates = (ordersRes.data ?? []).map((r) => r.created_at as string)
  const generationsDates = (generationsRes.data ?? []).map((r) => r.created_at as string)

  const usersLast7 = usersDates.filter((d) => new Date(d) >= sevenDaysAgo).length
  const usersPrev7 = usersDates.length - usersLast7
  const ordersLast7 = ordersDates.filter((d) => new Date(d) >= sevenDaysAgo).length
  const ordersPrev7 = ordersDates.length - ordersLast7
  const generationsLast7 = generationsDates.filter((d) => new Date(d) >= sevenDaysAgo).length
  const generationsPrev7 = generationsDates.length - generationsLast7

  const revenueAll = revenueRes.data ?? []
  const revenueLast7 = revenueAll.filter((r) => new Date(r.created_at as string) >= sevenDaysAgo)
  const revenuePrev7 = revenueAll.filter((r) => {
    const d = new Date(r.created_at as string)
    return d >= fourteenDaysAgo && d < sevenDaysAgo
  })
  const sumAmount = (rows: typeof revenueAll) =>
    rows.reduce((total, row) => {
      const amount = Number(row.total_amount ?? row.amount ?? row.price ?? 0)
      return total + (Number.isFinite(amount) ? amount : 0)
    }, 0)
  const revenueTotal = sumAmount(revenueAll)
  const revenueLast7Sum = sumAmount(revenueLast7)
  const revenuePrev7Sum = sumAmount(revenuePrev7)

  const usersBuckets = bucketByDay(usersDates, 7)
  const ordersBuckets = bucketByDay(ordersDates, 7)
  const generationsBuckets = bucketByDay(generationsDates, 7)
  const chartData = Array.from(usersBuckets.keys()).map((day) => ({
    date: new Date(day).toLocaleDateString("en-US", { weekday: "short" }),
    users: usersBuckets.get(day) ?? 0,
    orders: ordersBuckets.get(day) ?? 0,
    generations: generationsBuckets.get(day) ?? 0,
  }))

  type GenerationActivity = {
    id: string
    status: string
    generator_slug: string | null
    image_url: string | null
    error_message: string | null
    created_at: string
    profiles?: { email: string | null; full_name: string | null }[] | null
  }
  const activities = ((activityRes.data ?? []) as GenerationActivity[]).map((row) => ({
    id: row.id,
    user: row.profiles?.[0]?.full_name || row.profiles?.[0]?.email || "Unknown user",
    action: "Generated a document",
    detail: row.generator_slug ?? row.error_message ?? "—",
    status: row.status,
    createdAt: row.created_at,
  }))

  const stats = [
    {
      label: "Total Users",
      value: (totalUsersRes.count ?? 0).toLocaleString("en-US"),
      change: periodChange(usersLast7, usersPrev7),
      icon: Users,
      iconClass: "blue",
      tooltip: "Total registered accounts on the platform.",
    },
    {
      label: "Total Orders",
      value: (totalOrdersRes.count ?? 0).toLocaleString("en-US"),
      change: periodChange(ordersLast7, ordersPrev7),
      icon: ShoppingCart,
      iconClass: "purple",
      tooltip: "All orders placed, regardless of status.",
    },
    {
      label: "Generations",
      value: (totalGenerationsRes.count ?? 0).toLocaleString("en-US"),
      change: periodChange(generationsLast7, generationsPrev7),
      icon: ImageIcon,
      iconClass: "orange",
      tooltip: "Documents generated across all generators.",
    },
    {
      label: "Revenue",
      value: `$${revenueTotal.toFixed(2)}`,
      change: periodChange(revenueLast7Sum, revenuePrev7Sum),
      icon: DollarSign,
      iconClass: "green",
      tooltip: "Sum of completed orders.",
    },
  ]

  const lastUpdated = now.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })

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

      <div className="admin-stats">
        {stats.map((stat) => (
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
