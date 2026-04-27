"use client"

import { useState, useTransition } from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { createNews, deleteNews, updateNews } from "@/app/admin/news/actions"

type NewsItem = {
  id: string
  slug: string
  title: string
  description: string | null
  content: string | null
  image_url: string | null
  sort_order: number
  published: boolean
}

export function NewsManager({ items }: { items: NewsItem[] }) {
  const [editing, setEditing] = useState<NewsItem | null>(null)
  const [creating, setCreating] = useState(false)
  const [pending, startTransition] = useTransition()

  const handleDelete = (id: string, title: string) => {
    if (!confirm(`Excluir "${title}"?`)) return
    startTransition(async () => {
      try {
        await deleteNews(id)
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
          Nova notícia
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="p-6 text-muted-foreground text-sm">Nenhuma notícia.</p>
          ) : (
            <ul>
              {items.map((n) => (
                <li key={n.id} className="flex items-center gap-3 px-4 py-3 border-b last:border-0 hover:bg-gray-50">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium truncate">{n.title}</span>
                      {!n.published && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">rascunho</span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">/news/{n.slug}</div>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => setEditing(n)} title="Editar">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    disabled={pending}
                    onClick={() => handleDelete(n.id, n.title)}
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
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar notícia</DialogTitle>
          </DialogHeader>
          {editing && <NewsForm mode="edit" initial={editing} onClose={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Nova notícia</DialogTitle>
          </DialogHeader>
          <NewsForm
            mode="create"
            initial={{
              id: "",
              slug: "",
              title: "",
              description: "",
              content: "",
              image_url: "",
              sort_order: 0,
              published: true,
            }}
            onClose={() => setCreating(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

function NewsForm({
  mode,
  initial,
  onClose,
}: {
  mode: "create" | "edit"
  initial: NewsItem
  onClose: () => void
}) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (formData: FormData) => {
    setError(null)
    startTransition(async () => {
      try {
        if (mode === "create") {
          await createNews(formData)
        } else {
          await updateNews(initial.id, formData)
        }
        onClose()
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro")
      }
    })
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" name="slug" defaultValue={initial.slug} required />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="sort_order">Ordem</Label>
          <Input id="sort_order" name="sort_order" type="number" defaultValue={initial.sort_order} />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="title">Título</Label>
        <Input id="title" name="title" defaultValue={initial.title} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="description">Descrição curta</Label>
        <Textarea id="description" name="description" rows={2} defaultValue={initial.description ?? ""} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="content">Conteúdo</Label>
        <Textarea id="content" name="content" rows={6} defaultValue={initial.content ?? ""} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="image_url">Imagem (URL)</Label>
        <Input id="image_url" name="image_url" defaultValue={initial.image_url ?? ""} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" defaultChecked={initial.published} />
        Publicada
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
