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

export async function createMenuItem(formData: FormData) {
  const supabase = await assertAdmin()
  const id = String(formData.get("id") ?? "").trim()
  const name = String(formData.get("name") ?? "").trim()
  const parent_id = String(formData.get("parent_id") ?? "").trim() || null
  const icon = String(formData.get("icon") ?? "").trim() || null
  const href = String(formData.get("href") ?? "").trim() || null
  const sort_order = Number(formData.get("sort_order") ?? 0)
  const is_leaf = formData.get("is_leaf") === "on"

  if (!id || !name) throw new Error("ID and name are required")

  const { error } = await supabase
    .from("menu_items")
    .insert({ id, parent_id, name, icon, href, sort_order, is_leaf })
  if (error) throw new Error(error.message)
  revalidatePath("/admin/generators")
  revalidatePath("/")
}

export async function updateMenuItem(formData: FormData) {
  const supabase = await assertAdmin()
  const id = String(formData.get("id") ?? "").trim()
  const name = String(formData.get("name") ?? "").trim()
  const parent_id = String(formData.get("parent_id") ?? "").trim() || null
  const icon = String(formData.get("icon") ?? "").trim() || null
  const href = String(formData.get("href") ?? "").trim() || null
  const sort_order = Number(formData.get("sort_order") ?? 0)
  const is_leaf = formData.get("is_leaf") === "on"
  const is_active = formData.get("is_active") === "on"

  if (!id || !name) throw new Error("ID and name are required")

  const { error } = await supabase
    .from("menu_items")
    .update({ parent_id, name, icon, href, sort_order, is_leaf, is_active })
    .eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/generators")
  revalidatePath("/")
}

export async function deleteMenuItem(id: string) {
  const supabase = await assertAdmin()
  const { error } = await supabase.from("menu_items").delete().eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/generators")
  revalidatePath("/")
}
