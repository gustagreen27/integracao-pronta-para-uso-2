"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { menuData, type MenuItem as MenuTreeNode } from "@/lib/menu-data"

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

type FlatRow = {
  id: string
  parent_id: string | null
  name: string
  icon: string | null
  href: string | null
  sort_order: number
  is_leaf: boolean
}

function flattenMenuTree(
  nodes: MenuTreeNode[],
  parentId: string | null = null,
  acc: FlatRow[] = [],
): FlatRow[] {
  nodes.forEach((node, index) => {
    const hasChildren = Array.isArray(node.children) && node.children.length > 0
    acc.push({
      id: node.id,
      parent_id: parentId,
      name: node.name,
      icon: node.icon ?? null,
      href: node.href ?? null,
      sort_order: index,
      is_leaf: !hasChildren,
    })
    if (hasChildren) {
      flattenMenuTree(node.children!, node.id, acc)
    }
  })
  return acc
}

export async function seedMenuItems() {
  const supabase = await assertAdmin()
  const rows = flattenMenuTree(menuData)

  // Insere em chunks para evitar payload muito grande
  const chunkSize = 200
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize)
    const { error } = await supabase
      .from("menu_items")
      .upsert(chunk, { onConflict: "id" })
    if (error) throw new Error(error.message)
  }

  revalidatePath("/admin/generators")
  revalidatePath("/")
  return { inserted: rows.length }
}

export async function clearMenuItems() {
  const supabase = await assertAdmin()
  // Delete only roots; cascade removes children
  const { error } = await supabase.from("menu_items").delete().is("parent_id", null)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/generators")
  revalidatePath("/")
}
