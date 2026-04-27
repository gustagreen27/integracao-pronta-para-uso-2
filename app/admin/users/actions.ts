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
  return { supabase, adminId: user.id }
}

export async function updateUser(id: string, formData: FormData) {
  const { supabase } = await assertAdmin()
  const full_name = String(formData.get("full_name") ?? "").trim() || null
  const is_admin = formData.get("is_admin") === "on"
  const is_blocked = formData.get("is_blocked") === "on"
  const balance = Number(formData.get("balance") ?? 0)

  const { error } = await supabase
    .from("profiles")
    .update({ full_name, is_admin, is_blocked, balance })
    .eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/users")
}

export async function adjustBalance(userId: string, amount: number, reason: string) {
  const { supabase, adminId } = await assertAdmin()
  const { data: profile, error: pErr } = await supabase
    .from("profiles")
    .select("balance")
    .eq("id", userId)
    .single()
  if (pErr) throw new Error(pErr.message)
  const newBalance = Number(profile?.balance ?? 0) + amount
  const { error: uErr } = await supabase.from("profiles").update({ balance: newBalance }).eq("id", userId)
  if (uErr) throw new Error(uErr.message)
  await supabase.from("balance_transactions").insert({
    user_id: userId,
    amount,
    reason,
    created_by: adminId,
  })
  revalidatePath("/admin/users")
}

export async function deleteUser(id: string) {
  const { supabase } = await assertAdmin()
  const { error } = await supabase.from("profiles").delete().eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/users")
}
