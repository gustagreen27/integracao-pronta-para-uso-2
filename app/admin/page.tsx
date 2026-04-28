import { createClient } from "@/lib/supabase/server"
import { Users, Zap, ImageIcon, TrendingUp, DollarSign, ShoppingCart } from "lucide-react"
import { DashboardChart, RecentActivities } from "@/components/admin/dashboard-charts"

export default async function AdminDashboard() {
  const supabase = await createClient()

  const [usersRes, ordersRes, generationsRes] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("generations").select("id", { count: "exact", head: true }),
  ])

  const stats = [
    { label: "Total Users", value: usersRes.count ?? 0, change: "+12%", positive: true, icon: Users, iconClass: "blue" },
    { label: "Total Orders", value: ordersRes.count ?? 0, change: "+8%", positive: true, icon: ShoppingCart, iconClass: "purple" },
    { label: "Generations", value: generationsRes.count ?? 0, change: "+24%", positive: true, icon: ImageIcon, iconClass: "orange" },
    { label: "Revenue", value: "$12,450", change: "+18%", positive: true, icon: DollarSign, iconClass: "green" },
  ]

  return (
    <>
      <div className="admin-content__header">
        <h1 className="admin-content__title">Dashboard</h1>
        <p className="admin-content__subtitle">Welcome back! Here&apos;s what&apos;s happening with your platform.</p>
      </div>

      <div className="admin-stats">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="admin-stat">
              <div className="admin-stat__content">
                <p className="admin-stat__label">{stat.label}</p>
                <p className="admin-stat__value">{stat.value}</p>
                <p className={`admin-stat__change ${stat.positive ? "positive" : "negative"}`}>
                  {stat.change} vs last week
                </p>
              </div>
              <div className={`admin-stat__icon ${stat.iconClass}`}>
                <Icon size={24} />
              </div>
            </div>
          )
        })}
      </div>

      <DashboardChart />
      <RecentActivities />
    </>
  )
}
