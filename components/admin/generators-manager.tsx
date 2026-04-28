"use client"

import { useMemo, useState, useTransition } from "react"
import { ChevronRight, Download, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  clearMenuItems,
  createMenuItem,
  deleteMenuItem,
  seedMenuItems,
  updateMenuItem,
} from "@/app/admin/generators/actions"

type MenuItem = {
  id: string
  parent_id: string | null
  name: string
  icon: string | null
  href: string | null
  sort_order: number
  is_leaf: boolean
  is_active: boolean
}

export function GeneratorsManager({ items }: { items: MenuItem[] }) {
  const [search, setSearch] = useState("")
  const [editing, setEditing] = useState<MenuItem | null>(null)
  const [creating, setCreating] = useState<{ parentId: string | null } | null>(null)
  const [pending, startTransition] = useTransition()

  const tree = useMemo(() => buildTree(items), [items])
  const filteredTree = useMemo(() => {
    if (!search) return tree
    return filterTree(tree, search.toLowerCase())
  }, [tree, search])

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`Excluir "${name}" e todos os filhos?`)) return
    startTransition(async () => {
      try {
        await deleteMenuItem(id)
      } catch (err) {
        alert(err instanceof Error ? err.message : "Erro ao excluir")
      }
    })
  }

  const handleSeed = () => {
    if (
      !confirm(
        "Importar a árvore padrão de menu-data.ts? Itens com o mesmo ID serão atualizados.",
      )
    )
      return
    startTransition(async () => {
      try {
        const result = await seedMenuItems()
        alert(`Importação concluída: ${result.inserted} itens.`)
      } catch (err) {
        alert(err instanceof Error ? err.message : "Erro ao importar")
      }
    })
  }

  const handleSeedFromNav = () => {
    if (
      !confirm(
        "Importar TODOS os geradores do nav.html (catálogo completo do site real)? " +
          "Isto vai LIMPAR todos os itens atuais e reinserir a árvore completa.",
      )
    )
      return
    startTransition(async () => {
      try {
        const res = await fetch("/admin/generators/seed-from-nav", {
          method: "POST",
        })
        const data = await res.json()
        if (!res.ok) {
          throw new Error(data?.error || "Erro desconhecido")
        }
        const stats = data.stats
          ? Object.entries(data.stats)
              .map(([k, v]) => `  ${k}: ${v}`)
              .join("\n")
          : ""
        alert(
          `Importação completa: ${data.inserted} itens.\n\nPor categoria:\n${stats}`,
        )
        // Recarregar para refletir mudanças
        window.location.reload()
      } catch (err) {
        alert(err instanceof Error ? err.message : "Erro ao importar")
      }
    })
  }

  const handleClearAll = () => {
    if (
      !confirm(
        "Apagar TODOS os geradores e categorias? Esta ação não pode ser desfeita.",
      )
    )
      return
    startTransition(async () => {
      try {
        await clearMenuItems()
      } catch (err) {
        alert(err instanceof Error ? err.message : "Erro ao limpar")
      }
    })
  }

  const isEmpty = items.length === 0

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder="Buscar item..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Button
          type="button"
          onClick={() => setCreating({ parentId: null })}
          disabled={pending}
          className="button green"
          style={{ background: "var(--orange)", color: "var(--white)" }}
        >
          <Plus className="h-4 w-4 mr-1" />
          Nova categoria raiz
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleSeed}
          disabled={pending}
        >
          <Download className="h-4 w-4 mr-1" />
          Importar padrão
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleSeedFromNav}
          disabled={pending}
          style={{
            borderColor: "var(--orange)",
            color: "var(--orange)",
          }}
        >
          <Download className="h-4 w-4 mr-1" />
          Importar do site real (nav.html)
        </Button>
        {!isEmpty && (
          <Button
            type="button"
            variant="ghost"
            onClick={handleClearAll}
            disabled={pending}
            className="text-destructive hover:text-destructive"
          >
            <RefreshCw className="h-4 w-4 mr-1" />
            Apagar tudo
          </Button>
        )}
        <span className="text-xs text-muted-foreground ml-auto">
          {items.length} {items.length === 1 ? "item" : "itens"} no banco
        </span>
      </div>

      <Card>
        <CardContent className="p-0">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center gap-3 p-10 text-center">
              <p className="text-sm text-muted-foreground max-w-md">
                Nenhum gerador cadastrado ainda. Use o botão abaixo para importar o
                catálogo COMPLETO do site real (Countries, Documents, For Facebook,
                Tools, Discounts) extraído do nav.html.
              </p>
              <Button
                type="button"
                onClick={handleSeedFromNav}
                disabled={pending}
                style={{ background: "var(--orange)", color: "var(--white)" }}
              >
                <Download className="h-4 w-4 mr-1" />
                {pending
                  ? "Importando..."
                  : "Importar do site real (nav.html)"}
              </Button>
              <p className="text-xs text-muted-foreground">
                ou{" "}
                <button
                  type="button"
                  onClick={handleSeed}
                  className="underline"
                  disabled={pending}
                >
                  importar a árvore reduzida (menu-data.ts)
                </button>
              </p>
            </div>
          ) : filteredTree.length === 0 ? (
            <p className="p-6 text-muted-foreground text-sm">Nenhum item encontrado para a busca.</p>
          ) : (
            <ul>
              {filteredTree.map((node) => (
                <TreeNode
                  key={node.id}
                  node={node}
                  depth={0}
                  onEdit={setEditing}
                  onAddChild={(parentId) => setCreating({ parentId })}
                  onDelete={handleDelete}
                  pending={pending}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar item</DialogTitle>
          </DialogHeader>
          {editing && (
            <ItemForm
              mode="edit"
              initial={editing}
              items={items}
              onClose={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!creating} onOpenChange={(o) => !o && setCreating(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Novo item</DialogTitle>
          </DialogHeader>
          {creating && (
            <ItemForm
              mode="create"
              initial={{
                id: "",
                parent_id: creating.parentId,
                name: "",
                icon: "",
                href: "",
                sort_order: 0,
                is_leaf: creating.parentId !== null,
                is_active: true,
              }}
              items={items}
              onClose={() => setCreating(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

type TreeItem = MenuItem & { children: TreeItem[] }

function buildTree(items: MenuItem[]): TreeItem[] {
  const map = new Map<string, TreeItem>()
  items.forEach((it) => map.set(it.id, { ...it, children: [] }))
  const roots: TreeItem[] = []
  map.forEach((node) => {
    if (node.parent_id && map.has(node.parent_id)) {
      map.get(node.parent_id)!.children.push(node)
    } else {
      roots.push(node)
    }
  })
  const sortRec = (arr: TreeItem[]) => {
    arr.sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name))
    arr.forEach((c) => sortRec(c.children))
  }
  sortRec(roots)
  return roots
}

function filterTree(nodes: TreeItem[], q: string): TreeItem[] {
  return nodes
    .map((n) => {
      const children = filterTree(n.children, q)
      const matches = n.name.toLowerCase().includes(q) || n.id.toLowerCase().includes(q)
      if (matches || children.length > 0) {
        return { ...n, children }
      }
      return null
    })
    .filter(Boolean) as TreeItem[]
}

function TreeNode({
  node,
  depth,
  onEdit,
  onAddChild,
  onDelete,
  pending,
}: {
  node: TreeItem
  depth: number
  onEdit: (n: MenuItem) => void
  onAddChild: (parentId: string) => void
  onDelete: (id: string, name: string) => void
  pending: boolean
}) {
  const [open, setOpen] = useState(depth < 1)
  const hasChildren = node.children.length > 0

  return (
    <li>
      <div
        className="flex items-center gap-2 py-2 pr-3 border-b hover:bg-gray-50"
        style={{ paddingLeft: 12 + depth * 20 }}
      >
        <button
          type="button"
          onClick={() => hasChildren && setOpen(!open)}
          className="h-5 w-5 flex items-center justify-center text-muted-foreground"
          aria-label={open ? "Recolher" : "Expandir"}
        >
          {hasChildren ? (
            <ChevronRight className={`h-4 w-4 transition-transform ${open ? "rotate-90" : ""}`} />
          ) : (
            <span className="block h-1 w-1 rounded-full bg-gray-300" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium truncate">{node.name}</span>
            {!node.is_active && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">inativo</span>
            )}
            {node.is_leaf && (
              <span
                className="text-xs px-2 py-0.5 rounded-full"
                style={{ background: "var(--orange-light)", color: "var(--orange)" }}
              >
                gerador
              </span>
            )}
          </div>
          <div className="text-xs text-muted-foreground truncate">
            {node.id}
            {node.href ? ` · ${node.href}` : ""}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <Button
            size="icon"
            variant="ghost"
            type="button"
            onClick={() => onAddChild(node.id)}
            title="Adicionar filho"
          >
            <Plus className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" type="button" onClick={() => onEdit(node)} title="Editar">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            type="button"
            disabled={pending}
            onClick={() => onDelete(node.id, node.name)}
            title="Excluir"
          >
            <Trash2 className="h-4 w-4" style={{ color: "var(--danger)" }} />
          </Button>
        </div>
      </div>

      {open && hasChildren && (
        <ul>
          {node.children.map((c) => (
            <TreeNode
              key={c.id}
              node={c}
              depth={depth + 1}
              onEdit={onEdit}
              onAddChild={onAddChild}
              onDelete={onDelete}
              pending={pending}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

function ItemForm({
  mode,
  initial,
  items,
  onClose,
}: {
  mode: "create" | "edit"
  initial: Omit<MenuItem, "id"> & { id: string }
  items: MenuItem[]
  onClose: () => void
}) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (formData: FormData) => {
    setError(null)
    startTransition(async () => {
      try {
        if (mode === "create") {
          await createMenuItem(formData)
        } else {
          await updateMenuItem(formData)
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
        <Label htmlFor="id">ID (slug único)</Label>
        <Input
          id="id"
          name="id"
          defaultValue={initial.id}
          required
          readOnly={mode === "edit"}
          placeholder="ex: countries_usa_dl"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Nome</Label>
        <Input id="name" name="name" defaultValue={initial.name} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="parent_id">Categoria pai</Label>
        <select
          id="parent_id"
          name="parent_id"
          defaultValue={initial.parent_id ?? ""}
          className="border rounded-md h-10 px-3 text-sm"
        >
          <option value="">— Raiz —</option>
          {items
            .filter((it) => it.id !== initial.id)
            .map((it) => (
              <option key={it.id} value={it.id}>
                {it.name} ({it.id})
              </option>
            ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="icon">Ícone (URL)</Label>
          <Input id="icon" name="icon" defaultValue={initial.icon ?? ""} placeholder="https://..." />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="sort_order">Ordem</Label>
          <Input id="sort_order" name="sort_order" type="number" defaultValue={initial.sort_order} />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="href">Link (apenas para geradores leaf)</Label>
        <Input id="href" name="href" defaultValue={initial.href ?? ""} placeholder="/en/dl_california" />
      </div>
      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_leaf" defaultChecked={initial.is_leaf} />
          É gerador final (leaf)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_active" defaultChecked={initial.is_active} />
          Ativo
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
          {pending ? "Salvando..." : mode === "create" ? "Criar" : "Salvar"}
        </Button>
      </div>
    </form>
  )
}
