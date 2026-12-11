import { apiRequest } from "@/lib/auth/server"
import { NewsManager } from "@/components/admin/news-manager"

interface NewsItem {
  id: string
  slug: string
  title: string
  description: string | null
  content: string | null
  image_url: string | null
  sort_order: number
  published: boolean
  created_at: string
  updated_at: string | null
}

export default async function AdminNewsPage() {
  const { data, error } = await apiRequest<NewsItem[]>("/api/news/admin/all")

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold">Notícias / Artigos</h1>
        <p className="text-muted-foreground">Gerencie a seção &quot;Our News&quot; da homepage.</p>
      </header>
      {error && (
        <p className="text-sm text-red-600">Failed to load news: {error}</p>
      )}
      <NewsManager items={data ?? []} />
    </div>
  )
}