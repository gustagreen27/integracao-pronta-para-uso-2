import { apiRequest } from "@/lib/auth/server"
import { OrdersManager } from "@/components/admin/orders-manager"
import { PageHeader } from "@/components/admin/page-header"

interface OrderRow {
  id: string
  user_id: string | null
  generator_slug: string | null
  status: string
  amount: number | null
  form_data: any
  result_url: string | null
  created_at: string
  updated_at: string | null
  user_email?: string | null
}

export default async function AdminOrdersPage() {
  const { data, error } = await apiRequest<OrderRow[]>("/api/orders?all=true")

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Orders"
        description="Document generation orders placed by users."
        breadcrumbs={[{ label: "Orders" }]}
      />
      {error && (
        <p className="text-sm text-red-600">Failed to load orders: {error}</p>
      )}
      <OrdersManager orders={data ?? []} />
    </div>
  )
}