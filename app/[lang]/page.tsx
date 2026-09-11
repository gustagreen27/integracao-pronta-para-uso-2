import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { MainContent } from "@/components/main-content"
import { GeneratorForm } from "@/components/generator-form"
import { FooterExpec } from "@/components/footer-expec"
import { getMenuTree } from "@/lib/menu"
import { notFound } from "next/navigation"
import { locales, isValidLocale, isRtlLocale, Locale } from "@/lib/i18n"

export const dynamic = "force-dynamic"

interface PageProps {
  params: Promise<{ lang: string }>
}

export default async function LangPage({ params }: PageProps) {
  const { lang } = await params
  
  const isLocale = isValidLocale(lang)
  const menuTree = await getMenuTree()

  if (!isLocale) {
    const response = await fetch(
      `https://layer-palette-api.lovable.app/api/v1/generate/${encodeURIComponent(lang)}/data`,
      {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${process.env.PSD_API_KEY}`,
        },
        next: { revalidate: 60 },
      },
    )

    if (!response.ok) notFound()

    const generator = await response.json()
    const rawPrice = Number(generator.price ?? 0)
    const price = Number.isFinite(rawPrice) ? (Math.ceil(rawPrice * 2 * 100) / 100).toFixed(2) : "0.00"
    const name = generator.name || generator.title || lang

    return (
      <div className="default" dir="ltr">
        <Header />
        <div className="web-app main-content">
          <Sidebar items={menuTree} />
          <main>
            <div className="generator-page">
              <div className="generator-page__top">
                <div className="generator-page__top-titleblock">
                  <h1 className="name">{name}</h1>
                  <div><span>$ </span><span className="price">{price}</span></div>
                </div>
                <GeneratorForm
                  generatorId={lang}
                  generatorName={name}
                  fields={generator.fields}
                  steps={generator.steps}
                  defaultPreview={generator.preview || generator.preview_image}
                />
              </div>
              {generator.description && (
                <div className="generator-page__description">
                  <h2>Description</h2>
                  <div dangerouslySetInnerHTML={{ __html: generator.description }} />
                </div>
              )}
            </div>
            <FooterExpec />
          </main>
        </div>
      </div>
    )
  }

  const isRtl = isRtlLocale(lang as Locale)

  return (
    <div className="default" dir={isRtl ? "rtl" : "ltr"}>
      <Header />
      <div
        itemScope
        itemType="https://schema.org/WebApplication"
        className="web-app main-content"
      >
        <Sidebar items={menuTree} />
        <main>
          <MainContent />
        </main>
      </div>
      <footer itemScope itemType="https://schema.org/WPFooter">
        {" "}Verif Tools © 2020 - <span itemProp="copyrightYear">2026</span>
      </footer>
    </div>
  )
}

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}
