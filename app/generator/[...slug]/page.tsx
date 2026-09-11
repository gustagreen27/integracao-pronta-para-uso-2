import { notFound } from "next/navigation"
import { GeneratorForm } from "@/components/generator-form"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { FooterExpec } from "@/components/footer-expec"
import { getMenuTree } from "@/lib/menu"

interface Field {
  id?: number
  input_label: string
  input_label_default?: string
  input_placeholder?: string
  input_placeholder_default?: string
  input_name: string
  type: string
  value?: string
  required?: boolean
  regular_expression?: string
  options?: string[]
}

interface Step {
  id?: number
  name: string
  fields: Field[]
}

interface GeneratorData {
  name: string
  price: number | string
  price_formatted?: string
  description?: string
  preview?: string
  fields?: Field[]
  steps?: Step[]
  [key: string]: unknown
}

// "GRAPHIC_DESIGNER" -> "Graphic Designer"
function prettifyLabel(key: string): string {
  return String(key || "")
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim()
}

async function fetchGeneratorFromAPI(slug: string): Promise<GeneratorData | null> {
  const apiUrl = `https://layer-palette-api.lovable.app/api/v1/generate/${encodeURIComponent(slug)}/data`
  
  try {
    const response = await fetch(apiUrl, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${process.env.PSD_API_KEY}`,
      },
      next: { revalidate: 60 },
    })
    
    if (!response.ok) {
      return null
    }
    
    const payload = await response.json()
    if (!payload?.success || !payload?.data) return null

    const apiData = payload.data
    const info = apiData.generator || {}

    // A API retorna os campos como { key, type, required, default }.
    // Normalizamos para o formato que o formulário renderiza.
    const fields = Array.isArray(apiData.fields)
      ? apiData.fields.map((f: any) => {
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
    const steps = Array.isArray(apiData.steps)
      ? apiData.steps.map((step: any, index: number) => ({
          id: step.number ?? index + 1,
          name: step.title || `Step ${step.number ?? index + 1}`,
          fields: Array.isArray(step.fields)
            ? step.fields.map((name: string) => fieldByName.get(name)).filter(Boolean)
            : [],
        }))
      : []

    const rawPrice = Number(
      apiData.price ??
        apiData.price_per_generation ??
        apiData.generation_price ??
        apiData.cost ??
        apiData.amount ??
        apiData.pricing?.price ??
        info.price ??
        info.price_per_generation ??
        0,
    )
    const price = Number.isFinite(rawPrice) ? rawPrice : 0

    return {
      name: info.name || slug,
      slug: info.slug || slug,
      price,
      preview: apiData.preview?.url || apiData.preview_image || "",
      description: apiData.description,
      fields,
      steps,
    } as GeneratorData
  } catch (error) {
    console.error('Error fetching generator data:', error)
    return null
  }
}

export default async function GeneratorPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params
  const generatorSlug = slug[slug.length - 1] // Pegar o último segmento como slug
  
  const [generator, menuTree] = await Promise.all([
    fetchGeneratorFromAPI(generatorSlug),
    getMenuTree()
  ])

  if (!generator) {
    notFound()
  }

  const formattedPrice = typeof generator.price === 'number' 
    ? generator.price.toFixed(2) 
    : parseFloat(String(generator.price)).toFixed(2)

  return (
    <div className="default" dir="ltr">
      <Header />
      <div
        itemScope
        itemType="https://schema.org/WebApplication"
        className="web-app main-content"
      >
        <Sidebar items={menuTree} />
        <main>
          <div className="generator-page">
            {/* Grid principal com grid-area - estrutura igual ao HTML de referência */}
            <div className="generator-page__top">
              {/* Title block - grid-area: 1/1/2/2 */}
              <div 
                className="generator-page__top-titleblock"
                itemScope
                itemType="https://schema.org/Offer"
              >
                <h1 itemProp="name" className="name">{generator.name}</h1>
                <div>
                  <span itemProp="priceCurrency" content="USD">$ </span>
                  <span itemProp="price" content={formattedPrice} className="price">
                    {formattedPrice}
                  </span>
                </div>
              </div>

              {/* Generator Form (section) - grid-area: 2/1/4/2 */}
              {/* Result (div) - grid-area: 1/2/4/3 */}
              <GeneratorForm 
                generatorId={generatorSlug}
                generatorName={generator.name}
                fields={generator.fields}
                steps={generator.steps}
                defaultPreview={generator.preview}
              />
            </div>

            {/* Description se existir */}
            {generator.description && (
              <div className="generator-page__description">
                <h2>Description</h2>
                <div dangerouslySetInnerHTML={{ __html: generator.description }} />
              </div>
            )}
          </div>
          
          {/* FAQ and Video section - fora do generator-page, dentro do web-app */}
          <FooterExpec />
        </main>
      </div>
      <footer itemScope itemType="https://schema.org/WPFooter">
        {" "}Verif Tools © 2020 - <span itemProp="copyrightYear">2026</span>
      </footer>
    </div>
  )
}
