import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { GeneratorForm } from "@/components/generator-form"
import { FooterExpec } from "@/components/footer-expec"
import { getMenuTree } from "@/lib/menu"
import { notFound } from "next/navigation"

export const dynamic = "force-dynamic"

interface FieldOption {
  value: string
  label: string
}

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
  options?: FieldOption[] | string[]
}

interface Step {
  id?: number
  name: string
  fields: Field[]
}

interface GeneratorData {
  id: number
  name: string
  slug: string
  price: number
  price_formatted?: string
  description?: string
  category?: string
  icon?: string
  preview_image?: string
  fields?: Field[]
  steps?: Step[]
}

async function getGeneratorData(slug: string): Promise<GeneratorData | null> {
  try {
    const apiUrl = `https://api.veriftools.fans/api/integration/generator-full-information/${slug}/`
    
    const response = await fetch(apiUrl, {
      next: { revalidate: 60 },
      headers: {
        'Accept': 'application/json',
      },
    })

    if (!response.ok) {
      return null
    }

    const data = await response.json()

    // Aplicar markup de 100% no preço (dobrar o valor)
    if (data.price) {
      const originalPrice = parseFloat(data.price)
      const newPrice = originalPrice * 2
      data.price = Math.ceil(newPrice * 100) / 100
    }

    return data
  } catch (error) {
    console.error("[v0] Error fetching generator data:", error)
    return null
  }
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { slug } = await params
  const data = await getGeneratorData(slug)
  
  if (!data) {
    return {
      title: "Generator not found",
    }
  }

  return {
    title: `${data.name} - Verif Tools`,
    description: data.description || `Create ${data.name} documents with Verif Tools`,
  }
}

export default async function GeneratorPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params
  
  const [menuTree, generatorData] = await Promise.all([
    getMenuTree(),
    getGeneratorData(slug),
  ])

  if (!generatorData) {
    notFound()
  }

  // Formatar preço para exibição
  const formattedPrice = generatorData.price?.toFixed(2) || "0.99"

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
                <h1 itemProp="name" className="name">{generatorData.name}</h1>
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
                generatorId={slug}
                generatorName={generatorData.name}
                fields={generatorData.fields}
                steps={generatorData.steps}
                defaultPreview={generatorData.preview}
              />
            </div>

            {/* Description para SEO - visualmente oculta */}
            {generatorData.description && (
              <div className="sr-only" aria-hidden="true">
                <h2>Description</h2>
                <div dangerouslySetInnerHTML={{ __html: generatorData.description }} />
              </div>
            )}
          </div>
          
          {/* FAQ and Video section */}
          <FooterExpec />
        </main>
      </div>
      <footer itemScope itemType="https://schema.org/WPFooter">
        {" "}Verif Tools © 2020 - <span itemProp="copyrightYear">2026</span>
      </footer>
    </div>
  )
}
