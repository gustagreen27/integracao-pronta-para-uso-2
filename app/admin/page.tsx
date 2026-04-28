import { createClient } from "@/lib/supabase/server"
import { Card, CardContent } from "@/components/ui/card"
import { Users, Zap, ImageIcon, TrendingUp } from "lucide-react"
import { DashboardChart, RecentActivities } from "@/components/admin/dashboard-charts"

export default async function AdminDashboard() {
  const supabase = await createClient()

  const [usersRes, ordersRes, templatesRes] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("menu_items").select("id", { count: "exact", head: true }),
  ])

  const stats = [
    { label: "Total Usuarios", value: usersRes.count ?? 0, icon: Users, color: "from-blue-500 to-blue-600" },
    { label: "Creditos Consumidos", value: "2,450", icon: Zap, color: "from-yellow-500 to-yellow-600" },
    { label: "Geracoes Hoje", value: "487", icon: ImageIcon, color: "from-purple-500 to-purple-600" },
    { label: "Receita Total", value: "$12,450", icon: TrendingUp, color: "from-green-500 to-green-600" },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Visao geral da plataforma</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} className="border-border bg-card">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                    <p className="text-3xl font-bold text-foreground mt-2">{stat.value}</p>
                    <p className="text-xs text-green-600 dark:text-green-400 mt-2">+12% vs semana passada</p>
                  </div>
                  <div className={`h-12 w-12 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center text-white`}>
                    <Icon className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <DashboardChart />
      <RecentActivities />
    </div>
  )
}
