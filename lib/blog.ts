import "server-only"

export type BlogPost = {
  id: string
  slug: string
  title: string
  excerpt: string | null
  content: string | null
  cover_image: string | null
  author_name: string
  author_avatar: string | null
  category_id: string | null
  published: boolean
  featured: boolean
  read_time: number
  views: number
  meta_title: string | null
  meta_description: string | null
  published_at: string | null
  created_at: string
  updated_at: string
  category?: BlogCategory | null
  tags?: BlogTag[]
}

export type BlogCategory = {
  id: string
  name: string
  slug: string
  description: string | null
  sort_order: number
  created_at: string
}

export type BlogTag = {
  id: string
  name: string
  slug: string
  created_at: string
}

function getApiUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || 'https://api.veriftools.info'
}

// Fetch all published posts
export async function getBlogPosts(options?: {
  limit?: number
  offset?: number
  categorySlug?: string
  tagSlug?: string
  featured?: boolean
}): Promise<BlogPost[]> {
  try {
    const params = new URLSearchParams()
    if (options?.limit) params.set('limit', String(options.limit))
    if (options?.offset) params.set('offset', String(options.offset))
    if (options?.categorySlug) params.set('category', options.categorySlug)
    if (options?.tagSlug) params.set('tag', options.tagSlug)
    if (options?.featured) params.set('featured', 'true')

    const qs = params.toString()
    const url = `${getApiUrl()}/api/blog/posts${qs ? `?${qs}` : ''}`

    const response = await fetch(url, { cache: 'no-store' })
    if (!response.ok) return []

    const data = await response.json()
    return Array.isArray(data) ? data : (data.posts || [])
  } catch {
    return []
  }
}

// Fetch single post by slug
export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const response = await fetch(`${getApiUrl()}/api/blog/posts/${slug}`, {
      cache: 'no-store',
    })
    if (!response.ok) return null
    return await response.json()
  } catch {
    return null
  }
}

// Fetch all categories
export async function getBlogCategories(): Promise<BlogCategory[]> {
  try {
    const response = await fetch(`${getApiUrl()}/api/blog/categories`, {
      cache: 'no-store',
    })
    if (!response.ok) return []
    const data = await response.json()
    return Array.isArray(data) ? data : (data.categories || [])
  } catch {
    return []
  }
}

// Fetch all tags
export async function getBlogTags(): Promise<BlogTag[]> {
  try {
    const response = await fetch(`${getApiUrl()}/api/blog/tags`, {
      cache: 'no-store',
    })
    if (!response.ok) return []
    const data = await response.json()
    return Array.isArray(data) ? data : (data.tags || [])
  } catch {
    return []
  }
}

// Get posts by tag
export async function getPostsByTag(tagSlug: string): Promise<BlogPost[]> {
  return getBlogPosts({ tagSlug })
}

// Get related posts
export async function getRelatedPosts(postId: string, categoryId: string | null, limit = 3): Promise<BlogPost[]> {
  try {
    const params = new URLSearchParams()
    params.set('exclude', postId)
    params.set('limit', String(limit))
    if (categoryId) params.set('category_id', categoryId)

    const response = await fetch(
      `${getApiUrl()}/api/blog/posts/related?${params.toString()}`,
      { cache: 'no-store' }
    )
    if (!response.ok) return []
    const data = await response.json()
    return Array.isArray(data) ? data : (data.posts || [])
  } catch {
    return []
  }
}

// Format date for display
export function formatBlogDate(dateString: string | null): string {
  if (!dateString) return ""

  const date = new Date(dateString)
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

// Get all post slugs for sitemap
export async function getAllBlogSlugs(): Promise<string[]> {
  try {
    const response = await fetch(`${getApiUrl()}/api/blog/slugs`, {
      cache: 'no-store',
    })
    if (!response.ok) return []
    const data = await response.json()
    return Array.isArray(data) ? data : (data.slugs || [])
  } catch {
    return []
  }
}