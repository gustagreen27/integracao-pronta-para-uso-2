"use client"

import { useState, useTransition } from "react"
import { DollarSign, Pencil, Trash2 } from "lucide-react"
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
    <div className="flex flex-col gap-4">
      <Input
        placeholder="Buscar por e-mail ou nome..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-sm"
      />

      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <p className="p-6 text-muted-foreground text-sm">Nenhum usuário.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-muted-foreground border-b">
                  <tr>
                    <th className="py-2 px-4">E-mail</th>
                    <th className="py-2 px-4">Nome</th>
                    <th className="py-2 px-4">Saldo</th>
                    <th className="py-2 px-4">Admin</th>
                    <th className="py-2 px-4">Bloqueado</th>
                    <th className="py-2 px-4">Cadastro</th>
                    <th className="py-2 px-4 w-32"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-2 px-4">{u.email ?? "—"}</td>
                      <td className="py-2 px-4">{u.full_name ?? "—"}</td>
                      <td className="py-2 px-4">${Number(u.balance).toFixed(2)}</td>
                      <td className="py-2 px-4">{u.is_admin ? "Sim" : "Não"}</td>
                      <td className="py-2 px-4">{u.is_blocked ? "Sim" : "Não"}</td>
                      <td className="py-2 px-4 text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                      <td className="py-2 px-4">
                        <div className="flex justify-end gap-1">
                          <Button size="icon" variant="ghost" onClick={() => setAdjusting(u)} title="Ajustar saldo">
                            <DollarSign className="h-4 w-4" />
                          </Button>
                          <Button size="icon" variant="ghost" onClick={() => setEditing(u)} title="Editar">
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            disabled={pending}
                            onClick={() => handleDelete(u.id, u.email)}
                            title="Excluir"
                          >
                            <Trash2 className="h-4 w-4" style={{ color: "var(--danger)" }} />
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
        <Input id="balance" name="balance" type="number" step="0.01" defaultValue={user.balance} />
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
