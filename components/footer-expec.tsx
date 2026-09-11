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

  const signatures = [
    { name: "15.jpg", url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/15-h7hNKYTJKsyaYWZ2PIbFKCVd3jBrwf.jpg" },
    { name: "12 (1).jpg", url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/12%20%281%29-3k5kq3eYuy3IqoftPSG3uWVxarHcRI.jpg" },
    { name: "3.jpg", url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/3-orzjwlfl0HuXNXiBCYwIFj2cacUJHa.jpg" },
    { name: "2.webp", url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/2-hyEvV0ZbjOyMBB7Sv2tKwDQwUhYhiU.webp" },
    { name: "5 (1).jpg", url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/5%20%281%29-aH6pKMvFB5EXGbggVnY27HOoW7GkB0.jpg" },
    { name: "10 (1).jpg", url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/10%20%281%29-ciExtZ2yWyBSkQo1JOQ3crHXd9wgqM.jpg" },
    { name: "9 (1).jpg", url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/9%20%281%29-3gie1DVKXxCsqCknh8iekDNBF88382.jpg" },
    { name: "7.jpg", url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/7-1s2YUgXBSqWwpYUXl5Tvo9i5DHg7sg.jpg" },
    { name: "13.jpg", url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/13-e2gwHmmWstISwibb2qOQlU5NMBFgPe.jpg" },
    { name: "11.jpg", url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/11-oazEuPY6wu63PddcJAhHwCXV598MQW.jpg" },
    { name: "6.jpg", url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/6-4G0KWEA4tF4HH2Fjt2FTcVkQ1D7qKg.jpg" },
    { name: "8 (1).jpg", url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/8%20%281%29-eVuvI3ULSZO0ePr7fW0C52fDCmO5Hc.jpg" },
    { name: "4 (1).jpg", url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/4%20%281%29-F331SmD2TF219xZIWUinLmAX2ashO3.jpg" },
    { name: "14.jpg", url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/14-vY2rWV3c29QAPFwhOEikgtobFo4F7P.jpg" },
  ]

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
          {signatures.map((signature) => (
            <li key={signature.name}>
              <a href={signature.url} download={signature.name}>
                <img 
                  src={signature.url} 
                  alt={`Signature ${signature.name}`}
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
