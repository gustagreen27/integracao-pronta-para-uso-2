import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { GeneratorForm } from "@/components/generator-form"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { getMenuTree } from "@/lib/menu"

async function findGenerator(slug: string[]) {
  const searchId = slug[slug.length - 1]
  const supabase = await createClient()
  
  const { data } = await supabase
    .from("menu_items")
    .select("id, name, icon, href, price, description")
    .eq("id", searchId)
    .limit(1)
    .single()

  return data
}

export default async function GeneratorPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params
  const generator = await findGenerator(slug)
  const menuTree = await getMenuTree()

  if (!generator) {
    notFound()
  }

  const formattedPrice = generator.price ? Number(generator.price).toFixed(2) : "1.00"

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
            {/* Top title block */}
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

            {/* Generator content com formulário */}
            <div className="generator-page__content">
              <GeneratorForm 
                generatorId={generator.id}
                generatorName={generator.name}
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
        </main>
      </div>
      <footer itemScope itemType="https://schema.org/WPFooter">
        {" "}Verif Tools © 2020 - <span itemProp="copyrightYear">2026</span>
      </footer>
    </div>
  )
}
