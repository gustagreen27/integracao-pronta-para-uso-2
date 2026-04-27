import { createClient } from "@/lib/supabase/server"
import { NewsManager } from "@/components/admin/news-manager"

export default async function AdminNewsPage() {
  const supabase = await createClient()
  const { data: news } = await supabase.from("news").select("*").order("sort_order", { ascending: true })

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold">Notícias / Artigos</h1>
        <p className="text-muted-foreground">Gerencie a seção &quot;Our News&quot; da homepage.</p>
      </header>
      <NewsManager items={news ?? []} />
    </div>
  )
}
