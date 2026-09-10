import { createAdminClient } from "@/lib/supabase/server"
import { OrdersManager } from "@/components/admin/orders-manager"

export default async function AdminOrdersPage() {
  const supabase = createAdminClient()
  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500)

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold">Pedidos</h1>
        <p className="text-muted-foreground">Pedidos de geração de documentos.</p>
      </header>
      <OrdersManager orders={orders ?? []} />
    </div>
  )
}
