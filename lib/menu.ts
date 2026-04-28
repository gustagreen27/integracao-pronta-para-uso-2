import "server-only"
import { createClient } from "@/lib/supabase/server"
import { menuData, type MenuItem as StaticMenuItem } from "@/lib/menu-data"

export interface MenuTreeNode {
  id: string
  name: string
  icon: string
  href?: string
  children?: MenuTreeNode[]
}

type Row = {
  id: string
  parent_id: string | null
  name: string
  icon: string | null
  href: string | null
  sort_order: number
  is_active: boolean
}

function flatten(
  nodes: StaticMenuItem[],
  parentId: string | null,
  acc: Array<Omit<Row, "is_active"> & { is_leaf: boolean }>,
) {
  nodes.forEach((node, index) => {
    const hasChildren = Array.isArray(node.children) && node.children.length > 0
    acc.push({
      id: node.id,
      parent_id: parentId,
      name: node.name,
      icon: node.icon ?? null,
      href: node.href ?? null,
      sort_order: index,
      is_leaf: !hasChildren,
    })
    if (hasChildren) flatten(node.children!, node.id, acc)
  })
  return acc
}

function buildTree(rows: Row[]): MenuTreeNode[] {
  const byId = new Map<string, MenuTreeNode>()
  const childrenByParent = new Map<string | null, Row[]>()

  for (const row of rows) {
    if (!row.is_active) continue
    const list = childrenByParent.get(row.parent_id) ?? []
    list.push(row)
    childrenByParent.set(row.parent_id, list)
  }

  for (const list of childrenByParent.values()) {
    list.sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name))
  }

  const attach = (parentId: string | null): MenuTreeNode[] => {
    const list = childrenByParent.get(parentId) ?? []
    return list.map((row) => {
      const node: MenuTreeNode = {
        id: row.id,
        name: row.name,
        icon: row.icon ?? "",
        href: row.href ?? undefined,
      }
      const children = attach(row.id)
      if (children.length > 0) node.children = children
      byId.set(row.id, node)
      return node
    })
  }

  return attach(null)
}

async function autoSeed(): Promise<void> {
  const supabase = await createClient()
  const acc: Array<Omit<Row, "is_active"> & { is_leaf: boolean }> = []
  flatten(menuData, null, acc)

  const chunkSize = 200
  for (let i = 0; i < acc.length; i += chunkSize) {
    const chunk = acc.slice(i, i + chunkSize)
    // Best-effort. Ignora erro silenciosamente para não quebrar a home.
    await supabase.from("menu_items").upsert(chunk, { onConflict: "id" })
  }
}

export async function getMenuTree(): Promise<MenuTreeNode[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("menu_items")
    .select("id,parent_id,name,icon,href,sort_order,is_active")
    .order("sort_order", { ascending: true })

  if (error) {
    console.log("[v0] getMenuTree error:", error.message)
    // fallback: árvore estática
    return menuData.map((m) => mapStatic(m))
  }

  const rows = (data ?? []) as Row[]

  if (rows.length === 0) {
    // Banco vazio na primeira vez: dispara seed em background.
    autoSeed().catch((e) => console.log("[v0] autoSeed error:", e))
    return menuData.map((m) => mapStatic(m))
  }

  return buildTree(rows)
}

function mapStatic(item: StaticMenuItem): MenuTreeNode {
  return {
    id: item.id,
    name: item.name,
    icon: item.icon,
    href: item.href,
    children: item.children?.map(mapStatic),
  }
}
