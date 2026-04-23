const newsItems = [
  {
    title: "Backgrounds for passports",
    description: "Here you can see all the available backgrounds for creating passports. Choose the number of the background you like and use it when creating images.",
    href: "/en/news/passport_backgrounds",
  },
  {
    title: "Backgrounds for ID cards, Drivers's Licences and Residence Permits",
    description: "Background №1\nBackground №2\nBackground №3\nBackground №4\nBackground №5\nBackground №6",
    href: "/en/news/backgrounds",
  },
  {
    title: "How to get proof of address without bills",
    description: "Are you in need of proof of address for a specific purpose, but don't have any bills or official documents in your name?",
    href: "/en/news/how-to-get-proof-of--address-without-bills",
  },
  {
    title: "How to create document on Verif Tools?",
    description: "So, this is a quick guide that will tell you how to use our service. First, let's look at how our service can be useful. Surely you often need photos of documents for your absolutely honest purpose.",
    href: "/en/news/how-to-use-veriftools",
  },
  {
    title: "How to top up balance on Verif Tools",
    description: "Step 1: First of all, in order to top up your balance, you need to register or log in to our website. It's very easy – just login and password!",
    href: "/en/news/balance",
  },
  {
    title: "How to make signature?",
    description: "Step 1: First of all, you need to draw a signature on paper. IMPORTANT: the sheet should be white, and the signature must be created in black pen.",
    href: "/en/news/signature",
  },
  {
    title: "How to print and make selfie?",
    description: "A small tutorial on how to print document and create a selfie with a document using our service.",
    href: "/en/news/how-to-make-selfie",
  },
  {
    title: "Something went wrong! How can I solve this problem?",
    description: "How do I get a photo without a watermark? How to use the site, you can find out in this article.",
    href: "/en/news/error-helper",
  },
  {
    title: "How to remove the traces of Photoshop and clean the metadata?",
    description: "To clean the EXIF on your photo generated on our website, we offer a recommendation from our team. This requires Facebook.",
    href: "/en/news/how-to-clean-exif",
  },
  {
    title: "How make money on Verif Tools? Referral program guide.",
    description: "We released a long-awaited referral system. Now you can not only use our service to create high-quality images, but you can also earn money by promoting and advertising our site.",
    href: "/en/news/referral-system-guide",
  },
  {
    title: "AI Only ID documents bypass KYC verification",
    description: 'Allegedly, a website named "Only" and "VerifTools" is purportedly churning out highly authentic-looking IDs through the use of artificial intelligence.',
    href: "/en/news/only-ai",
  },
  {
    title: "Only",
    description: 'How to access the site? How to try this? A noteworthy development has emerged whereby a website is leveraging "neural networks" to fabricate counterfeit digital IDs.',
    href: "/en/news/only",
  },
  {
    title: "How to generate passport from any country. Verif Tools is Revolution in the KYC Landscape",
    description: "In our increasingly digitized world, technological advancements have undeniably enhanced many aspects of our lives.",
    href: "/en/news/how_to_generate__passport_from_any_country",
  },
  {
    title: "US Driver's License generator. How to create Driver's License.",
    description: "In today's digital world, where online identification and identity verification are becoming increasingly vital, hackers and fraudsters are finding new ways to bypass the system.",
    href: "/en/news/us-drivers-licnese-generator",
  },
  {
    title: "US passport generator. USA passport online",
    description: "In today's era, where technology plays a pivotal role in our daily lives, a new, significantly serious threat to security and personal identification has emerged.",
    href: "/en/news/us-passport-generator--usa-passport-online",
  },
  {
    title: "IDGod ID",
    description: "With the emergence of Verif Tools, creating high-quality documents has become even easier. Fast, reliable, efficient - that's how you can describe this innovative service.",
    href: "/en/news/id-god--id",
  },
  {
    title: "How to create a good ID. Document Creation Service in the Digital Age",
    description: "Verif Tools is a revolutionary online service that offers advanced capabilities for generating high-quality images of various documents, including passports, with exceptional detail and accuracy.",
    href: "/en/news/-id",
  },
  {
    title: "Driving licence generator - make dl online - Verif Tools",
    description: "At a time of constant digital innovation, digital realm often provides solutions to real-life challenges once thought insurmountable.",
    href: "/en/news/driving-licence-generator",
  },
  {
    title: "Mass document generation using Excel",
    description: "We are pleased to introduce a new way to mass-generate documents using Excel. This is an easy way to use our API for mass document generation.",
    href: "/en/news/exel-mass-generation",
  },
]

const faqItems = [
  { label: "How to create document on Verif Tools?", href: "/news/how-to-use-veriftools" },
  { label: "Typical problems with generating images", href: "/news/error-helper" },
  { label: "How to top up balance on Verif Tools?", href: "/news/balance" },
  { label: "How to create signature?", href: "/news/signature" },
  { label: "How to remove Photoshop traces from photos?", href: "/news/how-to-clean-exif" },
  { label: "Referral program guide", href: "/news/referral-system-guide" },
  { label: "How to print document and make selfie?", href: "/news/how-to-make-selfie/" },
  { label: "Verif Tools API", href: "https://api.veriftools.com/api/schema/swagger-ui/" },
  { label: "Other question? Write to support!", href: "https://t.me/veriftools_martin" },
]

export function MainContent() {
  return (
    <div className="home">
      <div className="home-block">
        <h1 className="homepage_title">What is Verif Tools?</h1>
        <p>Verif Tools is a service for creating high-quality photos of ID documents.</p>
        <p>
          You can create passports, ID cards, driver&apos;s licenses, bills, and bank statements of different
          countries in just 2 minutes.
        </p>
        <br />
        <p>
          Legal usage of the service is your responsibility. By using the service, you must be aware of the local,
          state and federal laws in your jurisdiction and take sole responsibility for your actions.
        </p>
      </div>

      <section className="home-block">
        <h2 className="homepage_title">Contact Us</h2>
        <p>
          Need help? Write to{" "}
          <a href="https://t.me/veriftools_martin/">support.</a>{" "}
          Join our{" "}
          <a href="https://t.me/veriftools_updates">Telegram channel</a>.{" "}
          There is always the latest information and news. In addition, we often hold draws! Subscribe!{" "}
        </p>
      </section>

      <section className="home-block faq">
        <h2 className="homepage_title">F.A.Q.</h2>
        <ul>
          {faqItems.map((item) => (
            <li key={item.href}>
              <a href={item.href} style={{ color: "#ff8200" }}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-block">
        <h2 className="homepage_title">Our News</h2>
        <div className="home-news">
          {newsItems.map((item) => (
            <article key={item.href} className="article-card">
              <header>
                <h3 className="article-card__title">
                  <a href={item.href}>{item.title}</a>
                </h3>
              </header>
              <div className="article-card__description">
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
