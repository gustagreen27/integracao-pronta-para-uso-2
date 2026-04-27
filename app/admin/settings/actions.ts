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

export async function updateSettings(formData: FormData) {
  const supabase = await assertAdmin()
  const entries: { key: string; value: string }[] = []
  formData.forEach((value, key) => {
    if (key.startsWith("setting_")) {
      entries.push({ key: key.replace(/^setting_/, ""), value: String(value ?? "") })
    }
  })
  for (const entry of entries) {
    const { error } = await supabase
      .from("site_settings")
      .upsert({ key: entry.key, value: entry.value }, { onConflict: "key" })
    if (error) throw new Error(error.message)
  }
  revalidatePath("/admin/settings")
  revalidatePath("/")
}
