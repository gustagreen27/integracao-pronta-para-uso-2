import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { isValidLocale, Locale, BASE_URL, locales } from "@/lib/i18n"
import { Header } from "@/components/header"
import { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"

interface PageProps {
  params: Promise<{ lang: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params
  const locale = isValidLocale(lang) ? lang : "en"

  return {
    title: `News & Updates | Verif Tools`,
    description: `Stay updated with the latest news, features, and announcements from Verif Tools document generator service.`,
    alternates: {
      canonical: `${BASE_URL}/${locale}/news`,
      languages: Object.fromEntries(
        locales.map((l) => [l, `${BASE_URL}/${l}/news`])
      ),
    },
  }
}

export default async function NewsPage({ params }: PageProps) {
  const { lang } = await params

  if (!isValidLocale(lang)) {
    notFound()
  }

  const supabase = await createClient()
  const { data: news } = await supabase
    .from("news")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true })

  return (
    <div className="default">
      <Header />
      <main className="news-page">
        <div className="news-page__container">
          <h1 className="news-page__title">News & Updates</h1>
          <p className="news-page__subtitle">Stay informed about the latest features and updates.</p>
          
          <div className="news-page__grid">
            {news && news.length > 0 ? (
              news.map((item) => (
                <Link key={item.id} href={`/${lang}/news/${item.slug}`} className="news-card">
                  {item.image_url && (
                    <div className="news-card__image">
                      <Image 
                        src={item.image_url} 
                        alt={item.title}
                        width={400}
                        height={200}
                        style={{ objectFit: "cover", width: "100%", height: "100%" }}
                      />
                    </div>
                  )}
                  <div className="news-card__content">
                    <h2 className="news-card__title">{item.title}</h2>
                    {item.description && (
                      <p className="news-card__description">{item.description}</p>
                    )}
                    <span className="news-card__link">Read more →</span>
                  </div>
                </Link>
              ))
            ) : (
              <p className="news-page__empty">No news articles available yet.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
