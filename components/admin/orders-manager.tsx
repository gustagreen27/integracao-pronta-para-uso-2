"use client"

import { useState, useTransition } from "react"
import { Download, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { deleteOrder, updateOrderStatus } from "@/app/admin/orders/actions"

type Order = {
  id: string
  user_email: string | null
  generator_name: string | null
  amount: number
  status: string
  result_url: string | null
  created_at: string
}

const STATUSES = ["pending", "processing", "completed", "failed", "refunded"]

export function OrdersManager({ orders }: { orders: Order[] }) {
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("")
  const [pending, startTransition] = useTransition()

  const filtered = orders.filter((o) => {
    if (filter && o.status !== filter) return false
    if (!search) return true
    const q = search.toLowerCase()
    return (
      (o.user_email ?? "").toLowerCase().includes(q) ||
      (o.generator_name ?? "").toLowerCase().includes(q) ||
      o.id.toLowerCase().includes(q)
    )
  })

  const exportCsv = () => {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`
    const rows = [
      ["id", "data", "usuário", "gerador", "valor", "status", "resultado"],
      ...filtered.map((o) => [o.id, o.created_at, o.user_email, o.generator_name, o.amount, o.status, o.result_url]),
    ]
    const csv = rows.map((row) => row.map(escape).join(",")).join("\n")
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "pedidos.csv"
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleStatusChange = (id: string, status: string) => {
    startTransition(async () => {
      try {
        await updateOrderStatus(id, status)
      } catch (err) {
        alert(err instanceof Error ? err.message : "Erro")
      }
    })
  }

  const handleDelete = (id: string) => {
    if (!confirm("Excluir este pedido?")) return
    startTransition(async () => {
      try {
        await deleteOrder(id)
      } catch (err) {
        alert(err instanceof Error ? err.message : "Erro")
      }
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 flex-wrap">
        <Input
          placeholder="Buscar por e-mail, gerador, ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Button type="button" variant="outline" onClick={exportCsv}>
          <Download className="mr-2 h-4 w-4" /> Exportar CSV
        </Button>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border rounded-md h-10 px-3 text-sm"
        >
          <option value="">Todos os status</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <p className="p-6 text-muted-foreground text-sm">Nenhum pedido.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-muted-foreground border-b">
                  <tr>
                    <th className="py-2 px-4">Data</th>
                    <th className="py-2 px-4">Usuário</th>
                    <th className="py-2 px-4">Gerador</th>
                    <th className="py-2 px-4">Valor</th>
                    <th className="py-2 px-4">Status</th>
                    <th className="py-2 px-4 w-12"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((o) => (
                    <tr key={o.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-2 px-4 text-xs">{new Date(o.created_at).toLocaleString()}</td>
                      <td className="py-2 px-4">{o.user_email ?? "—"}</td>
                      <td className="py-2 px-4">{o.generator_name ?? "—"}</td>
                      <td className="py-2 px-4">${Number(o.amount).toFixed(2)}</td>
                      <td className="py-2 px-4">
                        <select
                          value={o.status}
                          onChange={(e) => handleStatusChange(o.id, e.target.value)}
                          disabled={pending}
                          className="border rounded-md h-8 px-2 text-xs"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2 px-4">
                        <Button
                          size="icon"
                          variant="ghost"
                          disabled={pending}
                          onClick={() => handleDelete(o.id)}
                          title="Excluir"
                        >
                          <Trash2 className="h-4 w-4" style={{ color: "var(--danger)" }} />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
