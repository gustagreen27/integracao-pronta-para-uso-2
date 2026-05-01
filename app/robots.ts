import { MetadataRoute } from "next"
import { BASE_URL } from "@/lib/i18n"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Default rules for all bots
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/admin/",
          "/auth/",
          "/dashboard/",
          "/private/",
          "/_next/",
          "/checkout",
        ],
      },
      // Google specific rules
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: ["/api/", "/admin/", "/auth/", "/dashboard/", "/private/"],
      },
      // Bing specific rules  
      {
        userAgent: "Bingbot",
        allow: "/",
        disallow: ["/api/", "/admin/", "/auth/", "/dashboard/", "/private/"],
      },
      // Yahoo Slurp
      {
        userAgent: "Slurp",
        allow: "/",
        disallow: ["/api/", "/admin/", "/auth/", "/dashboard/", "/private/"],
      },
      // DuckDuckGo
      {
        userAgent: "DuckDuckBot",
        allow: "/",
        disallow: ["/api/", "/admin/", "/auth/", "/dashboard/", "/private/"],
      },
      // Yandex
      {
        userAgent: "Yandex",
        allow: "/",
        disallow: ["/api/", "/admin/", "/auth/", "/dashboard/", "/private/"],
      },
      // Baidu
      {
        userAgent: "Baiduspider",
        allow: "/",
        disallow: ["/api/", "/admin/", "/auth/", "/dashboard/", "/private/"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  }
}
