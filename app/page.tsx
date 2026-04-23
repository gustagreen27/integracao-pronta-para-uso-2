import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { MainContent } from "@/components/main-content"
import { Logo } from "@/components/logo"

export default function Home() {
  return (
    <div className="page-wrapper">
      <Header />
      <div className="page-container">
        <div className="page-sidebar">
          <div className="logo-container">
            <Logo />
          </div>
          <Sidebar />
        </div>
        <div className="page-content">
          <MainContent />
        </div>
      </div>
    </div>
  )
}
