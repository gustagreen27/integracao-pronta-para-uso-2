import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { MainContent } from "@/components/main-content"

export default function Home() {
  return (
    <div className="default" dir="ltr">
      <Header />
      <div
        itemScope
        itemType="https://schema.org/WebApplication"
        className="web-app main-content"
      >
        <Sidebar />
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
