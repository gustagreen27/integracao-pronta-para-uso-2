"use client"

import { useState, useTransition } from "react"
import { Download, DollarSign, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { adjustBalance, deleteUser, updateUser } from "@/app/admin/users/actions"

type Profile = {
  id: string
  email: string | null
  full_name: string | null
  is_admin: boolean
  is_blocked: boolean
  balance: number
  created_at: string
}

export function UsersManager({ users }: { users: Profile[] }) {
  const [search, setSearch] = useState("")
  const [editing, setEditing] = useState<Profile | null>(null)
  const [adjusting, setAdjusting] = useState<Profile | null>(null)
  const [pending, startTransition] = useTransition()

  const filtered = users.filter((u) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      (u.email ?? "").toLowerCase().includes(q) ||
      (u.full_name ?? "").toLowerCase().includes(q)
    )
  })

  const exportCsv = () => {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`
    const rows = [
      ["id", "nome", "email", "saldo", "status", "admin", "cadastro"],
      ...filtered.map((u) => [u.id, u.full_name, u.email, u.balance, u.is_blocked ? "bloqueado" : "ativo", u.is_admin, u.created_at]),
    ]
    const csv = rows.map((row) => row.map(escape).join(",")).join("\n")
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "usuarios.csv"
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleDelete = (id: string, email: string | null) => {
    if (!confirm(`Excluir usuário ${email ?? id}? Isso é irreversível.`)) return
    startTransition(async () => {
      try {
        await deleteUser(id)
      } catch (err) {
        alert(err instanceof Error ? err.message : "Erro")
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <Card className="border-border bg-card">
        <CardContent className="p-6">
          <div className="flex flex-wrap items-center gap-3">
            <Input
              placeholder="Buscar por email ou nome..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-md"
            />
            <Button type="button" variant="outline" onClick={exportCsv}>
              <Download className="mr-2 h-4 w-4" /> Exportar CSV
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">{filtered.length} usuários encontrados</p>
        </CardContent>
      </Card>

      {/* Tabela */}
      <Card className="border-border bg-card">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-muted-foreground">Nenhum usuário encontrado</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-muted-foreground border-b border-border bg-muted/50">
                  <tr>
                    <th className="py-3 px-6 font-medium">Nome</th>
                    <th className="py-3 px-6 font-medium">Email</th>
                    <th className="py-3 px-6 font-medium">Créditos</th>
                    <th className="py-3 px-6 font-medium">Status</th>
                    <th className="py-3 px-6 font-medium">Admin</th>
                    <th className="py-3 px-6 font-medium">Cadastro</th>
                    <th className="py-3 px-6 font-medium text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((u) => (
                    <tr key={u.id} className="hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-6 font-medium text-foreground">{u.full_name ?? "—"}</td>
                      <td className="py-3 px-6 text-muted-foreground">{u.email ?? "—"}</td>
                      <td className="py-3 px-6">
                        <span className="bg-blue-500/20 text-blue-700 dark:text-blue-400 px-2 py-1 rounded text-xs font-semibold">
                          ${Number(u.balance).toFixed(2)}
                        </span>
                      </td>
                      <td className="py-3 px-6">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            !u.is_blocked
                              ? "bg-green-500/20 text-green-700 dark:text-green-400"
                              : "bg-red-500/20 text-red-700 dark:text-red-400"
                          }`}
                        >
                          {!u.is_blocked ? "Ativo" : "Bloqueado"}
                        </span>
                      </td>
                      <td className="py-3 px-6">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            u.is_admin
                              ? "bg-purple-500/20 text-purple-700 dark:text-purple-400"
                              : "bg-gray-500/20 text-gray-700 dark:text-gray-400"
                          }`}
                        >
                          {u.is_admin ? "Sim" : "Não"}
                        </span>
                      </td>
                      <td className="py-3 px-6 text-muted-foreground text-xs">{new Date(u.created_at).toLocaleDateString("pt-BR")}</td>
                      <td className="py-3 px-6">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setAdjusting(u)}
                            title="Adicionar créditos"
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <DollarSign className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditing(u)}
                            title="Editar usuário"
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={pending}
                            onClick={() => handleDelete(u.id, u.email)}
                            title="Excluir usuário"
                            className="text-red-600 hover:text-red-700 dark:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar usuário</DialogTitle>
          </DialogHeader>
          {editing && <UserForm user={editing} onClose={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>

      <Dialog open={!!adjusting} onOpenChange={(o) => !o && setAdjusting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajustar saldo</DialogTitle>
          </DialogHeader>
          {adjusting && <BalanceForm user={adjusting} onClose={() => setAdjusting(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function UserForm({ user, onClose }: { user: Profile; onClose: () => void }) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (formData: FormData) => {
    setError(null)
    startTransition(async () => {
      try {
        await updateUser(user.id, formData)
        onClose()
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro")
      }
    })
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>E-mail</Label>
        <Input value={user.email ?? ""} readOnly />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="full_name">Nome</Label>
        <Input id="full_name" name="full_name" defaultValue={user.full_name ?? ""} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="balance">Saldo</Label>
        <Input id="balance" type="number" step="0.01" defaultValue={user.balance} readOnly disabled />
        <p className="text-xs text-muted-foreground">Use "Créditos" para ajustar o saldo (registrado no histórico).</p>
      </div>
      <div className="flex gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_admin" defaultChecked={user.is_admin} />
          Admin
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_blocked" defaultChecked={user.is_blocked} />
          Bloqueado
        </label>
      </div>
      {error && (
        <p className="text-sm" style={{ color: "var(--danger)" }}>
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending} style={{ background: "var(--orange)", color: "var(--white)" }}>
          {pending ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  )
}

function BalanceForm({ user, onClose }: { user: Profile; onClose: () => void }) {
  const [amount, setAmount] = useState("0")
  const [reason, setReason] = useState("")
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const num = Number(amount)
    if (Number.isNaN(num) || num === 0) {
      setError("Valor inválido")
      return
    }
    startTransition(async () => {
      try {
        await adjustBalance(user.id, num, reason || "Manual adjustment")
        onClose()
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro")
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Saldo atual: <strong>${Number(user.balance).toFixed(2)}</strong>
      </p>
      <div className="flex flex-col gap-2">
        <Label htmlFor="amount">Valor (use negativo para descontar)</Label>
        <Input
          id="amount"
          type="number"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="reason">Motivo</Label>
        <Input id="reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Top-up, refund, etc." />
      </div>
      {error && (
        <p className="text-sm" style={{ color: "var(--danger)" }}>
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending} style={{ background: "var(--orange)", color: "var(--white)" }}>
          {pending ? "Aplicando..." : "Aplicar"}
        </Button>
      </div>
    </form>
  )
}
