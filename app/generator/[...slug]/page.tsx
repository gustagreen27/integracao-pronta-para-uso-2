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
    
    const data: GeneratorData = await response.json()
    
    // Aplicar markup de 100% no preço (dobrar o valor)
    if (data.price !== undefined) {
      const originalPrice = typeof data.price === 'string' 
        ? parseFloat(data.price) 
        : data.price
      const newPrice = originalPrice * 2
      // Arredondar para cima para o centavo mais próximo
      data.price = Math.ceil(newPrice * 100) / 100
    }
    
    // Se o preço estiver em formato de string com moeda, processar adequadamente
    if (data.price_formatted) {
      // Extrair apenas os números do preço
      const priceValue = data.price_formatted.replace(/[^\d.,]/g, '').replace(',', '.')
      const originalPrice = parseFloat(priceValue)
      const newPrice = originalPrice * 2
      // Arredondar para cima para o centavo mais próximo
      data.price = Math.ceil(newPrice * 100) / 100
    }
    
    return data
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
