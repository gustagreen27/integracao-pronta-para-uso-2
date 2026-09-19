import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { BASE_URL } from "@/lib/i18n"
import { Header } from "@/components/header"
import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"

interface PageProps {
  params: Promise<{ slug: string }>
}

async function getNewsArticle(slug: string) {
  const supabase = await createClient()
  const { data: newsArticle } = await supabase
    .from("news")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle()

  if (newsArticle) return newsArticle

  const { data: blogPost } = await supabase
    .from("blog_posts")
    .select("id, slug, title, excerpt, content, cover_image, published")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle()

  if (!blogPost) return null

  return {
    id: blogPost.id,
    slug: blogPost.slug,
    title: blogPost.title,
    description: blogPost.excerpt,
    content: blogPost.content,
    image_url: blogPost.cover_image,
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
