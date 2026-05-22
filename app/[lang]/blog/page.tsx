import { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getBlogPosts, getBlogCategories, getBlogTags } from "@/lib/blog"
import { BlogGrid, BlogFeatured, BlogSidebar } from "@/components/blog/blog-components"
import { isValidLocale, BASE_URL, locales } from "@/lib/i18n"

interface PageProps {
  params: Promise<{ lang: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params
  
  return {
    title: "Blog - Document Generation Tips & Tutorials | Verif Tools",
    description: "Learn how to create realistic document templates with our tutorials, tips, and product updates. Expert guides for passports, IDs, bank statements, and more.",
    alternates: {
      canonical: `${BASE_URL}/${lang}/blog`,
      languages: Object.fromEntries(
        locales.map((l) => [l, `${BASE_URL}/${l}/blog`])
      ),
    },
    openGraph: {
      title: "Verif Tools Blog - Document Generation Tutorials",
      description: "Learn how to create realistic document templates with our tutorials.",
      url: `${BASE_URL}/${lang}/blog`,
      type: "website",
    },
  }
}

export default async function BlogPage({ params }: PageProps) {
  const { lang } = await params

  if (!isValidLocale(lang)) {
    notFound()
  }

  const [posts, categories, tags] = await Promise.all([
    getBlogPosts(),
    getBlogCategories(),
    getBlogTags(),
  ])

  const featuredPost = posts.find((p) => p.featured)
  const regularPosts = posts.filter((p) => !p.featured || p.id !== featuredPost?.id)

  return (
    <div className="blog-page">
      <div className="blog-page__header">
        <h1 className="blog-page__title">Blog</h1>
        <p className="blog-page__subtitle">
          Tips, tutorials, and updates about document generation
        </p>
      </div>

      <div className="blog-page__layout">
        <main className="blog-page__main">
          {featuredPost && (
            <section className="blog-page__featured">
              <BlogFeatured post={featuredPost} lang={lang} />
            </section>
          )}

          <section className="blog-page__posts">
            <h2 className="blog-page__section-title">Latest Posts</h2>
            <BlogGrid posts={regularPosts} lang={lang} />
          </section>
        </main>

        <BlogSidebar categories={categories} tags={tags} lang={lang} />
      </div>

      <div className="blog-page__cta">
        <h2>Ready to Create Documents?</h2>
        <p>Start generating professional document templates in minutes.</p>
        <Link href={`/${lang}`} className="button green">
          Get Started Free
        </Link>
      </div>
    </div>
  )
}
