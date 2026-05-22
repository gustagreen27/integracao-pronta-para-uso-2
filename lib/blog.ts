import { createClient } from "@/lib/supabase/server"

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

// Fetch all published posts
export async function getBlogPosts(options?: {
  limit?: number
  offset?: number
  categorySlug?: string
  tagSlug?: string
  featured?: boolean
}): Promise<BlogPost[]> {
  const supabase = await createClient()
  
  let query = supabase
    .from("blog_posts")
    .select(`
      *,
      category:blog_categories(*)
    `)
    .eq("published", true)
    .order("published_at", { ascending: false })

  if (options?.featured) {
    query = query.eq("featured", true)
  }

  if (options?.categorySlug) {
    const { data: category } = await supabase
      .from("blog_categories")
      .select("id")
      .eq("slug", options.categorySlug)
      .single()
    
    if (category) {
      query = query.eq("category_id", category.id)
    }
  }

  if (options?.limit) {
    query = query.limit(options.limit)
  }

  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 10) - 1)
  }

  const { data, error } = await query

  if (error) {
    console.error("Error fetching blog posts:", error)
    return []
  }

  // Fetch tags for each post
  const postsWithTags = await Promise.all(
    (data || []).map(async (post) => {
      const { data: postTags } = await supabase
        .from("blog_post_tags")
        .select("tag_id")
        .eq("post_id", post.id)

      if (postTags && postTags.length > 0) {
        const tagIds = postTags.map((pt) => pt.tag_id)
        const { data: tags } = await supabase
          .from("blog_tags")
          .select("*")
          .in("id", tagIds)

        return { ...post, tags: tags || [] }
      }

      return { ...post, tags: [] }
    })
  )

  return postsWithTags
}

// Fetch single post by slug
export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const supabase = await createClient()

  const { data: post, error } = await supabase
    .from("blog_posts")
    .select(`
      *,
      category:blog_categories(*)
    `)
    .eq("slug", slug)
    .eq("published", true)
    .single()

  if (error || !post) {
    return null
  }

  // Fetch tags
  const { data: postTags } = await supabase
    .from("blog_post_tags")
    .select("tag_id")
    .eq("post_id", post.id)

  let tags: BlogTag[] = []
  if (postTags && postTags.length > 0) {
    const tagIds = postTags.map((pt) => pt.tag_id)
    const { data: tagData } = await supabase
      .from("blog_tags")
      .select("*")
      .in("id", tagIds)
    tags = tagData || []
  }

  // Increment views
  await supabase
    .from("blog_posts")
    .update({ views: (post.views || 0) + 1 })
    .eq("id", post.id)

  return { ...post, tags }
}

// Fetch all categories
export async function getBlogCategories(): Promise<BlogCategory[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("blog_categories")
    .select("*")
    .order("sort_order", { ascending: true })

  if (error) {
    console.error("Error fetching categories:", error)
    return []
  }

  return data || []
}

// Fetch all tags
export async function getBlogTags(): Promise<BlogTag[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("blog_tags")
    .select("*")
    .order("name", { ascending: true })

  if (error) {
    console.error("Error fetching tags:", error)
    return []
  }

  return data || []
}

// Get posts by tag
export async function getPostsByTag(tagSlug: string): Promise<BlogPost[]> {
  const supabase = await createClient()

  // Get tag ID
  const { data: tag } = await supabase
    .from("blog_tags")
    .select("id")
    .eq("slug", tagSlug)
    .single()

  if (!tag) return []

  // Get post IDs with this tag
  const { data: postTags } = await supabase
    .from("blog_post_tags")
    .select("post_id")
    .eq("tag_id", tag.id)

  if (!postTags || postTags.length === 0) return []

  const postIds = postTags.map((pt) => pt.post_id)

  // Get posts
  const { data: posts } = await supabase
    .from("blog_posts")
    .select(`
      *,
      category:blog_categories(*)
    `)
    .in("id", postIds)
    .eq("published", true)
    .order("published_at", { ascending: false })

  return posts || []
}

// Get related posts
export async function getRelatedPosts(postId: string, categoryId: string | null, limit = 3): Promise<BlogPost[]> {
  const supabase = await createClient()

  let query = supabase
    .from("blog_posts")
    .select(`
      *,
      category:blog_categories(*)
    `)
    .eq("published", true)
    .neq("id", postId)
    .limit(limit)

  if (categoryId) {
    query = query.eq("category_id", categoryId)
  }

  const { data } = await query.order("published_at", { ascending: false })

  return data || []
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
  const supabase = await createClient()

  const { data } = await supabase
    .from("blog_posts")
    .select("slug")
    .eq("published", true)

  return (data || []).map((p) => p.slug)
}
