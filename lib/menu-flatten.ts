import { menuData, type MenuItem } from "@/lib/menu-data"

export type FlatRow = {
  id: string
  parent_id: string | null
  name: string
  icon: string | null
  href: string | null
  sort_order: number
  is_leaf: boolean
}

/**
 * Achata a árvore de menu em linhas únicas.
 * Quando o mesmo "id base" aparece em múltiplos pais (ex: usa_passport
 * está em Countries/USA, Documents/Passports e For Facebook), gera um
 * id sintético único usando o caminho hierárquico para evitar colisões
 * de PRIMARY KEY na tabela menu_items.
 *
 * O href permanece o mesmo (ex: /en/usa_passport), então o link
 * continua apontando para o gerador correto.
 */
export function flattenMenuTree(nodes: MenuItem[] = menuData): FlatRow[] {
  const acc: FlatRow[] = []
  const seenIds = new Set<string>()

  function walk(items: MenuItem[], parentId: string | null, parentPath: string[]) {
    items.forEach((node, index) => {
      const hasChildren = Array.isArray(node.children) && node.children.length > 0

      // Garante id único por path
      let uniqueId = node.id
      if (seenIds.has(uniqueId)) {
        // Usa o pai para diferenciar (ex: passports__usa_passport)
        const prefix = parentId ?? "root"
        uniqueId = `${prefix}__${node.id}`
        // Se ainda colidir, adiciona sufixo numérico
        let suffix = 2
        while (seenIds.has(uniqueId)) {
          uniqueId = `${prefix}__${node.id}__${suffix++}`
        }
      }
      seenIds.add(uniqueId)

      acc.push({
        id: uniqueId,
        parent_id: parentId,
        name: node.name,
        icon: node.icon ?? null,
        href: node.href ?? null,
        sort_order: index,
        is_leaf: !hasChildren,
      })

      if (hasChildren) {
        walk(node.children!, uniqueId, [...parentPath, uniqueId])
      }
    })
  }

  walk(nodes, null, [])
  return acc
}
