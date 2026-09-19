import { createAdminClient } from "@/lib/supabase/server"
import { LogsManager, type ActivityLog } from "@/components/admin/logs-manager"

export const dynamic = "force-dynamic"

type ProfileRow = { id: string; email: string | null; full_name: string | null }
type GenerationRow = { id: string; user_id: string | null; generator_slug: string | null; status: string | null; created_at: string }
type OrderRow = {
  id: string
  user_id: string | null
  generator_slug: string | null
  status: string | null
  amount: number | null
  created_at: string
}
type DepositRow = {
  id: string
  user_id: string
  amount: number
  status: string
  payment_method: string | null
  created_at: string
}
type BalanceTransactionRow = {
  id: string
  user_id: string
  amount: number
  reason: string | null
  created_by: string | null
  created_at: string
}

function levelFromStatus(status: string | null): ActivityLog["level"] {
  const key = (status ?? "").toLowerCase()
  if (["completed", "success", "paid", "published", "active"].includes(key)) return "success"
  if (["failed", "error", "cancelled", "canceled", "blocked", "revoked"].includes(key)) return "error"
  if (["pending", "processing", "draft"].includes(key)) return "warning"
  return "info"
}

export default async function LogsPage() {
  const supabase = createAdminClient()

  const [profilesRes, generationsRes, ordersRes, depositsRes, transactionsRes] = await Promise.all([
    supabase.from("profiles").select("id, email, full_name"),
    supabase.from("generations").select("id, user_id, generator_slug, status, created_at").order("created_at", { ascending: false }).limit(150),
    supabase.from("orders").select("id, user_id, generator_slug, status, amount, created_at").order("created_at", { ascending: false }).limit(150),
    supabase.from("deposits").select("id, user_id, amount, status, payment_method, created_at").order("created_at", { ascending: false }).limit(150),
    supabase
      .from("balance_transactions")
      .select("id, user_id, amount, reason, created_by, created_at")
      .order("created_at", { ascending: false })
      .limit(150),
  ])

  const profiles = (profilesRes.data ?? []) as ProfileRow[]
  const profileMap = new Map(profiles.map((p) => [p.id, p.full_name || p.email || "Usuário desconhecido"]))
  const userLabel = (id: string | null) => (id ? profileMap.get(id) ?? "Usuário desconhecido" : "Sistema")

  const generationLogs: ActivityLog[] = ((generationsRes.data ?? []) as GenerationRow[]).map((g) => ({
    id: `generation-${g.id}`,
    level: levelFromStatus(g.status),
    action: "Geração de imagem",
    user: userLabel(g.user_id),
    message: `Geração "${g.generator_slug ?? "desconhecida"}" — status: ${g.status ?? "desconhecido"}`,
    timestamp: g.created_at,
  }))

  const orderLogs: ActivityLog[] = ((ordersRes.data ?? []) as OrderRow[]).map((o) => ({
    id: `order-${o.id}`,
    level: levelFromStatus(o.status),
    action: "Pedido",
    user: userLabel(o.user_id),
    message: `Pedido de "${o.generator_slug ?? "desconhecido"}" no valor de $${Number(o.amount ?? 0).toFixed(2)} — status: ${o.status ?? "desconhecido"}`,
    timestamp: o.created_at,
  }))

  const depositLogs: ActivityLog[] = ((depositsRes.data ?? []) as DepositRow[]).map((d) => ({
    id: `deposit-${d.id}`,
    level: levelFromStatus(d.status),
    action: "Depósito de créditos",
    user: userLabel(d.user_id),
    message: `Depósito de $${Number(d.amount).toFixed(2)}${d.payment_method ? ` via ${d.payment_method}` : ""} — status: ${d.status}`,
    timestamp: d.created_at,
  }))

  const adjustmentLogs: ActivityLog[] = ((transactionsRes.data ?? []) as BalanceTransactionRow[]).map((t) => ({
    id: `adjustment-${t.id}`,
    level: t.amount >= 0 ? "success" : "warning",
    action: "Ajuste de créditos",
    user: userLabel(t.user_id),
    message: `${t.amount >= 0 ? "Crédito" : "Débito"} de $${Math.abs(Number(t.amount)).toFixed(2)}${t.reason ? ` — ${t.reason}` : ""} (por ${userLabel(t.created_by)})`,
    timestamp: t.created_at,
  }))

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
