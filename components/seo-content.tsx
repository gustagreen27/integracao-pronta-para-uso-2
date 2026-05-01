// SEO Content Component - Renders programmatic SEO content without changing UI
import Link from "next/link"
import { PageContent } from "@/lib/seo/content"

interface SEOContentProps {
  content: PageContent
  internalLinks: Array<{ text: string; href: string }>
  showContent?: boolean
}

export function SEOContent({ content, internalLinks, showContent = false }: SEOContentProps) {
  // By default, this content is hidden but crawlable
  // Set showContent=true to display the content visually
  
  if (!showContent) {
    // Render as hidden but accessible to search engines
    return (
      <div className="sr-only" aria-hidden="false">
        <article itemScope itemType="https://schema.org/Article">
          <h1 itemProp="headline">{content.h1}</h1>
          
          {content.h2Sections.map((section, index) => (
            <section key={index}>
              <h2>{section.heading}</h2>
              <p itemProp="articleBody">{section.content}</p>
            </section>
          ))}
          
          {/* FAQ Section for Rich Snippets */}
          <section itemScope itemType="https://schema.org/FAQPage">
            <h2>Frequently Asked Questions</h2>
            {content.faqs.map((faq, index) => (
              <div key={index} itemScope itemProp="mainEntity" itemType="https://schema.org/Question">
                <h3 itemProp="name">{faq.question}</h3>
                <div itemScope itemProp="acceptedAnswer" itemType="https://schema.org/Answer">
                  <p itemProp="text">{faq.answer}</p>
                </div>
              </div>
            ))}
          </section>
          
          {/* Internal Links for Topical Authority */}
          <nav aria-label="Related pages">
            <h2>Related Tools</h2>
            <ul>
              {internalLinks.map((link, index) => (
                <li key={index}>
                  <Link href={link.href}>{link.text}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </article>
      </div>
    )
  }
  
  // Visible content rendering
  return (
    <article className="seo-content" itemScope itemType="https://schema.org/Article">
      <div className="seo-content__header">
        <h1 itemProp="headline" className="seo-content__h1">{content.h1}</h1>
      </div>
      
      <div className="seo-content__body">
        {content.h2Sections.map((section, index) => (
          <section key={index} className="seo-content__section">
            <h2 className="seo-content__h2">{section.heading}</h2>
            <p itemProp="articleBody" className="seo-content__text">{section.content}</p>
          </section>
        ))}
      </div>
      
      {/* FAQ Section */}
      <section className="seo-content__faq" itemScope itemType="https://schema.org/FAQPage">
        <h2 className="seo-content__h2">Frequently Asked Questions</h2>
        <div className="seo-content__faq-list">
          {content.faqs.map((faq, index) => (
            <div key={index} className="seo-content__faq-item" itemScope itemProp="mainEntity" itemType="https://schema.org/Question">
              <h3 itemProp="name" className="seo-content__faq-question">{faq.question}</h3>
              <div itemScope itemProp="acceptedAnswer" itemType="https://schema.org/Answer">
                <p itemProp="text" className="seo-content__faq-answer">{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      
      {/* Internal Links */}
      <nav className="seo-content__related" aria-label="Related pages">
        <h2 className="seo-content__h2">Related Tools</h2>
        <ul className="seo-content__links">
          {internalLinks.map((link, index) => (
            <li key={index}>
              <Link href={link.href} className="seo-content__link">{link.text}</Link>
            </li>
          ))}
        </ul>
      </nav>
      
      {/* CTA */}
      <div className="seo-content__cta">
        <button className="button green">{content.ctaText}</button>
      </div>
    </article>
  )
}
