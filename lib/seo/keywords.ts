// Keyword Clustering Engine for Programmatic SEO
import { Locale, locales } from "../i18n"

export type SearchIntent = "transactional" | "informational" | "navigational"

export interface Keyword {
  term: string
  slug: string
  intent: SearchIntent
  volume?: number
  cluster: string
  variations: string[]
}

export interface KeywordCluster {
  id: string
  name: string
  primaryKeyword: string
  keywords: Keyword[]
  intent: SearchIntent
  relatedClusters: string[]
}

// Core keyword clusters for document generators
export const keywordClusters: Record<string, KeywordCluster> = {
  // Passport cluster
  "passport-generator": {
    id: "passport-generator",
    name: "Passport Generator",
    primaryKeyword: "fake passport generator",
    intent: "transactional",
    relatedClusters: ["id-card-generator", "driver-license-generator"],
    keywords: [
      { term: "fake passport generator", slug: "fake-passport-generator", intent: "transactional", cluster: "passport-generator", variations: ["passport maker", "passport creator", "generate fake passport"] },
      { term: "fake passport online", slug: "fake-passport-online", intent: "transactional", cluster: "passport-generator", variations: ["make passport online", "create passport online"] },
      { term: "passport template", slug: "passport-template", intent: "informational", cluster: "passport-generator", variations: ["passport psd", "passport mockup"] },
      { term: "us passport generator", slug: "us-passport-generator", intent: "transactional", cluster: "passport-generator", variations: ["american passport maker", "usa passport creator"] },
      { term: "uk passport generator", slug: "uk-passport-generator", intent: "transactional", cluster: "passport-generator", variations: ["british passport maker", "england passport creator"] },
      { term: "eu passport generator", slug: "eu-passport-generator", intent: "transactional", cluster: "passport-generator", variations: ["european passport maker", "europe passport creator"] },
      { term: "canadian passport generator", slug: "canadian-passport-generator", intent: "transactional", cluster: "passport-generator", variations: ["canada passport maker"] },
      { term: "australian passport generator", slug: "australian-passport-generator", intent: "transactional", cluster: "passport-generator", variations: ["australia passport maker"] },
    ],
  },
  
  // ID Card cluster
  "id-card-generator": {
    id: "id-card-generator",
    name: "ID Card Generator",
    primaryKeyword: "fake id generator",
    intent: "transactional",
    relatedClusters: ["passport-generator", "driver-license-generator"],
    keywords: [
      { term: "fake id generator", slug: "fake-id-generator", intent: "transactional", cluster: "id-card-generator", variations: ["id maker", "id card creator", "generate fake id"] },
      { term: "fake id card online", slug: "fake-id-card-online", intent: "transactional", cluster: "id-card-generator", variations: ["make id online", "create id card online"] },
      { term: "id card template", slug: "id-card-template", intent: "informational", cluster: "id-card-generator", variations: ["id card psd", "id card mockup"] },
      { term: "us id card generator", slug: "us-id-card-generator", intent: "transactional", cluster: "id-card-generator", variations: ["american id maker", "usa id creator"] },
      { term: "national id generator", slug: "national-id-generator", intent: "transactional", cluster: "id-card-generator", variations: ["national id maker"] },
      { term: "student id generator", slug: "student-id-generator", intent: "transactional", cluster: "id-card-generator", variations: ["student card maker", "college id creator"] },
      { term: "employee id generator", slug: "employee-id-generator", intent: "transactional", cluster: "id-card-generator", variations: ["work id maker", "corporate id creator"] },
    ],
  },
  
  // Driver License cluster
  "driver-license-generator": {
    id: "driver-license-generator",
    name: "Driver License Generator",
    primaryKeyword: "fake driver license generator",
    intent: "transactional",
    relatedClusters: ["passport-generator", "id-card-generator"],
    keywords: [
      { term: "fake driver license generator", slug: "fake-driver-license-generator", intent: "transactional", cluster: "driver-license-generator", variations: ["driving license maker", "license creator"] },
      { term: "driver license template", slug: "driver-license-template", intent: "informational", cluster: "driver-license-generator", variations: ["license psd", "driving license mockup"] },
      { term: "us driver license generator", slug: "us-driver-license-generator", intent: "transactional", cluster: "driver-license-generator", variations: ["american license maker", "usa dmv id"] },
      { term: "california driver license", slug: "california-driver-license-generator", intent: "transactional", cluster: "driver-license-generator", variations: ["ca license maker", "california dmv"] },
      { term: "texas driver license", slug: "texas-driver-license-generator", intent: "transactional", cluster: "driver-license-generator", variations: ["tx license maker", "texas dmv"] },
      { term: "international driving permit", slug: "international-driving-permit-generator", intent: "transactional", cluster: "driver-license-generator", variations: ["idp generator", "international license"] },
    ],
  },
  
  // Bank Statement cluster
  "bank-statement-generator": {
    id: "bank-statement-generator",
    name: "Bank Statement Generator",
    primaryKeyword: "fake bank statement generator",
    intent: "transactional",
    relatedClusters: ["utility-bill-generator", "pay-stub-generator"],
    keywords: [
      { term: "fake bank statement generator", slug: "fake-bank-statement-generator", intent: "transactional", cluster: "bank-statement-generator", variations: ["bank statement maker", "statement creator"] },
      { term: "bank statement template", slug: "bank-statement-template", intent: "informational", cluster: "bank-statement-generator", variations: ["bank statement psd", "statement mockup"] },
      { term: "chase bank statement", slug: "chase-bank-statement-generator", intent: "transactional", cluster: "bank-statement-generator", variations: ["chase statement maker"] },
      { term: "bank of america statement", slug: "bank-of-america-statement-generator", intent: "transactional", cluster: "bank-statement-generator", variations: ["boa statement maker", "bofa statement"] },
      { term: "wells fargo statement", slug: "wells-fargo-statement-generator", intent: "transactional", cluster: "bank-statement-generator", variations: ["wells fargo bank statement"] },
      { term: "citibank statement", slug: "citibank-statement-generator", intent: "transactional", cluster: "bank-statement-generator", variations: ["citi statement maker"] },
      { term: "paypal statement", slug: "paypal-statement-generator", intent: "transactional", cluster: "bank-statement-generator", variations: ["paypal bank statement"] },
    ],
  },
  
  // Utility Bill cluster
  "utility-bill-generator": {
    id: "utility-bill-generator",
    name: "Utility Bill Generator",
    primaryKeyword: "fake utility bill generator",
    intent: "transactional",
    relatedClusters: ["bank-statement-generator", "proof-of-address-generator"],
    keywords: [
      { term: "fake utility bill generator", slug: "fake-utility-bill-generator", intent: "transactional", cluster: "utility-bill-generator", variations: ["utility bill maker", "bill creator"] },
      { term: "utility bill template", slug: "utility-bill-template", intent: "informational", cluster: "utility-bill-generator", variations: ["utility bill psd"] },
      { term: "electric bill generator", slug: "electric-bill-generator", intent: "transactional", cluster: "utility-bill-generator", variations: ["electricity bill maker", "power bill"] },
      { term: "water bill generator", slug: "water-bill-generator", intent: "transactional", cluster: "utility-bill-generator", variations: ["water bill maker"] },
      { term: "gas bill generator", slug: "gas-bill-generator", intent: "transactional", cluster: "utility-bill-generator", variations: ["gas bill maker"] },
      { term: "phone bill generator", slug: "phone-bill-generator", intent: "transactional", cluster: "utility-bill-generator", variations: ["mobile bill maker", "cell phone bill"] },
      { term: "internet bill generator", slug: "internet-bill-generator", intent: "transactional", cluster: "utility-bill-generator", variations: ["wifi bill maker", "broadband bill"] },
    ],
  },
  
  // Pay Stub cluster
  "pay-stub-generator": {
    id: "pay-stub-generator",
    name: "Pay Stub Generator",
    primaryKeyword: "fake pay stub generator",
    intent: "transactional",
    relatedClusters: ["bank-statement-generator", "tax-document-generator"],
    keywords: [
      { term: "fake pay stub generator", slug: "fake-pay-stub-generator", intent: "transactional", cluster: "pay-stub-generator", variations: ["pay stub maker", "paycheck creator"] },
      { term: "pay stub template", slug: "pay-stub-template", intent: "informational", cluster: "pay-stub-generator", variations: ["pay stub psd", "paycheck mockup"] },
      { term: "adp pay stub", slug: "adp-pay-stub-generator", intent: "transactional", cluster: "pay-stub-generator", variations: ["adp paycheck maker"] },
      { term: "quickbooks pay stub", slug: "quickbooks-pay-stub-generator", intent: "transactional", cluster: "pay-stub-generator", variations: ["quickbooks paycheck"] },
      { term: "w2 generator", slug: "w2-generator", intent: "transactional", cluster: "pay-stub-generator", variations: ["w2 form maker", "w2 creator"] },
    ],
  },
  
  // Proof of Address cluster
  "proof-of-address-generator": {
    id: "proof-of-address-generator",
    name: "Proof of Address Generator",
    primaryKeyword: "proof of address generator",
    intent: "transactional",
    relatedClusters: ["utility-bill-generator", "bank-statement-generator"],
    keywords: [
      { term: "proof of address generator", slug: "proof-of-address-generator", intent: "transactional", cluster: "proof-of-address-generator", variations: ["poa maker", "address proof creator"] },
      { term: "proof of residence", slug: "proof-of-residence-generator", intent: "transactional", cluster: "proof-of-address-generator", variations: ["residence proof maker"] },
      { term: "address verification", slug: "address-verification-document", intent: "informational", cluster: "proof-of-address-generator", variations: ["address proof document"] },
    ],
  },
  
  // SSN Card cluster
  "ssn-card-generator": {
    id: "ssn-card-generator",
    name: "SSN Card Generator",
    primaryKeyword: "fake ssn card generator",
    intent: "transactional",
    relatedClusters: ["id-card-generator", "tax-document-generator"],
    keywords: [
      { term: "fake ssn card generator", slug: "fake-ssn-card-generator", intent: "transactional", cluster: "ssn-card-generator", variations: ["ssn maker", "social security card creator"] },
      { term: "ssn card template", slug: "ssn-card-template", intent: "informational", cluster: "ssn-card-generator", variations: ["ssn psd", "social security mockup"] },
      { term: "social security number generator", slug: "social-security-number-generator", intent: "informational", cluster: "ssn-card-generator", variations: ["ssn generator", "random ssn"] },
    ],
  },
}

// Get all keywords as flat array
export function getAllKeywords(): Keyword[] {
  const keywords: Keyword[] = []
  for (const cluster of Object.values(keywordClusters)) {
    keywords.push(...cluster.keywords)
  }
  return keywords
}

// Get keyword by slug
export function getKeywordBySlug(slug: string): Keyword | undefined {
  for (const cluster of Object.values(keywordClusters)) {
    const keyword = cluster.keywords.find((k) => k.slug === slug)
    if (keyword) return keyword
  }
  return undefined
}

// Get cluster by keyword slug
export function getClusterByKeywordSlug(slug: string): KeywordCluster | undefined {
  for (const cluster of Object.values(keywordClusters)) {
    if (cluster.keywords.some((k) => k.slug === slug)) {
      return cluster
    }
  }
  return undefined
}

// Get related keywords for internal linking
export function getRelatedKeywords(slug: string, limit: number = 5): Keyword[] {
  const cluster = getClusterByKeywordSlug(slug)
  if (!cluster) return []
  
  const related: Keyword[] = []
  
  // Add keywords from same cluster (excluding current)
  const sameCluster = cluster.keywords.filter((k) => k.slug !== slug)
  related.push(...sameCluster.slice(0, Math.ceil(limit / 2)))
  
  // Add keywords from related clusters
  for (const relatedClusterId of cluster.relatedClusters) {
    const relatedCluster = keywordClusters[relatedClusterId]
    if (relatedCluster) {
      related.push(...relatedCluster.keywords.slice(0, 2))
    }
    if (related.length >= limit) break
  }
  
  return related.slice(0, limit)
}

// Generate all possible slugs for static generation
export function getAllKeywordSlugs(): string[] {
  return getAllKeywords().map((k) => k.slug)
}
