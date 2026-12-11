import { notFound } from "next/navigation"
import { BASE_URL } from "@/lib/i18n"
import { Header } from "@/components/header"
import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"

interface PageProps {
  params: Promise<{ slug: string }>
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.veriftools.info'

async function getNewsArticle(slug: string) {
  try {
    const response = await fetch(`${apiUrl}/api/news/${encodeURIComponent(slug)}`, { cache: 'no-store' })
    if (!response.ok) return null
    const article = await response.json()
    return article
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const article = await getNewsArticle(slug)

  if (!article) {
    return { title: "Article Not Found | Verif Tools" }
  }

  return {
    title: `${article.title} | Verif Tools News`,
    description: article.description || `Read about ${article.title} on Verif Tools`,
    alternates: {
      canonical: `${BASE_URL}/news/${slug}`,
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
  const { slug } = await params
  const article = await getNewsArticle(slug)

  if (!article) {
    notFound()
  }

  return (
    <div className="default">
      <Header />
      <main className="article-page">
        <div className="article-page__container">
          <Link href="/" className="article-page__back">
            ← Back to Verif Tools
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
              <div
                className="article__content"
                dangerouslySetInnerHTML={{ __html: article.content.replace(/\n/g, "<br />") }}
              />
            )}
          </article>

          <div className="article-page__cta">
            <Link href="/" className="button orange">
              Try Verif Tools
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}