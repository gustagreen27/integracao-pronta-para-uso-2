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

export async function addCredits(userId: string, amount: number, reason: string) {
  if (!userId) throw new Error("Select a user")
  if (!Number.isFinite(amount) || amount === 0) throw new Error("Enter a valid, non-zero amount")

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

  const { error: iErr } = await supabase.from("balance_transactions").insert({
    user_id: userId,
    amount,
    reason: reason.trim() || (amount > 0 ? "Manual credit adjustment" : "Manual debit adjustment"),
    created_by: adminId,
  })
  if (iErr) throw new Error(iErr.message)

  revalidatePath("/admin/credits")
  revalidatePath("/admin/users")
}
