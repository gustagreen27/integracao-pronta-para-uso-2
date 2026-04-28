"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { flattenMenuTree } from "@/lib/menu-flatten"
import { randomUUID } from "crypto"

async function assertAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    console.log("[v0] assertAdmin: no user")
    throw new Error("Not authenticated")
  }
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single()
  if (error) {
    console.log("[v0] assertAdmin profile error:", error.message)
    throw new Error("Profile not found")
  }
  if (!profile?.is_admin) {
    console.log("[v0] assertAdmin: not admin", user.id)
    throw new Error("Not authorized")
  }
  return supabase
}

export async function createMenuItem(formData: FormData) {
  const supabase = await assertAdmin()
  const name = String(formData.get("name") ?? "").trim()
  const parent_id = String(formData.get("parent_id") ?? "").trim() || null
  const icon = String(formData.get("icon") ?? "").trim() || null
  const href = String(formData.get("href") ?? "").trim() || null
  const sort_order = Number(formData.get("sort_order") ?? 0)
  const is_leaf = formData.get("is_leaf") === "on"
  const slug = String(formData.get("slug") ?? "").trim() || null

  if (!name) throw new Error("Name is required")

  // Gerar UUID automaticamente
  const id = randomUUID()

  const { error } = await supabase
    .from("menu_items")
    .insert({ id, parent_id, name, icon, href, sort_order, is_leaf, slug })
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

export async function seedMenuItems() {
  const supabase = await assertAdmin()
  // Seed agora é feito via importação HTML (seed-from-nav route)
  // Esta função mantida para compatibilidade mas usa array vazio
  const rows = flattenMenuTree([])
  console.log("[v0] seedMenuItems: total rows to insert:", rows.length)

  // Insere em chunks pequenos para evitar timeout
  const chunkSize = 100
  let inserted = 0
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize)
    const { error } = await supabase
      .from("menu_items")
      .upsert(chunk, { onConflict: "id" })
    if (error) {
      console.log("[v0] seedMenuItems chunk error:", error.message, "at offset", i)
      throw new Error(`Erro ao inserir chunk ${i}: ${error.message}`)
    }
    inserted += chunk.length
  }

  console.log("[v0] seedMenuItems: inserted", inserted)
  revalidatePath("/admin/generators")
  revalidatePath("/")
  return { inserted }
}

export async function clearMenuItems() {
  const supabase = await assertAdmin()
  // Delete only roots; cascade removes children
  const { error } = await supabase.from("menu_items").delete().is("parent_id", null)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/generators")
  revalidatePath("/")
}
