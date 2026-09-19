import { createAdminClient } from "@/lib/supabase/server"
import { OrdersManager } from "@/components/admin/orders-manager"
import { PageHeader } from "@/components/admin/page-header"

export default async function AdminOrdersPage() {
  const supabase = createAdminClient()
  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Orders"
        description="Document generation orders placed by users."
        breadcrumbs={[{ label: "Orders" }]}
      />
      <OrdersManager orders={orders ?? []} />
    </div>
  )
}
