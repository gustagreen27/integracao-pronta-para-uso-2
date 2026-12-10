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
  // balance is intentionally NOT editable here: use adjustBalance (atomic + ledger).

  const { error } = await supabase
    .from("profiles")
    .update({ full_name, is_admin, is_blocked })
    .eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/users")
}

export async function adjustBalance(userId: string, amount: number, reason: string) {
  if (!Number.isFinite(amount) || amount === 0) throw new Error("Enter a valid, non-zero amount")
  const { supabase } = await assertAdmin()
  const { error } = await supabase.rpc("admin_adjust_balance", {
    p_user_id: userId,
    p_amount: amount,
    p_reason: reason,
  })
  if (error) throw new Error(error.message)
  revalidatePath("/admin/users")
}

export async function deleteUser(id: string) {
  const { supabase } = await assertAdmin()
  const { error } = await supabase.from("profiles").delete().eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/users")
}
