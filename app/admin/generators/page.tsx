import { createClient } from "@/lib/supabase/server"
import { GeneratorsManager } from "@/components/admin/generators-manager"

export const dynamic = "force-dynamic"

export default async function AdminGeneratorsPage() {
  const supabase = await createClient()
  const { data: items, error } = await supabase
    .from("menu_items")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true })

  if (error) {
    console.log("[v0] AdminGeneratorsPage query error:", error.message)
  }
  console.log("[v0] AdminGeneratorsPage loaded items:", items?.length ?? 0)

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold">Geradores e categorias</h1>
        <p className="text-muted-foreground">
          Gerencie a árvore do menu &quot;All generators&quot;: países, documentos, tools, etc.
        </p>
        {error ? (
          <p className="text-sm text-red-600 mt-2">
            Erro ao carregar dados: {error.message}
          </p>
        ) : null}
      </header>

      <GeneratorsManager items={items ?? []} />
    </div>
  )
}
