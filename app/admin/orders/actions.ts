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

export async function updateOrderStatus(id: string, status: string) {
  const supabase = await assertAdmin()
  const { error } = await supabase.from("orders").update({ status }).eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/orders")
}

export async function deleteOrder(id: string) {
  const supabase = await assertAdmin()
  const { error } = await supabase.from("orders").delete().eq("id", id)
  if (error) throw new Error(error.message)
  revalidatePath("/admin/orders")
}
