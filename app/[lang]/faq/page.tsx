import { notFound } from "next/navigation"
import { isValidLocale, Locale, seoMetadata, BASE_URL, locales } from "@/lib/i18n"
import { Header } from "@/components/header"
import { Metadata } from "next"
import Link from "next/link"

interface PageProps {
  params: Promise<{ lang: string }>
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.veriftools.info'

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params
  const locale = isValidLocale(lang) ? lang : "en"
  const seo = seoMetadata[locale as Locale] || seoMetadata.en

  return {
    title: `FAQ - Frequently Asked Questions | Verif Tools`,
    description: `Find answers to common questions about Verif Tools document generator. Learn how to create passports, ID cards, and bank statements.`,
    alternates: {
      canonical: `${BASE_URL}/${locale}/faq`,
      languages: Object.fromEntries(
        locales.map((l) => [l, `${BASE_URL}/${l}/faq`])
      ),
    },
  }
}

export default async function FaqPage({ params }: PageProps) {
  const { lang } = await params

  if (!isValidLocale(lang)) {
    notFound()
  }

  let items: Array<{
    id: string | number
    label: string
    answer?: string | null
    href?: string | null
  }> = []

  try {
    const response = await fetch(`${apiUrl}/api/faq`, { cache: 'no-store' })
    if (response.ok) {
      const data = await response.json()
      items = data.items || data || []
    }
  } catch (error) {
    console.error(`[faq/${lang}] Failed to fetch FAQ:`, error)
  }

  return (
    <div className="default">
      <Header />
      <main className="faq-page">
        <div className="faq-page__container">
          <h1 className="faq-page__title">Frequently Asked Questions</h1>
          <p className="faq-page__subtitle">Find answers to common questions about our document generation service.</p>

          <div className="faq-page__list">
            {items && items.length > 0 ? (
              items.map((item) => (
                <div key={item.id} className="faq-item">
                  <h3 className="faq-item__question">{item.label}</h3>
                  {item.answer && (
                    <p className="faq-item__answer">{item.answer}</p>
                  )}
                  {item.href && (
                    <Link href={item.href} className="faq-item__link">
                      Learn more →
                    </Link>
                  )}
                </div>
              ))
            ) : (
              <p className="faq-page__empty">No FAQ items available yet.</p>
            )}
          </div>

          <div className="faq-page__cta">
            <h2>Still have questions?</h2>
            <p>Contact our support team for assistance.</p>
            <Link href={`/${lang}`} className="button orange">
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}