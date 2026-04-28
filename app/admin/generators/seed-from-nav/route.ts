import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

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
      const styleMatch = attrs.match(/style=["']([^"']*)["']/i)
      if (styleMatch && stack.length > 1) {
        const style = styleMatch[1]
        // Captura URL dentro de url(...) - suporta:
        // url('https://...'), url("https://..."), url(https://...)
        // Com caracteres especiais (/, ?, =, &, _, -, etc)
        let urlMatch: RegExpExecArray | null = null
        
        // Primeiro tenta com aspas simples ou duplas
        urlMatch = style.match(/url\s*\(\s*['"]([^'"]+)['"]\s*\)/i)
        
        // Se não encontrou, tenta sem aspas mas até o próximo )
        if (!urlMatch) {
          urlMatch = style.match(/url\s*\(\s*([^)]+?)\s*\)/i)
        }
        
        if (urlMatch) {
          let url = urlMatch[1].trim()
          // Remover aspas se ainda estiverem presentes
          url = url.replace(/^['"]|['"]$/g, '')
          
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
  id: string
  parent_id: string | null
  name: string
  icon: string | null
  href: string | null
  sort_order: number
  is_leaf: boolean
}

function flattenTree(root: Node): FlatRow[] {
  const used = new Set<string>()
  const rows: FlatRow[] = []

  function makeId(node: Node, path: string[]): string {
    let id: string | null = null
    if (node.href) {
      const m = node.href.match(/\/en\/([a-zA-Z0-9_\-/]+)/)
      if (m) id = m[1].replace(/[^a-zA-Z0-9_]+/g, "_").replace(/_+$/g, "").toLowerCase()
    }
    if (!id) {
      id = path.map((p) => slugify(p)).join("__")
    }
    let final = id
    let n = 2
    while (used.has(final)) {
      final = `${id}_${n}`
      n++
    }
    used.add(final)
    return final
  }

  function walk(node: Node, parentId: string | null, path: string[]): void {
    let order = 0
    for (const child of node.children) {
      if (!child.name) {
        // skip e desce direto
        walk(child, parentId, path)
        continue
      }
      const newPath = [...path, child.name]
      const id = makeId(child, newPath)
      const namedChildren = child.children.filter((c) => c.name)
      const isLeaf = !!child.href && namedChildren.length === 0
      rows.push({
        id,
        parent_id: parentId,
        name: child.name,
        icon: child.icon ?? null,
        href: child.href ?? null,
        sort_order: order++,
        is_leaf: isLeaf,
      })
      walk(child, id, newPath)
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
  
  // Debug: verificar quantos itens têm ícone
  const itemsWithIcon = rows.filter(r => r.icon).length
  console.log("[v0] seed-from-nav debug:", {
    total: rows.length,
    withIcon: itemsWithIcon,
    firstFewRows: rows.slice(0, 3).map(r => ({ name: r.name, icon: r.icon ? r.icon.substring(0, 50) : null }))
  })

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
