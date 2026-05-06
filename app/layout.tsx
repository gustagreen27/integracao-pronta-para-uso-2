import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import Script from "next/script"
import { getOrganizationSchema, getWebSiteSchema } from "@/lib/schema"
import { BASE_URL, locales } from "@/lib/i18n"
import { searchEngineVerification } from "@/lib/seo/verification"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], display: "swap" })

// Generate alternate languages for metadata
const alternateLanguages: Record<string, string> = {}
for (const locale of locales) {
  alternateLanguages[locale] = `${BASE_URL}/${locale}/`
}
alternateLanguages["x-default"] = BASE_URL

export const metadata: Metadata = {
  title: "Fake Document Generator - Create ID Cards, Passports & Bank Statements | Verif Tools",
  description: "Verif Tools is a service for creating high-quality photos of ID documents. You can create passports, ID cards, driver's licenses, bills, and bank statements of different countries in just 2 minutes.",
  keywords: "verif tools, fake passport generator, ID card creator, driver license template, bank statement maker, utility bill generator",
  authors: [{ name: "Verif Tools" }],
  creator: "Verif Tools Team",
  publisher: "Verif Tools",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  // Search Engine Verification
  verification: {
    google: searchEngineVerification.google || undefined,
    yandex: searchEngineVerification.yandex || undefined,
    other: {
      "msvalidate.01": searchEngineVerification.bing || "",
      "baidu-site-verification": searchEngineVerification.baidu || "",
    },
  },
  alternates: {
    canonical: BASE_URL,
    languages: alternateLanguages,
  },
  openGraph: {
    type: "website",
    title: "Fake Document Generator - Create ID Cards, Passports & Bank Statements",
    description: "Verif Tools is a service for creating high-quality photos of ID documents. You can create passports, ID cards, driver's licenses, bills, and bank statements of different countries in just 2 minutes.",
    url: "https://veriftools.ch/",
    siteName: "Verif Tools",
    images: [{
      url: "https://veriftools.ch/img/og_preview.jpg",
      width: 1200,
      height: 630,
      alt: "Verif Tools - Professional fake document generator interface",
    }],
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Fake Document Generator - Verif Tools",
    description: "Verif Tools is a service for creating high-quality photos of ID documents. You can create passports, ID cards, driver's licenses, bills, and bank statements of different countries in just 2 minutes.",
    images: ["https://veriftools.ch/img/og_preview.jpg"],
    site: "@veriftools",
    creator: "@veriftools",
  },
    generator: 'v0.app'
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#ffffff",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" dir="ltr" className="bg-background">
      <head>
        <link rel="icon" href="/favicon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/favicon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        
        {/* Bootstrap Icons */}
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" />
        
        {/* Open Graph Image */}
        <meta property="og:image" content="/img/og_preview.jpg" />
        
        {/* PWA Meta Tags */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Verif Tools" />
        <meta name="application-name" content="Verif Tools" />
        <link rel="manifest" href="/manifest.json" />
        
        {/* XTracky Tracking (if configured) */}
        <script defer src="https://api.xtracky.com/scripts/sdk.js" data-token=""></script>
        
        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(getOrganizationSchema()),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(getWebSiteSchema()),
          }}
        />
      </head>
      <body className={inter.className} itemScope itemType="http://schema.org/WebPage">
        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-WVPKPK97SQ');
          `}
        </Script>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-WVPKPK97SQ"
          strategy="afterInteractive"
        />
        
        {/* Global window helpers (como no PHP header.php) */}
        <Script id="global-helpers" strategy="beforeInteractive">
          {`
            // Expose login state to client
            window.IS_LOGGED = false;
            window.USER_LOGGED_IN = false;
            window.isLoggedIn = function(){ return !!window.IS_LOGGED; };
            
            // Hide header on auth pages
            window.RG_NO_CHROME = false;
            window.RG_SKIP_BODY_PADDING = false;
            
            // Defensive fix for browser extensions
            (function(w){
              try {
                if (!w || !w.VSC) return;
                if (typeof w.VSC === 'object' && typeof w.VSC.inIframe !== 'function') {
                  w.VSC.inIframe = function(){
                    try { return w.self !== w.top; } catch(e){ return true; }
                  };
                }
              } catch (e) { /* noop */ }
            })(window);
            
            // Light theme (default)
          `}
        </Script>
        
        {children}
        <Analytics />
      </body>
    </html>
  )
}
