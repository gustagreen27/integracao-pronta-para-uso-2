import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { MainContent } from "@/components/main-content"
import { GeneratorForm } from "@/components/generator-form"
import { FooterExpec } from "@/components/footer-expec"
import { getMenuTree } from "@/lib/menu"
import { notFound } from "next/navigation"
import { locales, isValidLocale, isRtlLocale, Locale } from "@/lib/i18n"

export const dynamic = "force-dynamic"

// "GRAPHIC_DESIGNER" -> "Graphic Designer"
function prettifyLabel(key: string): string {
  return String(key || "")
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim()
}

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

    const payload = await response.json()
    if (!payload?.success || !payload?.data) notFound()

    const data = payload.data
    const generatorInfo = data.generator || {}
    const name = generatorInfo.name || lang
    const rawPrice = Number(
      data.price ??
        data.price_per_generation ??
        data.generation_price ??
        data.cost ??
        data.amount ??
        data.pricing?.price ??
        generatorInfo.price ??
        generatorInfo.price_per_generation ??
        0,
    )
    const price = Number.isFinite(rawPrice) ? rawPrice.toFixed(2) : "0.00"
    const previewUrl = data.preview?.url || data.preview_image || ""

    // Normalize the PSD API "fields" ({ key, type, required, default })
    // into the shape the generator form renders.
    const fields = Array.isArray(data.fields)
      ? data.fields.map((f: any) => {
          const fieldName = f.input_name || f.key || f.name || ""
          return {
            ...f,
            input_name: fieldName,
            input_label: f.input_label || f.input_label_default || f.label || prettifyLabel(fieldName),
            input_placeholder: f.input_placeholder || f.input_placeholder_default || f.placeholder || "",
            type: f.type || "text",
            required: Boolean(f.required),
            value: f.value ?? f.default ?? "",
            options: f.options,
          }
        })
      : []

    const fieldByName = new Map(fields.map((field: any) => [field.input_name, field]))
    const normalizedSteps = Array.isArray(data.steps)
      ? data.steps.map((step: any, index: number) => ({
          id: step.number ?? index + 1,
          name: step.title || `Step ${step.number ?? index + 1}`,
          fields: Array.isArray(step.fields)
            ? step.fields.map((name: string) => fieldByName.get(name)).filter(Boolean)
            : [],
        }))
      : []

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
                  fields={fields}
                  steps={normalizedSteps}
                  defaultPreview={previewUrl}
                />
              </div>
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
