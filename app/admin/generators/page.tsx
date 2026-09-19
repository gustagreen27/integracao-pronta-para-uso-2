import { createClient } from "@/lib/supabase/server"
import { GeneratorsManager } from "@/components/admin/generators-manager"
import { PageHeader } from "@/components/admin/page-header"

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
      <PageHeader
        title="Generators"
        description="Manage the &quot;All generators&quot; menu tree: countries, documents, tools, and more."
        breadcrumbs={[{ label: "Generators" }]}
      />
      {error ? (
        <p className="text-sm text-red-600 mt-2">Failed to load data: {error.message}</p>
      ) : null}

      <GeneratorsManager items={items ?? []} />
    </div>
  )
}
