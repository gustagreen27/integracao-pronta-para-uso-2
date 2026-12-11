import { apiRequest } from "@/lib/auth/server"
import { LogsManager, type ActivityLog } from "@/components/admin/logs-manager"

export const dynamic = "force-dynamic"

interface ProfileRow {
 id: string
 email: string | null
 full_name: string | null
}

interface DepositRow {
 id: string
 user_id: string
 amount: number
 status: string
 payment_method: string | null
 created_at: string
 user_email?: string | null
}

interface OrderRow {
 id: string
 user_id: string | null
 generator_slug: string | null
 status: string | null
 amount: number | null
 created_at: string
 user_email?: string | null
}

function levelFromStatus(status: string | null): ActivityLog["level"] {
 const key = (status ?? "").toLowerCase()
 if (["completed", "success", "paid", "published", "active"].includes(key)) return "success"
 if (["failed", "error", "cancelled", "canceled", "blocked", "revoked"].includes(key)) return "error"
 if (["pending", "processing", "draft"].includes(key)) return "warning"
 return "info"
}

export default async function LogsPage() {
 // Fetch profiles for user label mapping
 const { data: profilesData } = await apiRequest<{ data: ProfileRow[] }>("/api/admin/users?limit=100")
 const profiles = (profilesData as any)?.data ?? profilesData ?? []
 const profileMap = new Map(
 (profiles as ProfileRow[]).map((p) => [p.id, p.full_name || p.email || "Usuário desconhecido"])
 )
 const userLabel = (id: string | null) => (id ? profileMap.get(id) ?? "Usuário desconhecido" : "Sistema")

 // Fetch deposits (admin view)
 const { data: depositsData } = await apiRequest<DepositRow[]>("/api/deposits?all=true")
 const deposits = depositsData ?? []

 const depositLogs: ActivityLog[] = (deposits as DepositRow[]).map((d) => ({
 id: `deposit-${d.id}`,
 level: levelFromStatus(d.status),
 action: "Depósito de créditos",
 user: d.user_email || userLabel(d.user_id),
 message: `Depósito de $${Number(d.amount).toFixed(2)}${d.payment_method ? ` via ${d.payment_method}` : ""} — status: ${d.status}`,
 timestamp: d.created_at,
 }))

 // Fetch orders (admin view)
 const { data: ordersData } = await apiRequest<OrderRow[]>("/api/orders?all=true")
 const orders = ordersData ?? []

 const orderLogs: ActivityLog[] = (orders as OrderRow[]).map((o) => ({
 id: `order-${o.id}`,
 level: levelFromStatus(o.status),
 action: "Pedido",
 user: o.user_email || userLabel(o.user_id),
 message: `Pedido de "${o.generator_slug ?? "desconhecido"}" no valor de $${Number(o.amount ?? 0).toFixed(2)} — status: ${o.status ?? "desconhecido"}`,
 timestamp: o.created_at,
 }))

 // Backend doesn't expose generations or balance_transactions admin endpoints yet.
 const generationLogs: ActivityLog[] = []
 const adjustmentLogs: ActivityLog[] = []

 const logs = [...generationLogs, ...orderLogs, ...depositLogs, ...adjustmentLogs].sort(
 (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
 )

 return (
 <div className="space-y-6">
 <div>
 <h1 className="text-3xl font-bold text-foreground">Logs do Sistema</h1>
 <p className="text-muted-foreground mt-1">Histórico real de gerações, pedidos, depósitos e ajustes de crédito</p>
 </div>
 <LogsManager logs={logs} />
 </div>
 )
}