import { apiRequest } from "@/lib/auth/server"
import { CreditsManager, type CreditEvent, type UserOption } from "@/components/admin/credits-manager"

export const dynamic = "force-dynamic"

interface ProfileRow {
  id: string
  email: string | null
  full_name: string | null
  balance: number | null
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

interface BalanceTransactionRow {
  id: string
  user_id: string
  amount: number
  reason: string | null
  created_by: string | null
  created_at: string
}

export default async function CreditsPage() {
  // Fetch profiles for user list and mapping
  const { data: profilesData } = await apiRequest<ProfileRow[]>("/api/admin/users?limit=100")
  const profiles = (profilesData as any)?.data ?? profilesData ?? []
  const profileMap = new Map(
    (profiles as ProfileRow[]).map((p) => [p.id, p.full_name || p.email || "Usuário desconhecido"])
  )

  const users: UserOption[] = (profiles as ProfileRow[]).map((p) => ({
    id: p.id,
    label: p.full_name || p.email || p.id,
    balance: Number(p.balance ?? 0),
  }))

  // Fetch all deposits (admin view)
  const { data: depositsData } = await apiRequest<DepositRow[]>("/api/deposits?all=true")
  const deposits = depositsData ?? []

  const depositEvents: CreditEvent[] = (deposits as DepositRow[]).map((d) => ({
    id: d.id,
    type: "deposit" as const,
    userLabel: d.user_email || (profileMap.get(d.user_id) ?? "Usuário desconhecido"),
    amount: Number(d.amount),
    status: d.status,
    detail: d.payment_method ? `Depósito via ${d.payment_method}` : "Depósito",
    createdBy: null,
    createdAt: d.created_at,
  }))

  // Backend doesn't expose a dedicated balance_transactions admin endpoint.
  // We use an empty array as placeholder until one is added.
  const adjustmentEvents: CreditEvent[] = []

  const events = [...depositEvents, ...adjustmentEvents].sort(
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