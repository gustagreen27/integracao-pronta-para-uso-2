import { notFound } from "next/navigation"
import { GeneratorForm } from "@/components/generator-form"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { FooterExpec } from "@/components/footer-expec"
import { getMenuTree } from "@/lib/menu"

interface GeneratorData {
  name?: string
  title?: string
  slug?: string
  price?: number | string
  price_formatted?: string
  description?: string
  preview?: string
  preview_image?: string
  fields?: Array<Record<string, unknown>>
  steps?: Array<Record<string, unknown>>
}

async function getGeneratorData(slug: string): Promise<GeneratorData | null> {
  if (!process.env.PSD_API_KEY) return null

  try {
    const response = await fetch(
      `https://layer-palette-api.lovable.app/api/v1/generate/${encodeURIComponent(slug)}/data`,
      {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${process.env.PSD_API_KEY}`,
        },
        next: { revalidate: 60 },
      },
    )

    if (!response.ok) return null
    return response.json()
  } catch {
    return null
  }
}

export default async function RootGeneratorPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [generator, menuTree] = await Promise.all([
    getGeneratorData(slug),
    getMenuTree(),
  ])

  if (!generator) notFound()

  const name = generator.name || generator.title || slug
  const numericPrice = Number(generator.price || 0)
  const formattedPrice = Number.isFinite(numericPrice) ? numericPrice.toFixed(2) : "0.00"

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
                <div>
                  <span>$ </span>
                  <span className="price">{formattedPrice}</span>
                </div>
              </div>
              <GeneratorForm
                generatorId={slug}
                generatorName={name}
                fields={generator.fields as any}
                steps={generator.steps as any}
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
