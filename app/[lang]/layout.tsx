import type React from "react"
import type { Metadata } from "next"
import { locales, isValidLocale, seoMetadata, BASE_URL, localeRegions, Locale } from "@/lib/i18n"
import { getWebSiteSchema, getSoftwareApplicationSchema } from "@/lib/schema"

interface LayoutProps {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { lang } = await params
  const locale = isValidLocale(lang) ? lang : "en"
  const meta = seoMetadata[locale]
  
  // Generate alternate languages
  const languages: Record<string, string> = {
    "x-default": BASE_URL,
  }
  for (const l of locales) {
    languages[l] = `${BASE_URL}/${l}/`
  }

  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    alternates: {
      canonical: `${BASE_URL}/${locale}/`,
      languages,
    },
    openGraph: {
      type: "website",
      title: meta.title,
      description: meta.description,
      url: `${BASE_URL}/${locale}/`,
      siteName: "Verif Tools",
      images: [{
        url: `${BASE_URL}/img/og_preview.jpg`,
        width: 1200,
        height: 630,
        alt: "Verif Tools - Professional document generator interface",
      }],
      locale: localeRegions[locale],
      alternateLocale: locales.filter(l => l !== locale).map(l => localeRegions[l as Locale]),
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
      images: [`${BASE_URL}/img/og_preview.jpg`],
      site: "@veriftools",
      creator: "@veriftools",
    },
  }
}

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export default async function LangLayout({ children, params }: LayoutProps) {
  const { lang } = await params
  const locale = isValidLocale(lang) ? lang : "en"

  return (
    <>
      {/* Language-specific JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getWebSiteSchema(locale)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getSoftwareApplicationSchema(locale)),
        }}
      />
      {children}
    </>
  )
}
