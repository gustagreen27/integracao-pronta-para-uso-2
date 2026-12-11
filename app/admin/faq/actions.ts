"use server"

import { revalidatePath } from "next/cache"
import { apiRequest, isAdmin } from "@/lib/auth/server"

async function assertAdmin() {
  const admin = await isAdmin()
  if (!admin) throw new Error("Not authorized")
}

export async function createFaq(formData: FormData) {
  await assertAdmin()
  const label = String(formData.get("label") ?? "").trim()
  const answer = String(formData.get("answer") ?? "").trim() || null
  const href = String(formData.get("href") ?? "").trim() || null
  const sort_order = Number(formData.get("sort_order") ?? 0)
  const is_active = formData.get("is_active") === "on"
  if (!label) throw new Error("Label required")

  const { error } = await apiRequest("/api/faq", {
    method: "POST",
    body: JSON.stringify({ label, answer, href, sort_order, is_active }),
  })
  if (error) throw new Error(error)

  revalidatePath("/admin/faq")
  revalidatePath("/")
}

export async function updateFaq(id: string, formData: FormData) {
  await assertAdmin()
  const label = String(formData.get("label") ?? "").trim()
  const answer = String(formData.get("answer") ?? "").trim() || null
  const href = String(formData.get("href") ?? "").trim() || null
  const sort_order = Number(formData.get("sort_order") ?? 0)
  const is_active = formData.get("is_active") === "on"

  const { error } = await apiRequest(`/api/faq/${id}`, {
    method: "PUT",
    body: JSON.stringify({ label, answer, href, sort_order, is_active }),
  })
  if (error) throw new Error(error)

  revalidatePath("/admin/faq")
  revalidatePath("/")
}

export async function deleteFaq(id: string) {
  await assertAdmin()

  const { error } = await apiRequest(`/api/faq/${id}`, {
    method: "DELETE",
  })
  if (error) throw new Error(error)

  revalidatePath("/admin/faq")
  revalidatePath("/")
}