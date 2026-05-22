import { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { getBlogPostBySlug, getRelatedPosts, formatBlogDate, getBlogCategories, getBlogTags } from "@/lib/blog"
import { BlogGrid, BlogSidebar } from "@/components/blog/blog-components"
import { isValidLocale, BASE_URL, locales } from "@/lib/i18n"
import { getArticleSchema, getBreadcrumbSchema } from "@/lib/schema"

interface PageProps {
  params: Promise<{ lang: string; slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, slug } = await params
  const post = await getBlogPostBySlug(slug)

  if (!post) {
    return { title: "Post Not Found" }
  }

  return {
    title: post.meta_title || `${post.title} | Verif Tools Blog`,
    description: post.meta_description || post.excerpt || "",
    alternates: {
      canonical: `${BASE_URL}/${lang}/blog/${slug}`,
      languages: Object.fromEntries(
        locales.map((l) => [l, `${BASE_URL}/${l}/blog/${slug}`])
      ),
    },
    openGraph: {
      title: post.title,
      description: post.excerpt || "",
      url: `${BASE_URL}/${lang}/blog/${slug}`,
      type: "article",
      images: post.cover_image ? [{ url: post.cover_image }] : [],
      publishedTime: post.published_at || undefined,
      authors: [post.author_name],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt || "",
      images: post.cover_image ? [post.cover_image] : [],
    },
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { lang, slug } = await params

  if (!isValidLocale(lang)) {
    notFound()
  }

  const post = await getBlogPostBySlug(slug)

  if (!post) {
    notFound()
  }

  const [relatedPosts, categories, tags] = await Promise.all([
    getRelatedPosts(post.id, post.category_id, 3),
    getBlogCategories(),
    getBlogTags(),
  ])

  const articleSchema = getArticleSchema({
    title: post.title,
    description: post.excerpt || "",
    url: `${BASE_URL}/${lang}/blog/${slug}`,
    image: post.cover_image || undefined,
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at,
    authorName: post.author_name,
  })

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: BASE_URL },
    { name: "Blog", url: `${BASE_URL}/${lang}/blog` },
    { name: post.title, url: `${BASE_URL}/${lang}/blog/${slug}` },
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <article className="blog-article">
        <div className="blog-article__header">
          <Link href={`/${lang}/blog`} className="blog-article__back">
            ← Back to Blog
          </Link>

          <div className="blog-article__meta-top">
            {post.category && (
              <Link
                href={`/${lang}/blog/category/${post.category.slug}`}
                className="blog-article__category"
              >
                {post.category.name}
              </Link>
            )}
            <span className="blog-article__date">{formatBlogDate(post.published_at)}</span>
            <span className="blog-article__read-time">{post.read_time} min read</span>
          </div>

          <h1 className="blog-article__title">{post.title}</h1>

          {post.excerpt && (
            <p className="blog-article__excerpt">{post.excerpt}</p>
          )}

          <div className="blog-article__author">
            {post.author_avatar && (
              <Image
                src={post.author_avatar}
                alt={post.author_name}
                width={40}
                height={40}
                className="blog-article__author-avatar"
              />
            )}
            <span className="blog-article__author-name">By {post.author_name}</span>
          </div>
        </div>

        {post.cover_image && (
          <div className="blog-article__cover">
            <Image
              src={post.cover_image}
              alt={post.title}
              fill
              className="blog-article__cover-img"
              priority
            />
          </div>
        )}

        <div className="blog-article__layout">
          <div
            className="blog-article__content"
            dangerouslySetInnerHTML={{ __html: post.content || "" }}
          />

          <BlogSidebar
            categories={categories}
            tags={tags}
            lang={lang}
            currentCategory={post.category?.slug}
          />
        </div>

        {post.tags && post.tags.length > 0 && (
          <div className="blog-article__tags">
            <span className="blog-article__tags-label">Tags:</span>
            {post.tags.map((tag) => (
              <Link
                key={tag.id}
                href={`/${lang}/blog/tag/${tag.slug}`}
                className="blog-article__tag"
              >
                #{tag.name}
              </Link>
            ))}
          </div>
        )}

        <div className="blog-article__cta">
          <h2>Try Our Document Generator</h2>
          <p>Create professional document templates in just 2 minutes.</p>
          <Link href={`/${lang}`} className="button green">
            Get Started Free
          </Link>
        </div>

        {relatedPosts.length > 0 && (
          <section className="blog-article__related">
            <h2 className="blog-article__related-title">Related Posts</h2>
            <BlogGrid posts={relatedPosts} lang={lang} />
          </section>
        )}
      </article>
    </>
  )
}
