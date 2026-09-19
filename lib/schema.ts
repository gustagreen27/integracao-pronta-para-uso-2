import { BASE_URL, Locale, seoMetadata } from "./i18n"

// WebSite Schema
export function getWebSiteSchema(locale: Locale = "en") {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Verif Tools",
    alternateName: "VerifTools",
    url: BASE_URL,
    description: seoMetadata[locale].description,
    inLanguage: locale,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${BASE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  }
}

// Organization Schema
export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Verif Tools",
    legalName: "Verif Tools",
    url: BASE_URL,
    logo: `${BASE_URL}/img/logo.svg`,
    description: "Professional document generation and verification tools",
    foundingDate: "2020",
    sameAs: [
      "https://t.me/owner_veriftools",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      url: "https://t.me/owner_veriftools",
      availableLanguage: ["English", "Portuguese", "Spanish", "Russian", "German", "French"],
    },
  }
}

// SoftwareApplication Schema
export function getSoftwareApplicationSchema(locale: Locale = "en") {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Verif Tools",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description: seoMetadata[locale].description,
    url: BASE_URL,
    author: {
      "@type": "Organization",
      name: "Verif Tools",
    },
  }
}

// Product Schema (for generators)
export function getProductSchema(generator: {
  name: string
  slug: string
  description?: string
  price?: number
  image?: string
}, locale: Locale = "en") {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: generator.name,
    description: generator.description || `Generate ${generator.name} documents with Verif Tools`,
    url: `${BASE_URL}/${locale}/${generator.slug}`,
    image: generator.image || `${BASE_URL}/img/og_preview.jpg`,
    brand: {
      "@type": "Brand",
      name: "Verif Tools",
    },
    offers: {
      "@type": "Offer",
      price: generator.price || 0,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      seller: {
        "@type": "Organization",
        name: "Verif Tools",
      },
    },
  }
}

// Article Schema
export function getArticleSchema(article: {
  title: string
  description: string
  url: string
  image?: string
  datePublished: string
  dateModified?: string
  authorName: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    url: article.url,
    image: article.image ? [article.image] : undefined,
    datePublished: article.datePublished,
    dateModified: article.dateModified || article.datePublished,
    author: {
      "@type": "Person",
      name: article.authorName,
    },
    publisher: {
      "@type": "Organization",
      name: "Verif Tools",
      url: BASE_URL,
    },
  }
}

// BreadcrumbList Schema
export function getBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

// FAQ Schema
export function getFAQSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  }
}
