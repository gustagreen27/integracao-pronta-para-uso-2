import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { MainContent } from "@/components/main-content"
import { getMenuTree } from "@/lib/menu"
import { notFound } from "next/navigation"
import { locales, isValidLocale } from "@/lib/i18n"

export const dynamic = "force-dynamic"

interface PageProps {
  params: Promise<{ lang: string }>
}

export default async function LangPage({ params }: PageProps) {
  const { lang } = await params
  
  // Validate language
  if (!isValidLocale(lang)) {
    notFound()
  }

  const menuTree = await getMenuTree()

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
