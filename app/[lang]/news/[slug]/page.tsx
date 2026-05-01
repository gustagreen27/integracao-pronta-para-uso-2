import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { isValidLocale, BASE_URL, locales } from "@/lib/i18n"
import { Header } from "@/components/header"
import { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"

interface PageProps {
  params: Promise<{ lang: string; slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, slug } = await params
  const locale = isValidLocale(lang) ? lang : "en"

  const supabase = await createClient()
  const { data: article } = await supabase
    .from("news")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .single()

  if (!article) {
    return {
      title: "Article Not Found | Verif Tools",
    }
  }

  return {
    title: `${article.title} | Verif Tools News`,
    description: article.description || `Read about ${article.title} on Verif Tools`,
    alternates: {
      canonical: `${BASE_URL}/${locale}/news/${slug}`,
      languages: Object.fromEntries(
        locales.map((l) => [l, `${BASE_URL}/${l}/news/${slug}`])
      ),
    },
    openGraph: {
      title: article.title,
      description: article.description || undefined,
      images: article.image_url ? [article.image_url] : undefined,
      type: "article",
    },
  }
}

export default async function NewsArticlePage({ params }: PageProps) {
  const { lang, slug } = await params

  if (!isValidLocale(lang)) {
    notFound()
  }

  const supabase = await createClient()
  const { data: article } = await supabase
    .from("news")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .single()

  if (!article) {
    notFound()
  }

  return (
    <div className="default">
      <Header />
      <main className="article-page">
        <div className="article-page__container">
          <Link href={`/${lang}/news`} className="article-page__back">
            ← Back to News
          </Link>
          
          <article className="article">
            {article.image_url && (
              <div className="article__image">
                <Image 
                  src={article.image_url} 
                  alt={article.title}
                  width={800}
                  height={400}
                  style={{ objectFit: "cover", width: "100%", height: "auto", borderRadius: "12px" }}
                />
              </div>
            )}
            
            <h1 className="article__title">{article.title}</h1>
            
            {article.description && (
              <p className="article__description">{article.description}</p>
            )}
            
            {article.content && (
              <div className="article__content" dangerouslySetInnerHTML={{ __html: article.content.replace(/\n/g, '<br />') }} />
            )}
          </article>
          
          <div className="article-page__cta">
            <Link href={`/${lang}`} className="button orange">
              Try Verif Tools
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
