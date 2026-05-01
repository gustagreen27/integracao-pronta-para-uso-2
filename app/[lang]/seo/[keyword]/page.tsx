import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { SEOContent } from "@/components/seo-content"
import { getMenuTree } from "@/lib/menu"
import { isValidLocale, BASE_URL, locales, localeRegions, Locale } from "@/lib/i18n"
import { getKeywordBySlug, getClusterByKeywordSlug, getAllKeywordSlugs } from "@/lib/seo/keywords"
import { generatePageContent, generateInternalLinks } from "@/lib/seo/content"
import { getFAQSchema, getBreadcrumbSchema } from "@/lib/schema"

interface PageProps {
  params: Promise<{ lang: string; keyword: string }>
}

// Generate static params for all keyword pages
export async function generateStaticParams() {
  const slugs = getAllKeywordSlugs()
  const params: Array<{ lang: string; keyword: string }> = []
  
  for (const locale of locales) {
    for (const slug of slugs) {
      params.push({ lang: locale, keyword: slug })
    }
  }
  
  return params
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, keyword: keywordSlug } = await params
  const locale = isValidLocale(lang) ? lang : "en"
  
  const keyword = getKeywordBySlug(keywordSlug)
  const cluster = getClusterByKeywordSlug(keywordSlug)
  
  if (!keyword || !cluster) {
    return { title: "Page Not Found" }
  }
  
  const content = generatePageContent(keyword, cluster, locale)
  const url = `${BASE_URL}/${locale}/seo/${keywordSlug}`
  
  // Generate alternate languages
  const languages: Record<string, string> = { "x-default": `${BASE_URL}/seo/${keywordSlug}` }
  for (const l of locales) {
    languages[l] = `${BASE_URL}/${l}/seo/${keywordSlug}`
  }
  
  return {
    title: content.title,
    description: content.metaDescription,
    keywords: keyword.variations.join(", "),
    alternates: {
      canonical: url,
      languages,
    },
    openGraph: {
      type: "article",
      title: content.title,
      description: content.metaDescription,
      url,
      siteName: "Verif Tools",
      images: [{ url: `${BASE_URL}/img/og_preview.jpg`, width: 1200, height: 630, alt: content.h1 }],
      locale: localeRegions[locale],
      alternateLocale: locales.filter(l => l !== locale).map(l => localeRegions[l as Locale]),
    },
    twitter: {
      card: "summary_large_image",
      title: content.title,
      description: content.metaDescription,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  }
}

export default async function SEOKeywordPage({ params }: PageProps) {
  const { lang, keyword: keywordSlug } = await params
  const locale = isValidLocale(lang) ? lang : "en"
  
  const keyword = getKeywordBySlug(keywordSlug)
  const cluster = getClusterByKeywordSlug(keywordSlug)
  
  if (!keyword || !cluster) {
    notFound()
  }
  
  const [menuTree] = await Promise.all([getMenuTree()])
  
  const content = generatePageContent(keyword, cluster, locale)
  const internalLinks = generateInternalLinks(keyword, locale)
  
  // JSON-LD schemas
  const faqSchema = getFAQSchema(content.faqs)
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: BASE_URL },
    { name: cluster.name, url: `${BASE_URL}/${locale}` },
    { name: content.h1, url: `${BASE_URL}/${locale}/seo/${keywordSlug}` },
  ])
  
  return (
    <>
      {/* FAQ JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {/* Breadcrumb JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      
      <div className="default" dir="ltr">
        <Header />
        <div
          itemScope
          itemType="https://schema.org/WebApplication"
          className="web-app main-content"
        >
          <Sidebar items={menuTree} />
          <main>
            {/* Hidden SEO Content - Crawlable but not visually displayed */}
            <SEOContent content={content} internalLinks={internalLinks} showContent={false} />
            
            {/* Main Application Content - Existing UI unchanged */}
            <div className="generator-placeholder">
              <div className="generator-header">
                <h1 className="generator-title">{content.h1}</h1>
                <p className="generator-description">{content.metaDescription}</p>
              </div>
              
              {/* CTA Button */}
              <div className="generator-cta">
                <a href={`/${locale}`} className="button green large">
                  {content.ctaText}
                </a>
              </div>
              
              {/* Related Tools */}
              <div className="related-tools">
                <h2>Related Tools</h2>
                <div className="related-tools-grid">
                  {internalLinks.slice(0, 4).map((link, index) => (
                    <a key={index} href={link.href} className="related-tool-card">
                      {link.text}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </main>
        </div>
        <footer itemScope itemType="https://schema.org/WPFooter">
          {" "}Verif Tools © 2020 - <span itemProp="copyrightYear">2026</span>
        </footer>
      </div>
    </>
  )
}
