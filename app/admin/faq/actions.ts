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

export async function createFaq(formData: FormData) {
  const supabase = await assertAdmin()
  const label = String(formData.get("label") ?? "").trim()
  const answer = String(formData.get("answer") ?? "").trim() || null
  const href = String(formData.get("href") ?? "").trim() || null
  const sort_order = Number(formData.get("sort_order") ?? 0)
  const is_active = formData.get("is_active") === "on"
  if (!label) throw new Error("Label required")
  const { error } = await supabase.from("faq_items").insert({ label, answer, href, sort_order, is_active })
  if (error) throw new Error(error.message)
  revalidatePath("/admin/faq")
  revalidatePath("/")
}

export async function updateFaq(id: string, formData: FormData) {
  const supabase = await assertAdmin()
  const label = String(formData.get("label") ?? "").trim()
  const answer = String(formData.get("answer") ?? "").trim() || null
  const href = String(formData.get("href") ?? "").trim() || null
  const sort_order = Number(formData.get("sort_order") ?? 0)
  const is_active = formData.get("is_active") === "on"
  const { error } = await supabase.from("faq_items").update({ label, answer, href, sort_order, is_active }).eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/faq")
  revalidatePath("/")
}

export async function deleteFaq(id: string) {
  const supabase = await assertAdmin()
  const { error } = await supabase.from("faq_items").delete().eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/faq")
  revalidatePath("/")
}
