import { createClient } from "@/lib/supabase/server"
import { FaqManager } from "@/components/admin/faq-manager"

export default async function AdminFaqPage() {
  const supabase = await createClient()
  const { data: items } = await supabase.from("faq_items").select("*").order("sort_order", { ascending: true })

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold">FAQ</h1>
        <p className="text-muted-foreground">Itens da seção FAQ na homepage.</p>
      </header>
      <FaqManager items={items ?? []} />
    </div>
  )
}
