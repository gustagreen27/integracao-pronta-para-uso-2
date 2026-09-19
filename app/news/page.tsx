import { createClient } from "@/lib/supabase/server"
import { Header } from "@/components/header"
import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { BASE_URL } from "@/lib/i18n"

export const metadata: Metadata = {
  title: "News & Updates | Verif Tools",
  description: "Stay updated with the latest news, features, and announcements from Verif Tools.",
  alternates: { canonical: `${BASE_URL}/news` },
}

export default async function NewsPage() {
  const supabase = await createClient()
  const [{ data: news }, { data: blogPosts }] = await Promise.all([
    supabase
      .from("news")
      .select("id, slug, title, description, content, image_url, published, sort_order, updated_at")
      .eq("published", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("blog_posts")
      .select("id, slug, title, excerpt, content, cover_image, published, updated_at")
      .eq("published", true)
      .order("updated_at", { ascending: false }),
  ])

  const articles = [
    ...(news || []),
    ...(blogPosts || []).map((post) => ({
      ...post,
      description: post.excerpt,
      image_url: post.cover_image,
      sort_order: 999,
    })),
  ].sort((a, b) => a.sort_order - b.sort_order)

  return (
    <div className="default">
      <Header />
      <main className="news-page">
        <div className="news-page__container">
          <h1 className="news-page__title">News &amp; Updates</h1>
          <p className="news-page__subtitle">Stay informed about the latest features and updates.</p>
          <div className="news-page__grid">
            {articles.length > 0 ? articles.map((item) => (
              <Link key={item.id} href={`/news/${item.slug}`} className="news-card">
                {item.image_url && (
                  <div className="news-card__image">
                    <Image src={item.image_url} alt={item.title} width={400} height={200} style={{ objectFit: "cover", width: "100%", height: "100%" }} />
                  </div>
                )}
                <div className="news-card__content">
                  <h2 className="news-card__title">{item.title}</h2>
                  {item.description && <p className="news-card__description">{item.description}</p>}
                  <span className="news-card__link">Read more →</span>
                </div>
              </Link>
            )) : <p className="news-page__empty">No news articles available yet.</p>}
          </div>
        </div>
      </main>
    </div>
  )
}
