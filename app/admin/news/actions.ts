"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

async function assertAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")
  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single()
  if (!profile?.is_admin) throw new Error("Not authorized")
  return supabase
}

export async function createNews(formData: FormData) {
  const supabase = await assertAdmin()
  const slug = String(formData.get("slug") ?? "").trim()
  const title = String(formData.get("title") ?? "").trim()
  const description = String(formData.get("description") ?? "").trim() || null
  const content = String(formData.get("content") ?? "").trim() || null
  const image_url = String(formData.get("image_url") ?? "").trim() || null
  const sort_order = Number(formData.get("sort_order") ?? 0)
  const published = formData.get("published") === "on"

  if (!slug || !title) throw new Error("Slug and title are required")
  const { error } = await supabase.from("news").insert({ slug, title, description, content, image_url, sort_order, published })
  if (error) throw new Error(error.message)
  revalidatePath("/admin/news")
  revalidatePath("/")
}

export async function updateNews(id: string, formData: FormData) {
  const supabase = await assertAdmin()
  const slug = String(formData.get("slug") ?? "").trim()
  const title = String(formData.get("title") ?? "").trim()
  const description = String(formData.get("description") ?? "").trim() || null
  const content = String(formData.get("content") ?? "").trim() || null
  const image_url = String(formData.get("image_url") ?? "").trim() || null
  const sort_order = Number(formData.get("sort_order") ?? 0)
  const published = formData.get("published") === "on"

  const { error } = await supabase
    .from("news")
    .update({ slug, title, description, content, image_url, sort_order, published })
    .eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/news")
  revalidatePath("/")
}

export async function deleteNews(id: string) {
  const supabase = await assertAdmin()
  const { error } = await supabase.from("news").delete().eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/news")
  revalidatePath("/")
}
