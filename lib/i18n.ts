// Internationalization Configuration - Global SEO Support
export const locales = [
  "en", "pt", "es", "ru", "de", "fr", "it", "zh", "ja", "ko",
  "ar", "hi", "tr", "pl", "nl", "vi", "th", "id", "sv", "cs"
] as const
export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = "en"

export const localeNames: Record<Locale, string> = {
  en: "English",
  pt: "Português",
  es: "Español",
  ru: "Русский",
  de: "Deutsch",
  fr: "Français",
  it: "Italiano",
  zh: "中文",
  ja: "日本語",
  ko: "한국어",
  ar: "العربية",
  hi: "हिन्दी",
  tr: "Türkçe",
  pl: "Polski",
  nl: "Nederlands",
  vi: "Tiếng Việt",
  th: "ไทย",
  id: "Bahasa Indonesia",
  sv: "Svenska",
  cs: "Čeština",
}

export const localeRegions: Record<Locale, string> = {
  en: "en_US",
  pt: "pt_BR",
  es: "es_ES",
  ru: "ru_RU",
  de: "de_DE",
  fr: "fr_FR",
  it: "it_IT",
  zh: "zh_CN",
  ja: "ja_JP",
  ko: "ko_KR",
  ar: "ar_SA",
  hi: "hi_IN",
  tr: "tr_TR",
  pl: "pl_PL",
  nl: "nl_NL",
  vi: "vi_VN",
  th: "th_TH",
  id: "id_ID",
  sv: "sv_SE",
  cs: "cs_CZ",
}

// RTL languages
export const rtlLocales: Locale[] = ["ar"]

export function isRtlLocale(locale: Locale): boolean {
  return rtlLocales.includes(locale)
}

export const BASE_URL = "https://veriftools.ch"

// SEO Metadata per locale
export const seoMetadata: Record<Locale, {
  title: string
  description: string
  keywords: string
}> = {
  en: {
    title: "Fake Document Generator - Create ID Cards, Passports & Bank Statements | Verif Tools",
    description: "Verif Tools is a service for creating high-quality photos of ID documents. Create passports, ID cards, driver's licenses, bills, and bank statements in just 2 minutes.",
    keywords: "verif tools, fake passport generator, ID card creator, driver license template, bank statement maker, utility bill generator",
  },
  pt: {
    title: "Gerador de Documentos Falsos - Crie RG, Passaportes e Extratos Bancários | Verif Tools",
    description: "Verif Tools é um serviço para criar fotos de alta qualidade de documentos de identidade. Crie passaportes, RG, CNH, contas e extratos bancários em apenas 2 minutos.",
    keywords: "verif tools, gerador de passaporte falso, criador de RG, modelo de CNH, gerador de extrato bancário, gerador de conta de luz",
  },
  es: {
    title: "Generador de Documentos Falsos - Crea DNI, Pasaportes y Extractos Bancarios | Verif Tools",
    description: "Verif Tools es un servicio para crear fotos de alta calidad de documentos de identidad. Crea pasaportes, DNI, licencias de conducir, facturas y extractos bancarios en solo 2 minutos.",
    keywords: "verif tools, generador de pasaporte falso, creador de DNI, plantilla de licencia de conducir, generador de extracto bancario",
  },
  ru: {
    title: "Генератор Поддельных Документов - Создание Паспортов, ID Карт и Банковских Выписок | Verif Tools",
    description: "Verif Tools - сервис для создания высококачественных фото документов. Создавайте паспорта, ID карты, водительские права, счета и банковские выписки всего за 2 минуты.",
    keywords: "verif tools, генератор поддельных паспортов, создание ID карт, шаблон водительских прав, генератор банковских выписок",
  },
  de: {
    title: "Fake-Dokumentengenerator - Erstellen Sie Ausweise, Pässe & Kontoauszüge | Verif Tools",
    description: "Verif Tools ist ein Service zur Erstellung hochwertiger Fotos von Ausweisdokumenten. Erstellen Sie Pässe, Ausweise, Führerscheine, Rechnungen und Kontoauszüge in nur 2 Minuten.",
    keywords: "verif tools, gefälschter Passgenerator, Ausweisersteller, Führerscheinvorlage, Kontoauszug Generator",
  },
  fr: {
    title: "Générateur de Faux Documents - Créez des Cartes d'Identité, Passeports & Relevés Bancaires | Verif Tools",
    description: "Verif Tools est un service pour créer des photos de haute qualité de documents d'identité. Créez des passeports, cartes d'identité, permis de conduire, factures et relevés bancaires en seulement 2 minutes.",
    keywords: "verif tools, générateur de faux passeport, créateur de carte d'identité, modèle de permis de conduire, générateur de relevé bancaire",
  },
  it: {
    title: "Generatore di Documenti Falsi - Crea Carte d'Identità, Passaporti e Estratti Conto | Verif Tools",
    description: "Verif Tools è un servizio per creare foto di alta qualità di documenti d'identità. Crea passaporti, carte d'identità, patenti, bollette ed estratti conto in soli 2 minuti.",
    keywords: "verif tools, generatore di passaporto falso, creatore di carta d'identità, modello di patente, generatore di estratto conto",
  },
  zh: {
    title: "假证件生成器 - 创建身份证、护照和银行对账单 | Verif Tools",
    description: "Verif Tools 是一项创建高质量身份证件照片的服务。只需 2 分钟即可创建护照、身份证、驾驶执照、账单和银行对账单。",
    keywords: "verif tools, 假护照生成器, 身份证创建器, 驾驶执照模板, 银行对账单生成器",
  },
  ja: {
    title: "偽造書類ジェネレーター - IDカード、パスポート、銀行明細書を作成 | Verif Tools",
    description: "Verif Toolsは、高品質の身分証明書写真を作成するサービスです。パスポート、IDカード、運転免許証、請求書、銀行明細書をわずか2分で作成できます。",
    keywords: "verif tools, 偽パスポートジェネレーター, IDカード作成, 運転免許証テンプレート, 銀行明細書ジェネレーター",
  },
  ko: {
    title: "가짜 문서 생성기 - ID 카드, 여권 및 은행 명세서 생성 | Verif Tools",
    description: "Verif Tools는 고품질 신분증 사진을 생성하는 서비스입니다. 단 2분 만에 여권, ID 카드, 운전면허증, 청구서 및 은행 명세서를 생성할 수 있습니다.",
    keywords: "verif tools, 가짜 여권 생성기, ID 카드 생성기, 운전면허증 템플릿, 은행 명세서 생성기",
  },
  ar: {
    title: "مولد المستندات المزيفة - إنشاء بطاقات الهوية وجوازات السفر وكشوف الحسابات البنكية | Verif Tools",
    description: "Verif Tools هي خدمة لإنشاء صور عالية الجودة لوثائق الهوية. قم بإنشاء جوازات السفر وبطاقات الهوية ورخص القيادة والفواتير وكشوف الحسابات البنكية في دقيقتين فقط.",
    keywords: "verif tools, مولد جواز سفر مزيف, منشئ بطاقة هوية, قالب رخصة قيادة, مولد كشف حساب بنكي",
  },
  hi: {
    title: "फर्जी दस्तावेज़ जनरेटर - आईडी कार्ड, पासपोर्ट और बैंक स्टेटमेंट बनाएं | Verif Tools",
    description: "Verif Tools उच्च गुणवत्ता वाले आईडी दस्तावेज़ों की तस्वीरें बनाने की सेवा है। केवल 2 मिनट में पासपोर्ट, आईडी कार्ड, ड्राइविंग लाइसेंस, बिल और बैंक स्टेटमेंट बनाएं।",
    keywords: "verif tools, फर्जी पासपोर्ट जनरेटर, आईडी कार्ड निर्माता, ड्राइविंग लाइसेंस टेम्पलेट, बैंक स्टेटमेंट जनरेटर",
  },
  tr: {
    title: "Sahte Belge Oluşturucu - Kimlik Kartları, Pasaportlar ve Banka Hesap Özetleri | Verif Tools",
    description: "Verif Tools, yüksek kaliteli kimlik belgesi fotoğrafları oluşturma hizmetidir. Sadece 2 dakikada pasaport, kimlik kartı, ehliyet, fatura ve banka hesap özeti oluşturun.",
    keywords: "verif tools, sahte pasaport oluşturucu, kimlik kartı oluşturucu, ehliyet şablonu, banka hesap özeti oluşturucu",
  },
  pl: {
    title: "Generator Fałszywych Dokumentów - Twórz Dowody, Paszporty i Wyciągi Bankowe | Verif Tools",
    description: "Verif Tools to usługa tworzenia wysokiej jakości zdjęć dokumentów tożsamości. Twórz paszporty, dowody osobiste, prawa jazdy, rachunki i wyciągi bankowe w zaledwie 2 minuty.",
    keywords: "verif tools, generator fałszywych paszportów, kreator dowodów, szablon prawa jazdy, generator wyciągów bankowych",
  },
  nl: {
    title: "Valse Documentengenerator - Maak ID-kaarten, Paspoorten & Bankafschriften | Verif Tools",
    description: "Verif Tools is een dienst voor het maken van hoogwaardige foto's van identiteitsdocumenten. Maak paspoorten, ID-kaarten, rijbewijzen, rekeningen en bankafschriften in slechts 2 minuten.",
    keywords: "verif tools, valse paspoort generator, ID-kaart maker, rijbewijs sjabloon, bankafschrift generator",
  },
  vi: {
    title: "Trình Tạo Tài Liệu Giả - Tạo Thẻ CMND, Hộ Chiếu & Sao Kê Ngân Hàng | Verif Tools",
    description: "Verif Tools là dịch vụ tạo ảnh tài liệu nhận dạng chất lượng cao. Tạo hộ chiếu, thẻ CMND, bằng lái xe, hóa đơn và sao kê ngân hàng chỉ trong 2 phút.",
    keywords: "verif tools, trình tạo hộ chiếu giả, tạo thẻ CMND, mẫu bằng lái xe, trình tạo sao kê ngân hàng",
  },
  th: {
    title: "เครื่องมือสร้างเอกสารปลอม - สร้างบัตรประชาชน หนังสือเดินทาง และใบแจ้งยอดธนาคาร | Verif Tools",
    description: "Verif Tools เป็นบริการสร้างภาพเอกสารประจำตัวคุณภาพสูง สร้างหนังสือเดินทาง บัตรประชาชน ใบขับขี่ ใบเรียกเก็บเงิน และใบแจ้งยอดธนาคารได้ภายใน 2 นาที",
    keywords: "verif tools, เครื่องมือสร้างหนังสือเดินทางปลอม, สร้างบัตรประชาชน, แม่แบบใบขับขี่, เครื่องมือสร้างใบแจ้งยอดธนาคาร",
  },
  id: {
    title: "Generator Dokumen Palsu - Buat KTP, Paspor & Rekening Koran | Verif Tools",
    description: "Verif Tools adalah layanan untuk membuat foto dokumen identitas berkualitas tinggi. Buat paspor, KTP, SIM, tagihan, dan rekening koran hanya dalam 2 menit.",
    keywords: "verif tools, generator paspor palsu, pembuat KTP, template SIM, generator rekening koran",
  },
  sv: {
    title: "Falsk Dokumentgenerator - Skapa ID-kort, Pass & Kontoutdrag | Verif Tools",
    description: "Verif Tools är en tjänst för att skapa högkvalitativa foton av ID-dokument. Skapa pass, ID-kort, körkort, räkningar och kontoutdrag på bara 2 minuter.",
    keywords: "verif tools, falsk passgenerator, ID-kort skapare, körkortsmall, kontoutdragsgenerator",
  },
  cs: {
    title: "Generátor Falešných Dokumentů - Vytvořte Občanky, Pasy a Bankovní Výpisy | Verif Tools",
    description: "Verif Tools je služba pro vytváření vysoce kvalitních fotografií identifikačních dokumentů. Vytvořte pasy, občanské průkazy, řidičské průkazy, účty a bankovní výpisy za pouhé 2 minuty.",
    keywords: "verif tools, generátor falešných pasů, tvůrce občanek, šablona řidičského průkazu, generátor bankovních výpisů",
  },
}

export function isValidLocale(locale: string): locale is Locale {
  return locales.includes(locale as Locale)
}

export function getAlternateLanguages(): Record<string, string> {
  const alternates: Record<string, string> = {
    "x-default": BASE_URL,
  }
  
  for (const locale of locales) {
    alternates[locale] = `${BASE_URL}/${locale}/`
  }
  
  return alternates
}

export function getHrefLangTags(currentPath: string = ""): Array<{ rel: string; hreflang: string; href: string }> {
  const cleanPath = currentPath.replace(/^\/[a-z]{2}(?:\/|$)/, "/")
  
  const tags = locales.map((locale) => ({
    rel: "alternate",
    hreflang: locale,
    href: `${BASE_URL}/${locale}${cleanPath}`,
  }))
  
  tags.push({
    rel: "alternate",
    hreflang: "x-default",
    href: `${BASE_URL}${cleanPath}`,
  })
  
  return tags
}
