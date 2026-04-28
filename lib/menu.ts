import "server-only"
import { createClient } from "@/lib/supabase/server"
import { menuData, type MenuItem as StaticMenuItem } from "@/lib/menu-data"
import { flattenMenuTree } from "@/lib/menu-flatten"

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

function buildTree(rows: Row[]): MenuTreeNode[] {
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
      return node
    })
  }

  return attach(null)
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

export async function getMenuTree(): Promise<MenuTreeNode[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("menu_items")
      .select("id,parent_id,name,icon,href,sort_order,is_active")
      .order("sort_order", { ascending: true })

    if (error) {
      console.log("[v0] getMenuTree error:", error.message)
      return menuData.map(mapStatic)
    }

    const rows = (data ?? []) as Row[]
    console.log("[v0] getMenuTree loaded rows:", rows.length)

    if (rows.length === 0) {
      // Banco vazio: retorna fallback estático.
      // Não fazemos auto-seed aqui porque a home é pública (sem permissão de escrita
      // via RLS) e isso só causaria erros silenciosos. O seed é feito pelo admin.
      console.log("[v0] getMenuTree using static fallback (db empty)")
      return menuData.map(mapStatic)
    }

    return buildTree(rows)
  } catch (e) {
    console.log("[v0] getMenuTree exception:", e instanceof Error ? e.message : e)
    return menuData.map(mapStatic)
  }
}

export { flattenMenuTree }
