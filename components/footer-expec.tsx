import Link from "next/link"

export function FooterExpec() {
  const faqLinks = [
    { href: "/news/how-to-use-veriftools", label: "How to create document on Verif Tools?" },
    { href: "/news/error-helper", label: "Typical problems with generating images" },
    { href: "/news/balance", label: "How to top up balance on Verif Tools?" },
    { href: "/news/signature", label: "How to create signature?" },
    { href: "/news/how-to-clean-exif", label: "How to remove Photoshop traces from photos?" },
    { href: "/news/referral-system-guide", label: "Referral program guide" },
    { href: "/news/how-to-make-selfie", label: "How to print document and make selfie?" },
    { href: "https://api.veriftools.com/api/schema/swagger-ui/", label: "Verif Tools API", external: true },
    { href: "https://t.me/owner_veriftools", label: "Other question? Write to support!", external: true },
  ]

  const signatures = Array.from({ length: 12 }, (_, i) => i + 1)

  return (
    <>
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
            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/demo-OoBFoAETlnC8GSRnRzdwauYXMT2J68.mp4"
          />
        </section>
      </div>

      <section className="web-app__description content">
        <h2 className="homepage_title">Don&apos;t have a signature?</h2>
        <p>
          You can create it yourself by following this{" "}
          <Link href="/news/signature" style={{ color: "#ff8200" }}>guide</Link>, 
          or use these sample signatures:
        </p>
        <ul className="web-app__mygrid">
          {signatures.map((num) => (
            <li key={num}>
              <a href={`https://veriftools.fans/img/signatures/${num}.jpg`} download>
                <img 
                  src={`https://veriftools.fans/img/signatures/${num}.webp`} 
                  alt={`signature${num}`}
                  className="scale"
                  loading="lazy"
                  style={{ 
                    width: "80px", 
                    marginBottom: "10px", 
                    borderRadius: "5px" 
                  }}
                />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="web-app__description content">
        <h2>Contact Us</h2>
        <p>
          Need help? Write to{" "}
          <a href="https://t.me/owner_veriftools" target="_blank" rel="noopener noreferrer" style={{ color: "#ff8200" }}>
            support.
          </a>{" "}
          Join our{" "}
          <a href="https://t.me/owner_veriftools" target="_blank" rel="noopener noreferrer" style={{ color: "#ff8200" }}>
            Telegram channel
          </a>
          . There is always the latest information and news. In addition, we often hold draws! Subscribe!
        </p>
      </section>
    </>
  )
}
