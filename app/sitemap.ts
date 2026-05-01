import { MetadataRoute } from "next"
import { locales, BASE_URL } from "@/lib/i18n"

export default function sitemap(): MetadataRoute.Sitemap {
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
  const staticPages = ["cart", "checkout"]
  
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
  
  return routes
}
