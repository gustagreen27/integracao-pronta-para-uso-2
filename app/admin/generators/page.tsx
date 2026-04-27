import { createClient } from "@/lib/supabase/server"
import { GeneratorsManager } from "@/components/admin/generators-manager"

export default async function AdminGeneratorsPage() {
  const supabase = await createClient()
  const { data: items } = await supabase
    .from("menu_items")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true })

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold">Geradores e categorias</h1>
        <p className="text-muted-foreground">
          Gerencie a árvore do menu &quot;All generators&quot;: países, documentos, tools, etc.
        </p>
      </header>

      <GeneratorsManager items={items ?? []} />
    </div>
  )
}
