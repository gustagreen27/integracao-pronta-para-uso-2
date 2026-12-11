"use server"

import { revalidatePath } from "next/cache"
import { apiRequest, isAdmin } from "@/lib/auth/server"

async function assertAdmin() {
  const admin = await isAdmin()
  if (!admin) throw new Error("Not authorized")
}

export async function createMenuItem(formData: FormData) {
  await assertAdmin()
  const name = String(formData.get("name") ?? "").trim()
  const parent_id = String(formData.get("parent_id") ?? "").trim() || null
  const icon = String(formData.get("icon") ?? "").trim() || null
  const href = String(formData.get("href") ?? "").trim() || null
  const sort_order = Number(formData.get("sort_order") ?? 0)
  const is_leaf = formData.get("is_leaf") === "on"
  const slug = String(formData.get("slug") ?? "").trim() || null

  if (!name) throw new Error("Name is required")

  const { error } = await apiRequest("/api/menu", {
    method: "POST",
    body: JSON.stringify({ parent_id, name, icon, href, sort_order, is_leaf, slug }),
  })
  if (error) throw new Error(error)

  revalidatePath("/admin/generators")
  revalidatePath("/")
}

export async function updateMenuItem(formData: FormData) {
  await assertAdmin()
  const id = String(formData.get("id") ?? "").trim()
  const name = String(formData.get("name") ?? "").trim()
  const parent_id = String(formData.get("parent_id") ?? "").trim() || null
  const icon = String(formData.get("icon") ?? "").trim() || null
  const href = String(formData.get("href") ?? "").trim() || null
  const sort_order = Number(formData.get("sort_order") ?? 0)
  const is_leaf = formData.get("is_leaf") === "on"
  const is_active = formData.get("is_active") === "on"

  if (!id || !name) throw new Error("ID and name are required")

  const { error } = await apiRequest(`/api/menu/${id}`, {
    method: "PUT",
    body: JSON.stringify({ parent_id, name, icon, href, sort_order, is_leaf, is_active }),
  })
  if (error) throw new Error(error)

  revalidatePath("/admin/generators")
  revalidatePath("/")
}

export async function deleteMenuItem(id: string) {
  await assertAdmin()

  const { error } = await apiRequest(`/api/menu/${id}`, {
    method: "DELETE",
  })
  if (error) throw new Error(error)

  revalidatePath("/admin/generators")
  revalidatePath("/")
}

export async function seedMenuItems() {
  await assertAdmin()
  // Seed functionality is not supported by the new backend API.
  // Menu items should be created individually via the UI or direct DB access.
  throw new Error("Bulk seed is not yet supported by the new backend API. Create items individually.")
}

export async function clearMenuItems() {
  await assertAdmin()
  // Backend doesn't expose a bulk delete endpoint.
  throw new Error("Bulk clear is not yet supported by the new backend API. Delete items individually.")
}