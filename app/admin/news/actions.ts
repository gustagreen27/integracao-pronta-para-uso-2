"use server"

import { revalidatePath } from "next/cache"
import { apiRequest, isAdmin } from "@/lib/auth/server"

async function assertAdmin() {
  const admin = await isAdmin()
  if (!admin) throw new Error("Not authorized")
}

export async function createNews(formData: FormData) {
  await assertAdmin()
  const slug = String(formData.get("slug") ?? "").trim()
  const title = String(formData.get("title") ?? "").trim()
  const description = String(formData.get("description") ?? "").trim() || null
  const content = String(formData.get("content") ?? "").trim() || null
  const image_url = String(formData.get("image_url") ?? "").trim() || null
  const sort_order = Number(formData.get("sort_order") ?? 0)
  const published = formData.get("published") === "on"

  if (!slug || !title) throw new Error("Slug and title are required")

  const { error } = await apiRequest("/api/news", {
    method: "POST",
    body: JSON.stringify({ slug, title, description, content, image_url, sort_order, published }),
  })
  if (error) throw new Error(error)

  revalidatePath("/admin/news")
  revalidatePath("/")
}

export async function updateNews(id: string, formData: FormData) {
  await assertAdmin()
  const title = String(formData.get("title") ?? "").trim()
  const description = String(formData.get("description") ?? "").trim() || null
  const content = String(formData.get("content") ?? "").trim() || null
  const image_url = String(formData.get("image_url") ?? "").trim() || null
  const sort_order = Number(formData.get("sort_order") ?? 0)
  const published = formData.get("published") === "on"

  const { error } = await apiRequest(`/api/news/${id}`, {
    method: "PUT",
    body: JSON.stringify({ title, description, content, image_url, sort_order, published }),
  })
  if (error) throw new Error(error)

  revalidatePath("/admin/news")
  revalidatePath("/")
}

export async function deleteNews(id: string) {
  await assertAdmin()

  const { error } = await apiRequest(`/api/news/${id}`, {
    method: "DELETE",
  })
  if (error) throw new Error(error)

  revalidatePath("/admin/news")
  revalidatePath("/")
}