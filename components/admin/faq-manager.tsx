"use client"

import { useState, useTransition } from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { createFaq, deleteFaq, updateFaq } from "@/app/admin/faq/actions"

type FaqItem = {
  id: string
  label: string
  answer: string | null
  href: string | null
  sort_order: number
  is_active: boolean
}

export function FaqManager({ items }: { items: FaqItem[] }) {
  const [editing, setEditing] = useState<FaqItem | null>(null)
  const [creating, setCreating] = useState(false)
  const [pending, startTransition] = useTransition()

  const handleDelete = (id: string, label: string) => {
    if (!confirm(`Excluir "${label}"?`)) return
    startTransition(async () => {
      try {
        await deleteFaq(id)
      } catch (err) {
        alert(err instanceof Error ? err.message : "Erro")
      }
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={() => setCreating(true)} style={{ background: "var(--orange)", color: "var(--white)" }}>
          <Plus className="h-4 w-4 mr-1" />
          Novo item FAQ
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="p-6 text-muted-foreground text-sm">Nenhum item.</p>
          ) : (
            <ul>
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-4 py-3 border-b last:border-0 hover:bg-gray-50">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium truncate">{item.label}</span>
                      {!item.is_active && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">inativo</span>
                      )}
                    </div>
                    {item.href && <div className="text-xs text-muted-foreground truncate">{item.href}</div>}
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => setEditing(item)} title="Editar">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    disabled={pending}
                    onClick={() => handleDelete(item.id, item.label)}
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" style={{ color: "var(--danger)" }} />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar item</DialogTitle>
          </DialogHeader>
          {editing && <FaqForm mode="edit" initial={editing} onClose={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo item</DialogTitle>
          </DialogHeader>
          <FaqForm
            mode="create"
            initial={{ id: "", label: "", answer: "", href: "", sort_order: 0, is_active: true }}
            onClose={() => setCreating(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

function FaqForm({
  mode,
  initial,
  onClose,
}: {
  mode: "create" | "edit"
  initial: FaqItem
  onClose: () => void
}) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (formData: FormData) => {
    setError(null)
    startTransition(async () => {
      try {
        if (mode === "create") {
          await createFaq(formData)
        } else {
          await updateFaq(initial.id, formData)
        }
        onClose()
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro")
      }
    })
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="label">Pergunta</Label>
        <Input id="label" name="label" defaultValue={initial.label} required placeholder="Ex: How do I create a document?" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="answer">Resposta</Label>
        <Textarea id="answer" name="answer" rows={4} defaultValue={initial.answer ?? ""} placeholder="Digite a resposta para esta pergunta..." />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="href">Link (opcional)</Label>
          <Input id="href" name="href" defaultValue={initial.href ?? ""} placeholder="/faq/topic" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="sort_order">Ordem</Label>
          <Input id="sort_order" name="sort_order" type="number" defaultValue={initial.sort_order} />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_active" defaultChecked={initial.is_active} />
        Ativo
      </label>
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
          {pending ? "Salvando..." : mode === "create" ? "Criar" : "Salvar"}
        </Button>
      </div>
    </form>
  )
}
