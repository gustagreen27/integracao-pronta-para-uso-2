"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

function normalizeBlogSlug(value: string, fallbackTitle = "") {
  const source = value.trim() || fallbackTitle
  return source
    .replace(/^https?:\/\/[^/]+/i, "")
    .replace(/^\/+/, "")
    .replace(/^(?:news|blog)\//i, "")
    .replace(/\/+$/, "")
    .trim()
}

async function assertAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")
  
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single()
  
  if (!profile?.is_admin) throw new Error("Not authorized")
  return supabase
}

export async function getBlogPostsAdmin() {
  const supabase = await assertAdmin()
  
  const { data, error } = await supabase
    .from("blog_posts")
    .select(`
      *,
      category:blog_categories(id, name, slug)
    `)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return data || []
}

export async function getBlogCategoriesAdmin() {
  const supabase = await assertAdmin()
  
  const { data, error } = await supabase
    .from("blog_categories")
    .select("*")
    .order("sort_order", { ascending: true })

  if (error) throw new Error(error.message)
  return data || []
}

export async function getBlogTagsAdmin() {
  const supabase = await assertAdmin()
  
  const { data, error } = await supabase
    .from("blog_tags")
    .select("*")
    .order("name", { ascending: true })

  if (error) throw new Error(error.message)
  return data || []
}

export async function createBlogPost(formData: FormData) {
  const supabase = await assertAdmin()
  
  const title = String(formData.get("title") ?? "").trim()
  const slug = normalizeBlogSlug(String(formData.get("slug") ?? ""), title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""))
  const excerpt = String(formData.get("excerpt") ?? "").trim() || null
  const content = String(formData.get("content") ?? "").trim() || null
  const cover_image = String(formData.get("cover_image") ?? "").trim() || null
  const category_id = String(formData.get("category_id") ?? "").trim() || null
  const author_name = String(formData.get("author_name") ?? "Verif Tools Team").trim()
  const read_time = Number(formData.get("read_time") ?? 5)
  const published = formData.get("published") === "on"
  const featured = formData.get("featured") === "on"
  const meta_title = String(formData.get("meta_title") ?? "").trim() || null
  const meta_description = String(formData.get("meta_description") ?? "").trim() || null

  if (!title) throw new Error("Title required")

  const { error } = await supabase.from("blog_posts").insert({
    title,
    slug,
    excerpt,
    content,
    cover_image,
    category_id: category_id || null,
    author_name,
    read_time,
    published,
    featured,
    meta_title,
    meta_description,
    published_at: published ? new Date().toISOString() : null,
  })

  if (error) throw new Error(error.message)
  
  revalidatePath("/admin/blog")
  revalidatePath("/blog")
}

export async function updateBlogPost(id: string, formData: FormData) {
  const supabase = await assertAdmin()
  
  const title = String(formData.get("title") ?? "").trim()
  const slug = normalizeBlogSlug(String(formData.get("slug") ?? ""), title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""))
  const excerpt = String(formData.get("excerpt") ?? "").trim() || null
  const content = String(formData.get("content") ?? "").trim() || null
  const cover_image = String(formData.get("cover_image") ?? "").trim() || null
  const category_id = String(formData.get("category_id") ?? "").trim() || null
  const author_name = String(formData.get("author_name") ?? "Verif Tools Team").trim()
  const read_time = Number(formData.get("read_time") ?? 5)
  const published = formData.get("published") === "on"
  const featured = formData.get("featured") === "on"
  const meta_title = String(formData.get("meta_title") ?? "").trim() || null
  const meta_description = String(formData.get("meta_description") ?? "").trim() || null

  // Get current post to check if publishing for first time
  const { data: currentPost } = await supabase
    .from("blog_posts")
    .select("published, published_at")
    .eq("id", id)
    .single()

  const published_at = published && !currentPost?.published_at 
    ? new Date().toISOString() 
    : currentPost?.published_at

  const { error } = await supabase
    .from("blog_posts")
    .update({
      title,
      slug,
      excerpt,
      content,
      cover_image,
      category_id: category_id || null,
      author_name,
      read_time,
      published,
      featured,
      meta_title,
      meta_description,
      published_at,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)

  if (error) throw new Error(error.message)
  
  revalidatePath("/admin/blog")
  revalidatePath("/blog")
}

export async function deleteBlogPost(id: string) {
  const supabase = await assertAdmin()
  
  const { error } = await supabase
    .from("blog_posts")
    .delete()
    .eq("id", id)

  if (error) throw new Error(error.message)
  
  revalidatePath("/admin/blog")
  revalidatePath("/blog")
}

export async function togglePublished(id: string, published: boolean) {
  const supabase = await assertAdmin()
  
  const { error } = await supabase
    .from("blog_posts")
    .update({ 
      published,
      published_at: published ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)

  if (error) throw new Error(error.message)
  
  revalidatePath("/admin/blog")
  revalidatePath("/blog")
}

// Category actions
export async function createBlogCategory(formData: FormData) {
  const supabase = await assertAdmin()
  
  const name = String(formData.get("name") ?? "").trim()
  const slug = String(formData.get("slug") ?? "").trim() || name.toLowerCase().replace(/\s+/g, "-")
  const description = String(formData.get("description") ?? "").trim() || null
  const sort_order = Number(formData.get("sort_order") ?? 0)

  if (!name) throw new Error("Name required")

  const { error } = await supabase.from("blog_categories").insert({
    name,
    slug,
    description,
    sort_order,
  })

  if (error) throw new Error(error.message)
  
  revalidatePath("/admin/blog")
}

export async function deleteBlogCategory(id: string) {
  const supabase = await assertAdmin()
  
  const { error } = await supabase
    .from("blog_categories")
    .delete()
    .eq("id", id)

  if (error) throw new Error(error.message)
  
  revalidatePath("/admin/blog")
}

// Tag actions
export async function createBlogTag(formData: FormData) {
  const supabase = await assertAdmin()
  
  const name = String(formData.get("name") ?? "").trim()
  const slug = String(formData.get("slug") ?? "").trim() || name.toLowerCase().replace(/\s+/g, "-")

  if (!name) throw new Error("Name required")

  const { error } = await supabase.from("blog_tags").insert({ name, slug })

  if (error) throw new Error(error.message)
  
  revalidatePath("/admin/blog")
}

export async function deleteBlogTag(id: string) {
  const supabase = await assertAdmin()
  
  const { error } = await supabase
    .from("blog_tags")
    .delete()
    .eq("id", id)

  if (error) throw new Error(error.message)
  
  revalidatePath("/admin/blog")
}
