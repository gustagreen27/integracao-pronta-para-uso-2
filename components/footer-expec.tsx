import Link from "next/link"

interface FaqLink {
  href: string
  label: string
  external?: boolean
}

export function FooterExpec() {
  const faqLinks: FaqLink[] = [
    { href: "/news/how-to-use-veriftools", label: "How to create document on Verif Tools?" },
    { href: "/news/error-helper", label: "Typical problems with generating images" },
    { href: "/news/balance", label: "How to top up balance on Verif Tools?" },
    { href: "/news/signature", label: "How to create signature?" },
    { href: "/news/how-to-clean-exif", label: "How to remove Photoshop traces from photos?" },
    { href: "/news/referral-system-guide", label: "Referral program guide" },
    { href: "/news/how-to-make-selfie/", label: "How to print document and make selfie?" },
    { href: "https://api.veriftools.com/api/schema/swagger-ui/", label: "Verif Tools API", external: true },
    { href: "https://t.me/owner_veriftools", label: "Other question? Write to support!", external: true },
  ]

  return (
    <div className="web-app__description content web-app__description-first-block">
      <section className="web-app__faq">
        <h2 className="homepage_title">F.A.Q.</h2>
        <ul>
          {faqLinks.map((link, index) => (
            <li key={index}>
              {link.external ? (
                <a 
                  href={link.href} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ color: "#ff8200" }}
                >
                  {link.label}
                </a>
              ) : (
                <Link href={link.href} style={{ color: "#ff8200" }}>
                  {link.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className="web-app__video">
        <h2 className="homepage_title">Video</h2>
        <video 
          autoPlay 
          muted 
          loop 
          playsInline
          preload="auto"
          src="https://veriftools.fans/video/demo.mp4"
        />
      </section>
    </div>
  )
}
