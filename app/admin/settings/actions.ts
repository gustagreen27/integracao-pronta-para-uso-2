"use server"

import { revalidatePath } from "next/cache"
import { apiRequest, isAdmin } from "@/lib/auth/server"

async function assertAdmin() {
  const admin = await isAdmin()
  if (!admin) throw new Error("Not authorized")
}

export async function updateSettings(formData: FormData) {
  await assertAdmin()
  const entries: { key: string; value: string }[] = []
  formData.forEach((value, key) => {
    if (key.startsWith("setting_")) {
      entries.push({ key: key.replace(/^setting_/, ""), value: String(value ?? "") })
    }
  })
  // Payment credentials live only in environment variables (Coolify); never in the database.
  const BLOCKED = new Set(["nowpayments_api_key", "nowpayments_ipn_secret"])

  for (const entry of entries.filter(({ key }) => !BLOCKED.has(key))) {
    const { error } = await apiRequest(`/api/settings/${entry.key}`, {
      method: "PUT",
      body: JSON.stringify({ value: entry.value }),
    })
    if (error) throw new Error(error)
  }

  revalidatePath("/admin/settings")
  revalidatePath("/")
}