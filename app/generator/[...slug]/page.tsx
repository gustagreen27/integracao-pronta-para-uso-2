import { notFound } from "next/navigation"
import { menuData, type MenuItem } from "@/lib/menu-data"
import { GeneratorForm } from "@/components/generator-form"
import { Button } from "@/components/ui/button" // Fixed import to use correct path and named import

function findGenerator(slug: string[]): MenuItem | null {
  const searchId = slug[slug.length - 1] // Get the last segment (e.g., "usa-drivers-license")

  function searchRecursive(items: MenuItem[]): MenuItem | null {
    for (const item of items) {
      if (item.id === searchId && !item.children) {
        return item
      }
      if (item.children) {
        const found = searchRecursive(item.children)
        if (found) return found
      }
    }
    return null
  }

  return searchRecursive(menuData)
}

export default async function GeneratorPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params
  const generator = findGenerator(slug)

  if (!generator || generator.children) {
    notFound()
  }

  return (
    <div className="generator-page-container">
      <div className="generator-content-wrapper">
        {/* Center column - Form */}
        <div className="generator-form-column">
          <div className="generator-header-card">
            <h1 className="generator-title">{generator.name}</h1>
            <p className="generator-price">$ 1.00</p>
          </div>

          <GeneratorForm generatorId={generator.id} generatorName={generator.name} />

          {/* FAQ Section */}
          <div className="generator-section">
            <h2 className="section-title">F.A.Q.</h2>
            <ul className="faq-list">
              <li>
                <a href="/news/how-to-use-veriftools">How to create document on Verif Tools?</a>
              </li>
              <li>
                <a href="/news/error-helper">Typical problems with generating images</a>
              </li>
              <li>
                <a href="/news/balance">How to top up balance on Verif Tools?</a>
              </li>
              <li>
                <a href="/news/signature">How to create signature?</a>
              </li>
              <li>
                <a href="/news/how-to-clean-exif">How to remove Photoshop traces from photos?</a>
              </li>
              <li>
                <a href="/news/referral-system-guide">Referral program guide</a>
              </li>
              <li>
                <a href="/news/how-to-make-selfie/">How to print document and make selfie?</a>
              </li>
              <li>
                <a href="https://api.veriftools.com/api/schema/swagger-ui/">Verif Tools API</a>
              </li>
              <li>
                <a href="https://t.me/veriftools_martin">Other question? Write to support!</a>
              </li>
            </ul>
          </div>

          {/* Video Section */}
          <div className="generator-section">
            <h2 className="section-title">Video</h2>
            <div className="video-placeholder">
              <img src="/video-thumbnail.jpg" alt="Tutorial video" />
            </div>
          </div>

          {/* Signatures Section */}
          <div className="generator-section">
            <h2 className="section-title">Don't have a signature?</h2>
            <p className="section-description">
              You can create it yourself by following this <a href="/news/signature">guide</a>, or use these sample
              signatures:
            </p>
            <div className="signatures-grid">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((i) => (
                <img
                  key={i}
                  src={`/signatures/signature-${i}.png`}
                  alt={`Signature ${i}`}
                  className="signature-sample"
                />
              ))}
            </div>
          </div>

          {/* Contact Section */}
          <div className="generator-section">
            <h2 className="section-title">Contact Us</h2>
            <p className="section-description">
              Need help? Write to <a href="https://t.me/veriftools_martin">support</a>. Join our{" "}
              <a href="https://t.me/veriftools_updates">Telegram channel</a>. There is always the latest information and
              news. In addition, we often hold draws! Subscribe!
            </p>
          </div>
        </div>

        {/* Right column - Result Preview */}
        <div className="generator-result-column">
          <div className="result-card">
            <h2 className="result-title">Result:</h2>
            <div className="result-preview">
              <img
                src="https://backend.com.de/media/generators/previews/Ukraine_ID_FB.jpg"
                alt="Document preview"
                className="result-image"
              />
            </div>
            <Button className="download-button">Download</Button>
          </div>
        </div>
      </div>
    </div>
  )
}
