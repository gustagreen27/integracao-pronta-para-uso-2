import { apiRequest } from "@/lib/auth/server"
import { FaqManager } from "@/components/admin/faq-manager"

interface FaqItem {
  id: string
  label: string
  answer: string | null
  href: string | null
  sort_order: number
  is_active: boolean
  created_at: string
  updated_at: string | null
}

export default async function AdminFaqPage() {
  const { data, error } = await apiRequest<FaqItem[]>("/api/faq/admin/all")

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold">FAQ</h1>
        <p className="text-muted-foreground">Itens da seção FAQ na homepage.</p>
      </header>
      {error && (
        <p className="text-sm text-red-600">Failed to load FAQ items: {error}</p>
      )}
      <FaqManager items={data ?? []} />
    </div>
  )
}