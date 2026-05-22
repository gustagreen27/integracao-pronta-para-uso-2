import { Metadata } from "next"
import { notFound } from "next/navigation"
import { getPostsByTag, getBlogCategories, getBlogTags } from "@/lib/blog"
import { BlogGrid, BlogSidebar } from "@/components/blog/blog-components"
import { isValidLocale, BASE_URL, locales } from "@/lib/i18n"

interface PageProps {
  params: Promise<{ lang: string; tag: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, tag } = await params
  const tags = await getBlogTags()
  const currentTag = tags.find((t) => t.slug === tag)

  if (!currentTag) {
    return { title: "Tag Not Found" }
  }

  return {
    title: `#${currentTag.name} - Blog | Verif Tools`,
    description: `Browse all posts tagged with #${currentTag.name} on Verif Tools blog.`,
    alternates: {
      canonical: `${BASE_URL}/${lang}/blog/tag/${tag}`,
      languages: Object.fromEntries(
        locales.map((l) => [l, `${BASE_URL}/${l}/blog/tag/${tag}`])
      ),
    },
  }
}

export default async function TagPage({ params }: PageProps) {
  const { lang, tag } = await params

  if (!isValidLocale(lang)) {
    notFound()
  }

  const [posts, categories, tags] = await Promise.all([
    getPostsByTag(tag),
    getBlogCategories(),
    getBlogTags(),
  ])

  const currentTag = tags.find((t) => t.slug === tag)

  if (!currentTag) {
    notFound()
  }

  return (
    <div className="blog-page">
      <div className="blog-page__header">
        <h1 className="blog-page__title">#{currentTag.name}</h1>
        <p className="blog-page__subtitle">
          {posts.length} post{posts.length !== 1 ? "s" : ""} tagged with #{currentTag.name}
        </p>
      </div>

      <div className="blog-page__layout">
        <main className="blog-page__main">
          <BlogGrid posts={posts} lang={lang} />
        </main>

        <BlogSidebar
          categories={categories}
          tags={tags}
          lang={lang}
          currentTag={tag}
        />
      </div>
    </div>
  )
}
