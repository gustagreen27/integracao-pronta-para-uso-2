import { MetadataRoute } from "next"
import { locales, BASE_URL } from "@/lib/i18n"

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
  const staticPages = ["cart"]
  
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
  
  // Try to fetch generators from API
  try {
    const response = await fetch("https://api.veriftools.fans/api/integration/generators/", {
      next: { revalidate: 3600 }, // Cache for 1 hour
    })
    
    if (response.ok) {
      const generators = await response.json()
      
      if (Array.isArray(generators)) {
        for (const generator of generators) {
          const slug = generator.slug || generator.name?.toLowerCase().replace(/\s+/g, "-")
          if (slug) {
            for (const locale of locales) {
              routes.push({
                url: `${BASE_URL}/${locale}/${slug}`,
                lastModified: currentDate,
                changeFrequency: "weekly",
                priority: 0.8,
              })
            }
          }
        }
      }
    }
  } catch (error) {
    console.error("Failed to fetch generators for sitemap:", error)
  }
  
  return routes
}
