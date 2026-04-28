import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { randomUUID } from "crypto"

// =====================================================
// Parser do nav.html - versão simplificada via regex
// Extrai a árvore <li> aninhada com h3/h4/icon/href
// =====================================================

interface Node {
  name?: string
  icon?: string | null
  href?: string | null
  children: Node[]
}

function parseNavHtml(html: string): Node {
  const root: Node = { children: [] }
  
  // Stack para rastrear hierarquia de <li>
  const stack: Node[] = [root]
  
  // Regex para encontrar tags relevantes
  const tagRegex = /<(\/?)([a-z0-9]+)([^>]*)>/gi
  let match: RegExpExecArray | null
  
  // Buffer para capturar texto entre tags de título
  let capturingTitle = false
  let titleBuf = ""
  let lastIndex = 0
  
  while ((match = tagRegex.exec(html)) !== null) {
    const isClose = match[1] === "/"
    const tagName = match[2].toLowerCase()
    const attrs = match[3]
    
    // Capturar texto antes desta tag se estamos capturando título
    if (capturingTitle) {
      titleBuf += html.slice(lastIndex, match.index)
    }
    lastIndex = tagRegex.lastIndex
    
    if (tagName === "li") {
      if (isClose) {
        // Fechar <li> - subir um nível
        if (stack.length > 1) {
          stack.pop()
        }
      } else {
        // Abrir <li> - criar novo nó como filho do topo da stack
        const parent = stack[stack.length - 1]
        const node: Node = { children: [] }
        parent.children.push(node)
        stack.push(node)
      }
    } else if (tagName === "h3" || tagName === "h4") {
      if (isClose) {
        // Fechar título - salvar texto no nó atual
        if (capturingTitle && stack.length > 1) {
          const currentNode = stack[stack.length - 1]
          const text = titleBuf.replace(/<[^>]+>/g, "").trim()
          if (text && !currentNode.name) {
            currentNode.name = text
          }
        }
        capturingTitle = false
        titleBuf = ""
      } else {
        // Abrir título - começar a capturar
        capturingTitle = true
        titleBuf = ""
      }
    } else if (tagName === "div" && !isClose) {
      // Extrair ícone de background-image no style
      // O style pode ser style="..." ou style='...'
      // Importante: style="background-image:url('...')" contém aspas simples
      // dentro de aspas duplas, então NÃO podemos usar [^"'] como delimitador
      let styleValue: string | null = null
      const styleDQ = attrs.match(/style="([^"]*)"/i)  // aspas duplas
      const styleSQ = attrs.match(/style='([^']*)'/i)  // aspas simples
      if (styleDQ) styleValue = styleDQ[1]
      else if (styleSQ) styleValue = styleSQ[1]
      
      if (styleValue && stack.length > 1) {
        // Extrair URL de background-image:url(...)
        // Suporta: url('...'), url("..."), url(...)
        const urlMatch = styleValue.match(/url\s*\(\s*['"]?([^)'"]+?)['"]?\s*\)/)
        
        if (urlMatch) {
          const url = urlMatch[1].trim()
          if (url && (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("//"))) {
            const currentNode = stack[stack.length - 1]
            if (!currentNode.icon) {
              currentNode.icon = url
            }
          }
        }
      }
    } else if (tagName === "a" && !isClose) {
      // Extrair href
      const hrefMatch = attrs.match(/href=["']([^"']+)["']/)
      if (hrefMatch && stack.length > 1) {
        const currentNode = stack[stack.length - 1]
        if (!currentNode.href) {
          currentNode.href = hrefMatch[1]
        }
      }
    }
  }
  
  return root
}

function slugify(s: string, maxLen = 60): string {
  return s
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase()
    .slice(0, maxLen)
}

interface FlatRow {
  id: string // UUID
  slug: string // slug gerado do nome/href
  parent_id: string | null // UUID
  name: string
  icon: string | null
  href: string | null
  sort_order: number
  is_leaf: boolean
}

// Mapeamento de slug para UUID gerado
const slugToUuid = new Map<string, string>()

function flattenTree(root: Node): FlatRow[] {
  const usedSlugs = new Set<string>()
  const rows: FlatRow[] = []
  
  // Limpar mapeamento de slugs para UUIDs
  slugToUuid.clear()

  function makeSlug(node: Node, path: string[]): string {
    let slug: string | null = null
    if (node.href) {
      const m = node.href.match(/\/en\/([a-zA-Z0-9_\-/]+)/)
      if (m) slug = m[1].replace(/[^a-zA-Z0-9_]+/g, "_").replace(/_+$/g, "").toLowerCase()
    }
    if (!slug) {
      slug = path.map((p) => slugify(p)).join("__")
    }
    let final = slug
    let n = 2
    while (usedSlugs.has(final)) {
      final = `${slug}_${n}`
      n++
    }
    usedSlugs.add(final)
    return final
  }

  function walk(node: Node, parentSlug: string | null, path: string[]): void {
    let order = 0
    for (const child of node.children) {
      if (!child.name) {
        // skip e desce direto
        walk(child, parentSlug, path)
        continue
      }
      const newPath = [...path, child.name]
      const slug = makeSlug(child, newPath)
      const uuid = randomUUID()
      
      // Mapear slug para UUID para referência de filhos
      slugToUuid.set(slug, uuid)
      
      // Obter UUID do pai a partir do slug do pai
      const parentUuid = parentSlug ? slugToUuid.get(parentSlug) ?? null : null
      
      const namedChildren = child.children.filter((c) => c.name)
      const isLeaf = !!child.href && namedChildren.length === 0
      
      rows.push({
        id: uuid,
        slug,
        parent_id: parentUuid,
        name: child.name,
        icon: child.icon ?? null,
        href: child.href ?? null,
        sort_order: order++,
        is_leaf: isLeaf,
      })
      walk(child, slug, newPath)
    }
  }

  walk(root, null, [])
  return rows
}

export async function POST(req: Request) {
  const supabase = await createClient()

  // Verificação de admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
  }
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single()
  if (!profile?.is_admin) {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
  }

  // Aceita HTML colado no body { html: "..." }; requerido
  let html: string | null = null
  
  // Ler o body da request
  try {
    const text = await req.text()
    
    if (text && text.trim().length > 0) {
      const body = JSON.parse(text)
      if (body && typeof body.html === "string" && body.html.trim().length > 0) {
        html = body.html
      }
    }
  } catch (parseErr) {
    // ignora erro de parse
  }

  if (!html) {
    return NextResponse.json(
      {
        error: "Nenhum HTML fornecido no body. Envie { html: \"...\" } com o conteúdo do arquivo.",
      },
      { status: 400 },
    )
  }

  const tree = parseNavHtml(html)
  const rows = flattenTree(tree)

  // Limpar e reinserir (cascade remove filhos automaticamente)
  const { error: deleteErr } = await supabase
    .from("menu_items")
    .delete()
    .is("parent_id", null)
  if (deleteErr) {
    return NextResponse.json(
      { error: `Erro ao limpar: ${deleteErr.message}` },
      { status: 500 },
    )
  }

  // Inserir em chunks. IMPORTANTE: inserir respeitando hierarquia (raízes primeiro)
  // Como já estão em ordem de DFS, os pais vêm antes dos filhos, então OK.
  const chunkSize = 200
  let inserted = 0
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize)
    const { error } = await supabase
      .from("menu_items")
      .insert(chunk)
    if (error) {
      return NextResponse.json(
        {
          error: `Erro ao inserir chunk ${i}: ${error.message}`,
          inserted,
          total: rows.length,
        },
        { status: 500 },
      )
    }
    inserted += chunk.length
  }

  // Estatísticas
  const stats: Record<string, number> = {}
  const idToRow = new Map(rows.map((r) => [r.id, r]))
  for (const r of rows) {
    let cur: FlatRow | undefined = r
    while (cur && cur.parent_id) {
      cur = idToRow.get(cur.parent_id)
    }
    if (cur) stats[cur.name] = (stats[cur.name] || 0) + 1
  }

  return NextResponse.json({
    ok: true,
    inserted: rows.length,
    stats,
    sample: rows.slice(0, 5),
  })
}
