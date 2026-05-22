import { MetadataRoute } from "next"
import { locales, BASE_URL } from "@/lib/i18n"
import { getAllKeywordSlugs } from "@/lib/seo/keywords"
import { getAllBlogSlugs } from "@/lib/blog"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const currentDate = new Date().toISOString()
  
  const routes: MetadataRoute.Sitemap = []
  
  // Homepage for each locale
  routes.push({
    url: BASE_URL,
    lastModified: currentDate,
    changeFrequency: "daily",
    priority: 1.0,
  })
  
  for (const locale of locales) {
    routes.push({
      url: `${BASE_URL}/${locale}`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 0.9,
    })
  }
  
  // Static pages for each locale
  const staticPages = ["cart", "checkout", "blog", "faq", "news"]
  
  for (const page of staticPages) {
    for (const locale of locales) {
      routes.push({
        url: `${BASE_URL}/${locale}/${page}`,
        lastModified: currentDate,
        changeFrequency: "weekly",
        priority: 0.7,
      })
    }
  }
  
  // Programmatic SEO pages - all keyword pages for all locales
  const keywordSlugs = getAllKeywordSlugs()
  
  for (const slug of keywordSlugs) {
    for (const locale of locales) {
      routes.push({
        url: `${BASE_URL}/${locale}/seo/${slug}`,
        lastModified: currentDate,
        changeFrequency: "weekly",
        priority: 0.8,
      })
    }
  }
  
  // Blog posts for each locale
  try {
    const blogSlugs = await getAllBlogSlugs()
    
    for (const slug of blogSlugs) {
      for (const locale of locales) {
        routes.push({
          url: `${BASE_URL}/${locale}/blog/${slug}`,
          lastModified: currentDate,
          changeFrequency: "weekly",
          priority: 0.8,
        })
      }
    }
  } catch (error) {
    console.error("Failed to fetch blog slugs for sitemap:", error)
  }
  
  return routes
}
