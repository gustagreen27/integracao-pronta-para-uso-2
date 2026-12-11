"use server"

import { revalidatePath } from "next/cache"
import { apiRequest, isAdmin } from "@/lib/auth/server"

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
  const admin = await isAdmin()
  if (!admin) throw new Error("Not authorized")
}

export async function getBlogPostsAdmin() {
  await assertAdmin()

  const { data, error } = await apiRequest<{ data: any[]; total: number }>("/api/blog/admin/posts?limit=100")
  if (error) throw new Error(error)
  return data?.data ?? []
}

export async function getBlogCategoriesAdmin() {
  await assertAdmin()

  const { data, error } = await apiRequest<any[]>("/api/blog/categories")
  if (error) throw new Error(error)
  return data ?? []
}

export async function getBlogTagsAdmin() {
  // Backend doesn't expose an admin tags endpoint yet.
  // Return empty array as placeholder.
  await assertAdmin()
  return []
}

export async function createBlogPost(formData: FormData) {
  await assertAdmin()

  const title = String(formData.get("title") ?? "").trim()
  const slug = normalizeBlogSlug(String(formData.get("slug") ?? ""), title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""))
  const excerpt = String(formData.get("excerpt") ?? "").trim() || null
  const content = String(formData.get("content") ?? "").trim() || null
  const cover_image = String(formData.get("cover_image") ?? "").trim() || null
  const category_id = String(formData.get("category_id") ?? "").trim() || null
  const read_time = Number(formData.get("read_time") ?? 5)
  const published = formData.get("published") === "on"
  const featured = formData.get("featured") === "on"
  const meta_title = String(formData.get("meta_title") ?? "").trim() || null
  const meta_description = String(formData.get("meta_description") ?? "").trim() || null

  if (!title) throw new Error("Title required")

  const { error } = await apiRequest("/api/blog/admin/posts", {
    method: "POST",
    body: JSON.stringify({
      title,
      slug,
      excerpt,
      content,
      cover_image,
      category_id: category_id || null,
      read_time,
      published,
      featured,
      meta_title,
      meta_description,
    }),
  })

  if (error) throw new Error(error)

  revalidatePath("/admin/blog")
  revalidatePath("/blog")
}

export async function updateBlogPost(id: string, formData: FormData) {
  await assertAdmin()

  const title = String(formData.get("title") ?? "").trim()
  const excerpt = String(formData.get("excerpt") ?? "").trim() || null
  const content = String(formData.get("content") ?? "").trim() || null
  const cover_image = String(formData.get("cover_image") ?? "").trim() || null
  const category_id = String(formData.get("category_id") ?? "").trim() || null
  const read_time = Number(formData.get("read_time") ?? 5)
  const published = formData.get("published") === "on"
  const featured = formData.get("featured") === "on"
  const meta_title = String(formData.get("meta_title") ?? "").trim() || null
  const meta_description = String(formData.get("meta_description") ?? "").trim() || null

  const { error } = await apiRequest(`/api/blog/admin/posts/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      title,
      excerpt,
      content,
      cover_image,
      category_id: category_id || null,
      read_time,
      published,
      featured,
      meta_title,
      meta_description,
    }),
  })

  if (error) throw new Error(error)

  revalidatePath("/admin/blog")
  revalidatePath("/blog")
}

export async function deleteBlogPost(id: string) {
  await assertAdmin()

  const { error } = await apiRequest(`/api/blog/admin/posts/${id}`, {
    method: "DELETE",
  })

  if (error) throw new Error(error)

  revalidatePath("/admin/blog")
  revalidatePath("/blog")
}

export async function togglePublished(id: string, published: boolean) {
  await assertAdmin()

  const { error } = await apiRequest(`/api/blog/admin/posts/${id}`, {
    method: "PUT",
    body: JSON.stringify({ published }),
  })

  if (error) throw new Error(error)

  revalidatePath("/admin/blog")
  revalidatePath("/blog")
}

// Category actions - backend doesn't have admin category CRUD endpoints yet
export async function createBlogCategory(formData: FormData) {
  await assertAdmin()
  throw new Error("Blog category management is not yet supported by the new backend API")
}

export async function deleteBlogCategory(id: string) {
  await assertAdmin()
  throw new Error("Blog category management is not yet supported by the new backend API")
}

// Tag actions - backend doesn't have admin tag CRUD endpoints yet
export async function createBlogTag(formData: FormData) {
  await assertAdmin()
  throw new Error("Blog tag management is not yet supported by the new backend API")
}

export async function deleteBlogTag(id: string) {
  await assertAdmin()
  throw new Error("Blog tag management is not yet supported by the new backend API")
}