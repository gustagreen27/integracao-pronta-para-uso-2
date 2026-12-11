import "server-only"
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

export async function getMenuTree(): Promise<MenuTreeNode[]> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.veriftools.info'
    const response = await fetch(`${apiUrl}/api/menu`, {
      cache: 'no-store',
    })

    if (!response.ok) return []

    const rows = (await response.json()) as Row[]

    if (!Array.isArray(rows) || rows.length === 0) {
      return []
    }

    return buildTree(rows)
  } catch {
    return []
  }
}

export { flattenMenuTree }