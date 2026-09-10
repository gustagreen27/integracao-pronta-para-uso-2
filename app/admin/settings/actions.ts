"use server"

import { revalidatePath } from "next/cache"
import { createAdminClient, createClient } from "@/lib/supabase/server"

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
  const paymentEntries = entries.filter(({ key }) =>
    key === "nowpayments_api_key" || key === "nowpayments_ipn_secret",
  )
  const publicEntries = entries.filter(({ key }) => !paymentEntries.some((entry) => entry.key === key))

  for (const entry of publicEntries) {
    const { error } = await supabase
      .from("site_settings")
      .upsert({ key: entry.key, value: entry.value }, { onConflict: "key" })
    if (error) throw new Error(error.message)
  }

  if (paymentEntries.length > 0) {
    const adminSupabase = createAdminClient()
    for (const entry of paymentEntries) {
      if (!entry.value.trim()) continue
      const { error } = await adminSupabase
        .from("settings")
        .upsert({ key: entry.key, value: entry.value.trim() }, { onConflict: "key" })
      if (error) throw new Error(error.message)
    }
  }

  revalidatePath("/admin/settings")
  revalidatePath("/")
}
