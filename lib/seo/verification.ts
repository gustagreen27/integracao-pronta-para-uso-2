// Search Engine Verification and Optimization
// Add your verification codes here after registering with each search engine

export const searchEngineVerification = {
  // Google Search Console: https://search.google.com/search-console
  google: process.env.GOOGLE_SITE_VERIFICATION || "",
  
  // Bing Webmaster Tools: https://www.bing.com/webmasters
  bing: process.env.BING_SITE_VERIFICATION || "",
  
  // Yandex Webmaster: https://webmaster.yandex.com
  yandex: process.env.YANDEX_SITE_VERIFICATION || "",
  
  // Baidu Webmaster: https://ziyuan.baidu.com
  baidu: process.env.BAIDU_SITE_VERIFICATION || "",
}

// Generate verification meta tags
export function getVerificationMetaTags(): Array<{ name: string; content: string }> {
  const tags: Array<{ name: string; content: string }> = []
  
  if (searchEngineVerification.google) {
    tags.push({ name: "google-site-verification", content: searchEngineVerification.google })
  }
  
  if (searchEngineVerification.bing) {
    tags.push({ name: "msvalidate.01", content: searchEngineVerification.bing })
  }
  
  if (searchEngineVerification.yandex) {
    tags.push({ name: "yandex-verification", content: searchEngineVerification.yandex })
  }
  
  if (searchEngineVerification.baidu) {
    tags.push({ name: "baidu-site-verification", content: searchEngineVerification.baidu })
  }
  
  return tags
}

// Canonical URL generator
export function getCanonicalUrl(path: string, locale?: string): string {
  const baseUrl = "https://veriftools.ch"
  const cleanPath = path.replace(/^\/[a-z]{2}(?:\/|$)/, "/").replace(/\/$/, "") || ""
  
  if (locale) {
    return `${baseUrl}/${locale}${cleanPath}`
  }
  
  return `${baseUrl}${cleanPath}`
}

// Generate alternate URLs for all locales
export function getAlternateUrls(path: string, locales: string[]): Record<string, string> {
  const baseUrl = "https://veriftools.ch"
  const cleanPath = path.replace(/^\/[a-z]{2}(?:\/|$)/, "/").replace(/\/$/, "") || ""
  
  const alternates: Record<string, string> = {
    "x-default": `${baseUrl}${cleanPath}`,
  }
  
  for (const locale of locales) {
    alternates[locale] = `${baseUrl}/${locale}${cleanPath}`
  }
  
  return alternates
}

// Check if page should be indexed
export function shouldIndex(pathname: string): boolean {
  const noIndexPaths = [
    "/admin",
    "/dashboard",
    "/private",
    "/auth",
    "/api",
    "/checkout",
    "/_next",
  ]
  
  return !noIndexPaths.some(path => pathname.startsWith(path))
}

// Generate robots meta content
export function getRobotsMetaContent(pathname: string): string {
  if (!shouldIndex(pathname)) {
    return "noindex, nofollow"
  }
  
  return "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
}
