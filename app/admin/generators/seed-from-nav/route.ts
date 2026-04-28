import { NextResponse } from "next/server"
import { promises as fs } from "node:fs"
import path from "node:path"
import { createClient } from "@/lib/supabase/server"

// =====================================================
// Parser do nav.html
// Extrai a árvore <li> aninhada com h3/icon/href
// =====================================================

interface Node {
  name?: string
  icon?: string | null
  href?: string | null
  children: Node[]
  parent?: Node
}

function parseNavHtml(html: string): Node {
  const root: Node = { children: [] }
  const stack: Node[] = [root]
  // marca, por li no stack, se já entrou em ul filho
  const enteredUl: boolean[] = [false]

  let i = 0
  const len = html.length

  // Captura h3
  let capturingH3 = false
  let h3Buf = ""
  let currentLi: Node | null = null

  function topLi(): Node | null {
    return stack.length > 1 ? stack[stack.length - 1] : null
  }
  function canCollect(): boolean {
    if (enteredUl.length === 0) return false
    return !enteredUl[enteredUl.length - 1]
  }

  while (i < len) {
    if (html[i] !== "<") {
      if (capturingH3) h3Buf += html[i]
      i++
      continue
    }
    // achar fim da tag
    const end = html.indexOf(">", i)
    if (end === -1) break
    const tagContent = html.slice(i + 1, end)
    const isClose = tagContent.startsWith("/")
    const tagName = (isClose ? tagContent.slice(1) : tagContent)
      .split(/[\s>]/)[0]
      .toLowerCase()

    if (tagName === "li") {
      if (isClose) {
        if (stack.length > 1) {
          stack.pop()
          enteredUl.pop()
        }
        currentLi = topLi()
      } else {
        const parent = stack[stack.length - 1]
        const node: Node = { children: [], parent }
        parent.children.push(node)
        stack.push(node)
        enteredUl.push(false)
        currentLi = node
      }
    } else if (tagName === "ul") {
      if (!isClose && enteredUl.length > 0) {
        enteredUl[enteredUl.length - 1] = true
      }
    } else if (tagName === "div") {
      if (!isClose && canCollect() && currentLi && !currentLi.icon) {
        const styleMatch = tagContent.match(
          /style=["']([^"']*background-image:[^"']*)/i,
        )
        if (styleMatch) {
          const urlMatch = styleMatch[1].match(
            /background-image:\s*url\(['"]?([^)'"]+)['"]?\)/,
          )
          if (urlMatch) currentLi.icon = urlMatch[1]
        }
      }
    } else if (tagName === "a") {
      if (!isClose && canCollect() && currentLi && !currentLi.href) {
        const hrefMatch = tagContent.match(/href=["']([^"']+)["']/)
        if (hrefMatch) currentLi.href = hrefMatch[1]
      }
    } else if (tagName === "h3") {
      if (!isClose) {
        if (canCollect()) {
          capturingH3 = true
          h3Buf = ""
        }
      } else {
        if (capturingH3 && currentLi && !currentLi.name) {
          const text = h3Buf.trim()
          if (text) currentLi.name = text
        }
        capturingH3 = false
        h3Buf = ""
      }
    }

    i = end + 1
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

  // Aceita HTML colado no body { html: "..." }; se vazio, lê de scripts/nav.html
  let html: string | null = null
  
  // Ler o body da request
  try {
    const text = await req.text()
    console.log("[v0] seed-from-nav: body recebido, tamanho:", text.length)
    
    if (text && text.trim().length > 0) {
      const body = JSON.parse(text)
      if (body && typeof body.html === "string" && body.html.trim().length > 0) {
        html = body.html
        console.log("[v0] seed-from-nav: usando HTML do body, tamanho:", html.length)
      }
    }
  } catch (parseErr) {
    console.log("[v0] seed-from-nav: erro ao parsear body:", parseErr)
    // ignora — tenta arquivo
  }

  if (!html) {
    const navPath = path.join(process.cwd(), "scripts", "nav.html")
    try {
      html = await fs.readFile(navPath, "utf-8")
      console.log("[v0] seed-from-nav: usando arquivo nav.html, tamanho:", html.length)
    } catch (err) {
      return NextResponse.json(
        {
          error:
            "Nenhum HTML fornecido. Cole o HTML no campo de texto ou coloque o arquivo em scripts/nav.html.",
        },
        { status: 400 },
      )
    }
  }

  const tree = parseNavHtml(html)
  const rows = flattenTree(tree)

  console.log("[v0] seed-from-nav: parseado", rows.length, "itens")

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
