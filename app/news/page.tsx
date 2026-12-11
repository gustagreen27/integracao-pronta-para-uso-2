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

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.veriftools.info'

export default async function NewsPage() {
  let articles: Array<{
    id: string | number
    slug: string
    title: string
    description?: string | null
    image_url?: string | null
  }> = []

  try {
    const response = await fetch(`${apiUrl}/api/news`, { cache: 'no-store' })
    if (response.ok) {
      const data = await response.json()
      articles = data.items || data || []
    }
  } catch (error) {
    console.error("[news/page] Failed to fetch news:", error)
  }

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