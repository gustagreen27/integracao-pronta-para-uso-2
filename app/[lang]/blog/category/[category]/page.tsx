import { Metadata } from "next"
import { notFound } from "next/navigation"
import { getBlogPosts, getBlogCategories, getBlogTags } from "@/lib/blog"
import { BlogGrid, BlogSidebar } from "@/components/blog/blog-components"
import { isValidLocale, BASE_URL, locales } from "@/lib/i18n"

interface PageProps {
  params: Promise<{ lang: string; category: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, category } = await params
  const categories = await getBlogCategories()
  const cat = categories.find((c) => c.slug === category)

  if (!cat) {
    return { title: "Category Not Found" }
  }

  return {
    title: `${cat.name} - Blog | Verif Tools`,
    description: cat.description || `Browse all ${cat.name} posts on Verif Tools blog.`,
    alternates: {
      canonical: `${BASE_URL}/${lang}/blog/category/${category}`,
      languages: Object.fromEntries(
        locales.map((l) => [l, `${BASE_URL}/${l}/blog/category/${category}`])
      ),
    },
  }
}

export default async function CategoryPage({ params }: PageProps) {
  const { lang, category } = await params

  if (!isValidLocale(lang)) {
    notFound()
  }

  const [posts, categories, tags] = await Promise.all([
    getBlogPosts({ categorySlug: category }),
    getBlogCategories(),
    getBlogTags(),
  ])

  const currentCategory = categories.find((c) => c.slug === category)

  if (!currentCategory) {
    notFound()
  }

  return (
    <div className="blog-page">
      <div className="blog-page__header">
        <h1 className="blog-page__title">{currentCategory.name}</h1>
        {currentCategory.description && (
          <p className="blog-page__subtitle">{currentCategory.description}</p>
        )}
      </div>

      <div className="blog-page__layout">
        <main className="blog-page__main">
          <BlogGrid posts={posts} lang={lang} />
        </main>

        <BlogSidebar
          categories={categories}
          tags={tags}
          lang={lang}
          currentCategory={category}
        />
      </div>
    </div>
  )
}
