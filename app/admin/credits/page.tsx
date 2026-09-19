import { createAdminClient } from "@/lib/supabase/server"
import { CreditsManager, type CreditEvent, type UserOption } from "@/components/admin/credits-manager"

export const dynamic = "force-dynamic"

type ProfileRow = { id: string; email: string | null; full_name: string | null; balance: number | null }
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

export default async function CreditsPage() {
  const supabase = createAdminClient()

  const [profilesRes, depositsRes, transactionsRes] = await Promise.all([
    supabase.from("profiles").select("id, email, full_name, balance").order("full_name"),
    supabase.from("deposits").select("id, user_id, amount, status, payment_method, created_at").order("created_at", { ascending: false }).limit(300),
    supabase
      .from("balance_transactions")
      .select("id, user_id, amount, reason, created_by, created_at")
      .order("created_at", { ascending: false })
      .limit(300),
  ])

  const profiles = (profilesRes.data ?? []) as ProfileRow[]
  const profileMap = new Map(profiles.map((p) => [p.id, p.full_name || p.email || "Usuário desconhecido"]))

  const users: UserOption[] = profiles.map((p) => ({
    id: p.id,
    label: p.full_name || p.email || p.id,
    balance: Number(p.balance ?? 0),
  }))

  const deposits: CreditEvent[] = ((depositsRes.data ?? []) as DepositRow[]).map((d) => ({
    id: d.id,
    type: "deposit",
    userLabel: profileMap.get(d.user_id) ?? "Usuário desconhecido",
    amount: Number(d.amount),
    status: d.status,
    detail: d.payment_method ? `Depósito via ${d.payment_method}` : "Depósito",
    createdBy: null,
    createdAt: d.created_at,
  }))

  const adjustments: CreditEvent[] = ((transactionsRes.data ?? []) as BalanceTransactionRow[]).map((t) => ({
    id: t.id,
    type: "adjustment",
    userLabel: profileMap.get(t.user_id) ?? "Usuário desconhecido",
    amount: Number(t.amount),
    status: "completed",
    detail: t.reason ?? "Ajuste manual",
    createdBy: t.created_by ? profileMap.get(t.created_by) ?? null : null,
    createdAt: t.created_at,
  }))

  const events = [...deposits, ...adjustments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Créditos</h1>
        <p className="text-muted-foreground mt-1">Sistema de controle de saldo e transações</p>
      </div>
      <CreditsManager users={users} events={events} />
    </div>
  )
}
