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

  const { supabase } = await assertAdmin()
  // Atomic: balance update + ledger entry in a single DB transaction.
  const { error } = await supabase.rpc("admin_adjust_balance", {
    p_user_id: userId,
    p_amount: amount,
    p_reason: reason,
  })
  if (error) throw new Error(error.message)

  revalidatePath("/admin/credits")
  revalidatePath("/admin/users")
}
