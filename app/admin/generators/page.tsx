import { apiRequest } from "@/lib/auth/server"
import { GeneratorsManager } from "@/components/admin/generators-manager"
import { PageHeader } from "@/components/admin/page-header"

export const dynamic = "force-dynamic"

interface MenuItem {
  id: string
  parent_id: string | null
  name: string
  icon: string | null
  href: string | null
  sort_order: number
  is_leaf: boolean
  slug: string | null
  is_active: boolean
  created_at: string
  updated_at: string | null
}

export default async function AdminGeneratorsPage() {
  const { data, error } = await apiRequest<MenuItem[]>("/api/menu/admin/all")

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Generators"
        description="Manage the &quot;All generators&quot; menu tree: countries, documents, tools, and more."
        breadcrumbs={[{ label: "Generators" }]}
      />
      {error ? (
        <p className="text-sm text-red-600 mt-2">Failed to load data: {error}</p>
      ) : null}

      <GeneratorsManager items={data ?? []} />
    </div>
  )
}