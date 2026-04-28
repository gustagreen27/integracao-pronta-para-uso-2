import type { MenuItem } from "@/lib/menu-types"
import { randomUUID } from "crypto"

export type FlatRow = {
  id: string // UUID
  parent_id: string | null // UUID
  name: string
  icon: string | null
  href: string | null
  sort_order: number
  is_leaf: boolean
  slug: string | null // slug para referência
}

/**
 * Achata a árvore de menu em linhas únicas.
 * Gera UUIDs para cada item e mantém slugs para referência.
 * O href permanece o mesmo (ex: /en/usa_passport), então o link
 * continua apontando para o gerador correto.
 */
export function flattenMenuTree(nodes: MenuItem[]): FlatRow[] {
  const acc: FlatRow[] = []
  // Mapeamento de slug original para UUID gerado
  const slugToUuid = new Map<string, string>()

  function walk(items: MenuItem[], parentSlug: string | null, parentPath: string[]) {
    items.forEach((node, index) => {
      const hasChildren = Array.isArray(node.children) && node.children.length > 0

      // Gerar UUID para este item
      const uuid = randomUUID()
      const slug = node.id || node.name.toLowerCase().replace(/[^a-z0-9]+/g, "_")
      
      // Mapear slug para UUID
      slugToUuid.set(slug, uuid)
      
      // Obter UUID do pai
      const parentUuid = parentSlug ? slugToUuid.get(parentSlug) ?? null : null

      acc.push({
        id: uuid,
        parent_id: parentUuid,
        name: node.name,
        icon: node.icon ?? null,
        href: node.href ?? null,
        sort_order: index,
        is_leaf: !hasChildren,
        slug: slug,
      })

      if (hasChildren) {
        walk(node.children!, slug, [...parentPath, slug])
      }
    })
  }

  walk(nodes, null, [])
  return acc
}
