// Content Engine for Programmatic SEO
import { Locale } from "../i18n"
import { Keyword, KeywordCluster, getRelatedKeywords } from "./keywords"

export interface PageContent {
  title: string
  metaDescription: string
  h1: string
  h2Sections: Array<{ heading: string; content: string }>
  faqs: Array<{ question: string; answer: string }>
  ctaText: string
}

// CTR-optimized title templates by intent
const titleTemplates: Record<string, Record<Locale, string[]>> = {
  transactional: {
    en: [
      "{keyword} - Create in 2 Minutes | Verif Tools",
      "{keyword} Online - Fast & Easy | Verif Tools",
      "Best {keyword} - Instant Results | Verif Tools",
      "{keyword} - Professional Quality | Verif Tools",
    ],
    pt: [
      "{keyword} - Crie em 2 Minutos | Verif Tools",
      "{keyword} Online - Rápido e Fácil | Verif Tools",
      "Melhor {keyword} - Resultados Instantâneos | Verif Tools",
    ],
    es: [
      "{keyword} - Crea en 2 Minutos | Verif Tools",
      "{keyword} Online - Rápido y Fácil | Verif Tools",
      "Mejor {keyword} - Resultados Instantáneos | Verif Tools",
    ],
    ru: [
      "{keyword} - Создайте за 2 Минуты | Verif Tools",
      "{keyword} Онлайн - Быстро и Легко | Verif Tools",
    ],
    de: [
      "{keyword} - Erstellen in 2 Minuten | Verif Tools",
      "{keyword} Online - Schnell & Einfach | Verif Tools",
    ],
    fr: [
      "{keyword} - Créez en 2 Minutes | Verif Tools",
      "{keyword} en Ligne - Rapide et Facile | Verif Tools",
    ],
    it: [
      "{keyword} - Crea in 2 Minuti | Verif Tools",
      "{keyword} Online - Veloce e Facile | Verif Tools",
    ],
    zh: [
      "{keyword} - 2分钟创建 | Verif Tools",
      "{keyword} 在线生成 - 快速简单 | Verif Tools",
    ],
    ja: [
      "{keyword} - 2分で作成 | Verif Tools",
      "{keyword} オンライン - 簡単高速 | Verif Tools",
    ],
    ko: [
      "{keyword} - 2분 만에 생성 | Verif Tools",
      "{keyword} 온라인 - 빠르고 쉬운 | Verif Tools",
    ],
  },
  informational: {
    en: [
      "How to Create {keyword} - Complete Guide | Verif Tools",
      "{keyword} Guide - Step by Step Tutorial | Verif Tools",
      "Everything About {keyword} - Free Guide | Verif Tools",
    ],
    pt: [
      "Como Criar {keyword} - Guia Completo | Verif Tools",
      "Guia de {keyword} - Tutorial Passo a Passo | Verif Tools",
    ],
    es: [
      "Cómo Crear {keyword} - Guía Completa | Verif Tools",
      "Guía de {keyword} - Tutorial Paso a Paso | Verif Tools",
    ],
    ru: [
      "Как Создать {keyword} - Полное Руководство | Verif Tools",
    ],
    de: [
      "Wie man {keyword} Erstellt - Komplette Anleitung | Verif Tools",
    ],
    fr: [
      "Comment Créer {keyword} - Guide Complet | Verif Tools",
    ],
    it: [
      "Come Creare {keyword} - Guida Completa | Verif Tools",
    ],
    zh: [
      "如何创建 {keyword} - 完整指南 | Verif Tools",
    ],
    ja: [
      "{keyword}の作り方 - 完全ガイド | Verif Tools",
    ],
    ko: [
      "{keyword} 만드는 방법 - 완전 가이드 | Verif Tools",
    ],
  },
}

// Meta description templates
const metaDescriptionTemplates: Record<Locale, string[]> = {
  en: [
    "Create professional {keyword} in just 2 minutes with Verif Tools. High-quality results, instant download. Try our {keyword} tool now!",
    "Need a {keyword}? Verif Tools offers the fastest and most reliable {keyword} service. Create yours today in minutes!",
    "Professional {keyword} made easy. Verif Tools provides high-quality document generation. Start creating your {keyword} now!",
  ],
  pt: [
    "Crie {keyword} profissional em apenas 2 minutos com Verif Tools. Resultados de alta qualidade, download instantâneo. Experimente agora!",
    "Precisa de {keyword}? Verif Tools oferece o serviço mais rápido e confiável. Crie o seu hoje em minutos!",
  ],
  es: [
    "Crea {keyword} profesional en solo 2 minutos con Verif Tools. Resultados de alta calidad, descarga instantánea. ¡Pruébalo ahora!",
    "¿Necesitas un {keyword}? Verif Tools ofrece el servicio más rápido y confiable. ¡Crea el tuyo hoy en minutos!",
  ],
  ru: [
    "Создайте профессиональный {keyword} всего за 2 минуты с Verif Tools. Высокое качество, мгновенная загрузка. Попробуйте сейчас!",
  ],
  de: [
    "Erstellen Sie professionelle {keyword} in nur 2 Minuten mit Verif Tools. Hochwertige Ergebnisse, sofortiger Download. Jetzt testen!",
  ],
  fr: [
    "Créez des {keyword} professionnels en seulement 2 minutes avec Verif Tools. Résultats de haute qualité, téléchargement instantané.",
  ],
  it: [
    "Crea {keyword} professionale in soli 2 minuti con Verif Tools. Risultati di alta qualità, download istantaneo. Prova ora!",
  ],
  zh: [
    "使用 Verif Tools 在 2 分钟内创建专业的 {keyword}。高质量结果，即时下载。立即试用！",
  ],
  ja: [
    "Verif Toolsで2分で専門的な{keyword}を作成。高品質な結果、即時ダウンロード。今すぐお試しください！",
  ],
  ko: [
    "Verif Tools로 2분 만에 전문적인 {keyword}를 만드세요. 고품질 결과, 즉시 다운로드. 지금 시도하세요!",
  ],
}

// FAQ templates per cluster type
const faqTemplates: Record<string, Record<Locale, Array<{ q: string; a: string }>>> = {
  "passport-generator": {
    en: [
      { q: "How fast can I create a {keyword}?", a: "With Verif Tools, you can create your {keyword} in just 2 minutes. Our automated system processes your information instantly." },
      { q: "Is the {keyword} high quality?", a: "Yes, our {keyword} service produces high-resolution, professional-looking documents that meet standard specifications." },
      { q: "What information do I need for {keyword}?", a: "You'll need basic personal information including name, date of birth, and a photo. Our form guides you through each step." },
      { q: "Can I edit my {keyword} after creation?", a: "Yes, you can make changes and regenerate your document as needed. All your data is saved for easy modifications." },
      { q: "Is {keyword} safe to use?", a: "Verif Tools uses secure encryption and never stores sensitive data longer than necessary. Your privacy is our priority." },
    ],
    pt: [
      { q: "Quão rápido posso criar um {keyword}?", a: "Com Verif Tools, você pode criar seu {keyword} em apenas 2 minutos. Nosso sistema automatizado processa suas informações instantaneamente." },
      { q: "O {keyword} é de alta qualidade?", a: "Sim, nosso serviço de {keyword} produz documentos de alta resolução e aparência profissional." },
      { q: "Quais informações preciso para {keyword}?", a: "Você precisará de informações pessoais básicas, incluindo nome, data de nascimento e foto." },
    ],
    es: [
      { q: "¿Qué tan rápido puedo crear un {keyword}?", a: "Con Verif Tools, puedes crear tu {keyword} en solo 2 minutos. Nuestro sistema automatizado procesa tu información al instante." },
      { q: "¿Es el {keyword} de alta calidad?", a: "Sí, nuestro servicio de {keyword} produce documentos de alta resolución con apariencia profesional." },
    ],
    ru: [
      { q: "Как быстро я могу создать {keyword}?", a: "С Verif Tools вы можете создать свой {keyword} всего за 2 минуты." },
    ],
    de: [
      { q: "Wie schnell kann ich einen {keyword} erstellen?", a: "Mit Verif Tools können Sie Ihren {keyword} in nur 2 Minuten erstellen." },
    ],
    fr: [
      { q: "À quelle vitesse puis-je créer un {keyword}?", a: "Avec Verif Tools, vous pouvez créer votre {keyword} en seulement 2 minutes." },
    ],
    it: [
      { q: "Quanto velocemente posso creare un {keyword}?", a: "Con Verif Tools, puoi creare il tuo {keyword} in soli 2 minuti." },
    ],
    zh: [
      { q: "我可以多快创建一个 {keyword}?", a: "使用 Verif Tools，您可以在 2 分钟内创建您的 {keyword}。" },
    ],
    ja: [
      { q: "{keyword}をどれくらい早く作成できますか?", a: "Verif Toolsを使用すると、わずか2分で{keyword}を作成できます。" },
    ],
    ko: [
      { q: "{keyword}를 얼마나 빨리 만들 수 있나요?", a: "Verif Tools를 사용하면 단 2분 만에 {keyword}를 만들 수 있습니다." },
    ],
  },
  default: {
    en: [
      { q: "How does {keyword} work?", a: "Our {keyword} tool uses advanced technology to create professional documents. Simply enter your information and download instantly." },
      { q: "Is {keyword} free?", a: "Verif Tools offers competitive pricing for {keyword} services. Check our pricing page for current rates." },
      { q: "How long does {keyword} take?", a: "Most {keyword} documents are ready in under 2 minutes. Complex documents may take slightly longer." },
      { q: "Can I trust {keyword} quality?", a: "Yes, thousands of users trust Verif Tools for high-quality {keyword} generation. We guarantee professional results." },
    ],
    pt: [
      { q: "Como funciona o {keyword}?", a: "Nossa ferramenta de {keyword} usa tecnologia avançada para criar documentos profissionais." },
      { q: "O {keyword} é gratuito?", a: "Verif Tools oferece preços competitivos para serviços de {keyword}." },
    ],
    es: [
      { q: "¿Cómo funciona el {keyword}?", a: "Nuestra herramienta de {keyword} utiliza tecnología avanzada para crear documentos profesionales." },
    ],
    ru: [{ q: "Как работает {keyword}?", a: "Наш инструмент {keyword} использует передовые технологии." }],
    de: [{ q: "Wie funktioniert {keyword}?", a: "Unser {keyword}-Tool verwendet fortschrittliche Technologie." }],
    fr: [{ q: "Comment fonctionne {keyword}?", a: "Notre outil {keyword} utilise une technologie avancée." }],
    it: [{ q: "Come funziona {keyword}?", a: "Il nostro strumento {keyword} utilizza tecnologia avanzata." }],
    zh: [{ q: "{keyword} 如何工作?", a: "我们的 {keyword} 工具使用先进技术。" }],
    ja: [{ q: "{keyword}はどのように機能しますか?", a: "当社の{keyword}ツールは高度な技術を使用しています。" }],
    ko: [{ q: "{keyword}는 어떻게 작동하나요?", a: "당사의 {keyword} 도구는 고급 기술을 사용합니다." }],
  },
}

// H2 section content templates
const h2Templates: Record<Locale, Array<{ heading: string; content: string }>> = {
  en: [
    { heading: "Why Choose Our {keyword}", content: "Verif Tools provides the most reliable {keyword} service available online. With thousands of satisfied customers, our platform delivers professional-quality documents in minutes, not hours. Our advanced technology ensures every document meets the highest standards." },
    { heading: "How to Create {keyword}", content: "Creating your {keyword} is simple with Verif Tools. First, select your document type. Then, fill in the required information using our intuitive form. Finally, download your professional {keyword} instantly. The entire process takes just 2 minutes." },
    { heading: "Features of Our {keyword} Tool", content: "Our {keyword} generator includes: high-resolution output, customizable templates, instant download, secure processing, and 24/7 availability. We continuously update our templates to ensure authenticity and quality." },
    { heading: "{keyword} for Any Purpose", content: "Whether you need {keyword} for verification, testing, or creative projects, Verif Tools has you covered. Our versatile platform supports multiple document formats and customization options to meet your specific needs." },
  ],
  pt: [
    { heading: "Por Que Escolher Nosso {keyword}", content: "Verif Tools fornece o serviço de {keyword} mais confiável disponível online. Com milhares de clientes satisfeitos, nossa plataforma entrega documentos de qualidade profissional em minutos." },
    { heading: "Como Criar {keyword}", content: "Criar seu {keyword} é simples com Verif Tools. Primeiro, selecione o tipo de documento. Depois, preencha as informações necessárias. Por fim, baixe seu {keyword} profissional instantaneamente." },
  ],
  es: [
    { heading: "Por Qué Elegir Nuestro {keyword}", content: "Verif Tools proporciona el servicio de {keyword} más confiable disponible en línea. Con miles de clientes satisfechos, nuestra plataforma entrega documentos de calidad profesional en minutos." },
    { heading: "Cómo Crear {keyword}", content: "Crear tu {keyword} es simple con Verif Tools. Primero, selecciona el tipo de documento. Luego, completa la información requerida. Finalmente, descarga tu {keyword} profesional al instante." },
  ],
  ru: [
    { heading: "Почему Выбирают Наш {keyword}", content: "Verif Tools предоставляет самый надежный сервис {keyword}." },
    { heading: "Как Создать {keyword}", content: "Создать {keyword} просто с Verif Tools." },
  ],
  de: [
    { heading: "Warum Unser {keyword} Wählen", content: "Verif Tools bietet den zuverlässigsten {keyword}-Service." },
    { heading: "Wie Man {keyword} Erstellt", content: "Mit Verif Tools ist das Erstellen von {keyword} einfach." },
  ],
  fr: [
    { heading: "Pourquoi Choisir Notre {keyword}", content: "Verif Tools fournit le service {keyword} le plus fiable." },
    { heading: "Comment Créer {keyword}", content: "Créer votre {keyword} est simple avec Verif Tools." },
  ],
  it: [
    { heading: "Perché Scegliere Il Nostro {keyword}", content: "Verif Tools fornisce il servizio {keyword} più affidabile." },
    { heading: "Come Creare {keyword}", content: "Creare il tuo {keyword} è semplice con Verif Tools." },
  ],
  zh: [
    { heading: "为什么选择我们的 {keyword}", content: "Verif Tools 提供最可靠的 {keyword} 服务。" },
    { heading: "如何创建 {keyword}", content: "使用 Verif Tools 创建 {keyword} 非常简单。" },
  ],
  ja: [
    { heading: "なぜ当社の{keyword}を選ぶのか", content: "Verif Toolsは最も信頼性の高い{keyword}サービスを提供しています。" },
    { heading: "{keyword}の作成方法", content: "Verif Toolsで{keyword}を作成するのは簡単です。" },
  ],
  ko: [
    { heading: "왜 우리의 {keyword}를 선택해야 하나요", content: "Verif Tools는 가장 신뢰할 수 있는 {keyword} 서비스를 제공합니다." },
    { heading: "{keyword} 만드는 방법", content: "Verif Tools로 {keyword}를 만드는 것은 간단합니다." },
  ],
}

// CTA templates
const ctaTemplates: Record<Locale, string[]> = {
  en: ["Create Your {keyword} Now", "Get Started with {keyword}", "Try {keyword} Free"],
  pt: ["Crie Seu {keyword} Agora", "Comece com {keyword}", "Experimente {keyword} Grátis"],
  es: ["Crea Tu {keyword} Ahora", "Comienza con {keyword}", "Prueba {keyword} Gratis"],
  ru: ["Создайте {keyword} Сейчас", "Начните с {keyword}"],
  de: ["Erstellen Sie Jetzt {keyword}", "Starten Sie mit {keyword}"],
  fr: ["Créez Votre {keyword} Maintenant", "Commencez avec {keyword}"],
  it: ["Crea Il Tuo {keyword} Ora", "Inizia con {keyword}"],
  zh: ["立即创建 {keyword}", "开始使用 {keyword}"],
  ja: ["今すぐ{keyword}を作成", "{keyword}を始める"],
  ko: ["지금 {keyword} 만들기", "{keyword} 시작하기"],
}

// Generate unique content for a keyword page
export function generatePageContent(keyword: Keyword, cluster: KeywordCluster, locale: Locale): PageContent {
  const keywordTerm = capitalizeWords(keyword.term)
  
  // Select title template based on intent
  const intentTitles = titleTemplates[keyword.intent]?.[locale] || titleTemplates.transactional[locale] || titleTemplates.transactional.en
  const title = intentTitles[hashString(keyword.slug) % intentTitles.length].replace(/{keyword}/g, keywordTerm)
  
  // Select meta description
  const metaDescs = metaDescriptionTemplates[locale] || metaDescriptionTemplates.en
  const metaDescription = metaDescs[hashString(keyword.slug + "meta") % metaDescs.length].replace(/{keyword}/g, keywordTerm)
  
  // Generate H1
  const h1 = keywordTerm
  
  // Generate H2 sections
  const h2Temps = h2Templates[locale] || h2Templates.en
  const h2Sections = h2Temps.map((t) => ({
    heading: t.heading.replace(/{keyword}/g, keywordTerm),
    content: t.content.replace(/{keyword}/g, keywordTerm),
  }))
  
  // Generate FAQs
  const clusterFaqs = faqTemplates[cluster.id]?.[locale] || faqTemplates.default[locale] || faqTemplates.default.en
  const faqs = clusterFaqs.map((f) => ({
    question: f.q.replace(/{keyword}/g, keywordTerm),
    answer: f.a.replace(/{keyword}/g, keywordTerm),
  }))
  
  // Generate CTA
  const ctas = ctaTemplates[locale] || ctaTemplates.en
  const ctaText = ctas[hashString(keyword.slug + "cta") % ctas.length].replace(/{keyword}/g, keywordTerm)
  
  return {
    title,
    metaDescription,
    h1,
    h2Sections,
    faqs,
    ctaText,
  }
}

// Helper functions
function capitalizeWords(str: string): string {
  return str.replace(/\b\w/g, (l) => l.toUpperCase())
}

function hashString(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash
  }
  return Math.abs(hash)
}

// Generate internal links
export function generateInternalLinks(keyword: Keyword, locale: Locale): Array<{ text: string; href: string }> {
  const related = getRelatedKeywords(keyword.slug, 5)
  return related.map((k) => ({
    text: capitalizeWords(k.term),
    href: `/${locale}/${k.slug}`,
  }))
}
