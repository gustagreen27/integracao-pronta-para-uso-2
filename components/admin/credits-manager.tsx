"use client"

import { useMemo, useState, useTransition } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Download, Plus, TrendingDown, TrendingUp, Wallet } from "lucide-react"
import { addCredits } from "@/app/admin/credits/actions"

export type UserOption = { id: string; label: string; balance: number }
export type CreditEvent = {
  id: string
  type: "deposit" | "adjustment"
  userLabel: string
  amount: number
  status: string
  detail: string
  createdBy: string | null
  createdAt: string
}

export function CreditsManager({ users, events }: { users: UserOption[]; events: CreditEvent[] }) {
  const [open, setOpen] = useState(false)
  const [userId, setUserId] = useState("")
  const [amount, setAmount] = useState("")
  const [reason, setReason] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const totalDeposited = events
    .filter((e) => e.type === "deposit" && (e.status === "completed" || e.status === "finished"))
    .reduce((sum, e) => sum + e.amount, 0)
  const totalAdjustments = events.filter((e) => e.type === "adjustment").reduce((sum, e) => sum + e.amount, 0)
  const currentBalance = users.reduce((sum, u) => sum + u.balance, 0)

  const filtered = useMemo(
    () => (filterType === "all" ? events : events.filter((e) => e.type === filterType)),
    [events, filterType],
  )

  const exportCsv = () => {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`
    const rows = [
      ["id", "tipo", "usuário", "valor", "status", "detalhe", "criado por", "data"],
      ...filtered.map((e) => [e.id, e.type, e.userLabel, e.amount, e.status, e.detail, e.createdBy, e.createdAt]),
    ]
    const csv = rows.map((row) => row.map(escape).join(",")).join("\n")
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "creditos.csv"
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleAddCredits = () => {
    setError(null)
    const parsed = Number(amount)
    startTransition(async () => {
      try {
        await addCredits(userId, parsed, reason)
        setOpen(false)
        setUserId("")
        setAmount("")
        setReason("")
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao processar")
      }
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <Button className="bg-accent hover:bg-accent/90 text-accent-foreground" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Ajustar Créditos
        </Button>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Depósitos Concluídos</p>
                <p className="text-3xl font-bold text-foreground mt-2">${totalDeposited.toFixed(2)}</p>
                <p className="text-xs text-green-600 dark:text-green-400 mt-2">Total registrado</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-white">
                <TrendingUp className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Ajustes Manuais</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {totalAdjustments >= 0 ? "+" : ""}
                  {totalAdjustments.toFixed(2)}
                </p>
                <p className="text-xs text-orange-600 dark:text-orange-400 mt-2">Créditos/débitos por admins</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white">
                <TrendingDown className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Saldo Total de Usuários</p>
                <p className="text-3xl font-bold text-foreground mt-2">${currentBalance.toFixed(2)}</p>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">Em {users.length} contas</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white">
                <Wallet className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtro e Histórico */}
      <Card className="border-border bg-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Histórico de Transações</CardTitle>
            <div className="flex items-center gap-2">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os tipos</SelectItem>
                  <SelectItem value="deposit">Depósitos</SelectItem>
                  <SelectItem value="adjustment">Ajustes manuais</SelectItem>
                </SelectContent>
              </Select>
              <Button type="button" variant="outline" onClick={exportCsv}>
                <Download className="h-4 w-4 mr-2" /> Exportar CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-muted-foreground">Nenhuma transação encontrada</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground border-b border-border">
                <tr>
                  <th className="py-3 px-6 font-medium">Usuário</th>
                  <th className="py-3 px-6 font-medium">Tipo</th>
                  <th className="py-3 px-6 font-medium">Descrição</th>
                  <th className="py-3 px-6 font-medium">Valor</th>
                  <th className="py-3 px-6 font-medium">Data</th>
                  <th className="py-3 px-6 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((e) => (
                  <tr key={`${e.type}-${e.id}`} className="hover:bg-muted/50 transition-colors">
                    <td className="py-3 px-6 font-medium text-foreground">{e.userLabel}</td>
                    <td className="py-3 px-6">
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          e.type === "deposit"
                            ? "bg-green-500/20 text-green-700 dark:text-green-400"
                            : "bg-purple-500/20 text-purple-700 dark:text-purple-400"
                        }`}
                      >
                        {e.type === "deposit" ? "Depósito" : "Ajuste"}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-muted-foreground">{e.detail}</td>
                    <td
                      className={`py-3 px-6 font-semibold ${
                        e.amount >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {e.amount >= 0 ? "+" : ""}
                      {e.amount.toFixed(2)}
                    </td>
                    <td className="py-3 px-6 text-muted-foreground text-xs">{new Date(e.createdAt).toLocaleString("pt-BR")}</td>
                    <td className="py-3 px-6">
                      <span className="bg-muted text-foreground px-2 py-1 rounded text-xs font-semibold capitalize">
                        {e.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Modal de Ajuste */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajustar Créditos de Usuário</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              <Label>Usuário</Label>
              <Select value={userId} onValueChange={setUserId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um usuário" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.label} (${u.balance.toFixed(2)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Valor (use negativo para descontar)</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="Ex: 25 ou -10"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Motivo</Label>
              <Input
                placeholder="Ex: Compensação de suporte"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
            {error && (
              <p className="text-sm" style={{ color: "var(--danger)" }}>
                {error}
              </p>
            )}
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => setOpen(false)} disabled={pending}>
                Cancelar
              </Button>
              <Button
                className="bg-accent hover:bg-accent/90"
                onClick={handleAddCredits}
                disabled={pending || !userId || !amount}
              >
                {pending ? "Aplicando..." : "Aplicar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
