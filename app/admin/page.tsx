import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Newspaper, FolderTree, ShoppingCart } from "lucide-react"

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const [usersRes, newsRes, menuRes, ordersRes, recentOrders] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("news").select("id", { count: "exact", head: true }),
    supabase.from("menu_items").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase
      .from("orders")
      .select("id, user_email, generator_name, amount, status, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
  ])

  const stats = [
    { label: "Usuários", value: usersRes.count ?? 0, icon: Users },
    { label: "Geradores", value: menuRes.count ?? 0, icon: FolderTree },
    { label: "Notícias", value: newsRes.count ?? 0, icon: Newspaper },
    { label: "Pedidos", value: ordersRes.count ?? 0, icon: ShoppingCart },
  ]

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl font-bold" style={{ color: "var(--black)" }}>
          Dashboard
        </h1>
        <p className="text-muted-foreground">Visão geral do Verif Tools.</p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label}>
              <CardContent className="p-6 flex items-center gap-4">
                <div
                  className="h-12 w-12 rounded-full flex items-center justify-center"
                  style={{ background: "var(--orange-light)", color: "var(--orange)" }}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </section>

      <section>
        <Card>
          <CardHeader>
            <CardTitle>Pedidos recentes</CardTitle>
          </CardHeader>
          <CardContent>
            {recentOrders.data && recentOrders.data.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-muted-foreground border-b">
                    <tr>
                      <th className="py-2 pr-4">Usuário</th>
                      <th className="py-2 pr-4">Gerador</th>
                      <th className="py-2 pr-4">Valor</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2">Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.data.map((order) => (
                      <tr key={order.id} className="border-b last:border-0">
                        <td className="py-2 pr-4">{order.user_email ?? "—"}</td>
                        <td className="py-2 pr-4">{order.generator_name ?? "—"}</td>
                        <td className="py-2 pr-4">${Number(order.amount).toFixed(2)}</td>
                        <td className="py-2 pr-4">
                          <span
                            className="px-2 py-1 rounded-full text-xs"
                            style={{ background: "var(--orange-light)", color: "var(--orange)" }}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-2">{new Date(order.created_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">Nenhum pedido ainda.</p>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
