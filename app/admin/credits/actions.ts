"use server"

import { revalidatePath } from "next/cache"
import { apiRequest, isAdmin } from "@/lib/auth/server"

async function assertAdmin() {
  const admin = await isAdmin()
  if (!admin) throw new Error("Not authorized")
}

export async function addCredits(userId: string, amount: number, reason: string) {
  if (!userId) throw new Error("Select a user")
  if (!Number.isFinite(amount) || amount === 0) throw new Error("Enter a valid, non-zero amount")

  await assertAdmin()

  const { error } = await apiRequest("/api/deposits/adjust-balance", {
    method: "POST",
    body: JSON.stringify({ user_id: userId, amount, reason }),
  })
  if (error) throw new Error(error)

  revalidatePath("/admin/credits")
  revalidatePath("/admin/users")
}