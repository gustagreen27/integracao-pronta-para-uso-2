"use server"

import { revalidatePath } from "next/cache"
import { apiRequest, isAdmin } from "@/lib/auth/server"

async function assertAdmin() {
  const admin = await isAdmin()
  if (!admin) throw new Error("Not authorized")
}

export async function updateUser(id: string, formData: FormData) {
  await assertAdmin()
  const is_blocked = formData.get("is_blocked") === "on"
  const is_admin = formData.get("is_admin") === "on"

  // Update block status
  const { error: blockError } = await apiRequest(`/api/admin/users/${id}/block`, {
    method: "PUT",
    body: JSON.stringify({ is_blocked }),
  })
  if (blockError) throw new Error(blockError)

  // Update admin status
  const { error: adminError } = await apiRequest(`/api/admin/users/${id}/admin`, {
    method: "PUT",
    body: JSON.stringify({ is_admin }),
  })
  if (adminError) throw new Error(adminError)

  revalidatePath("/admin/users")
}

export async function adjustBalance(userId: string, amount: number, reason: string) {
  await assertAdmin()
  if (!Number.isFinite(amount) || amount === 0) throw new Error("Enter a valid, non-zero amount")

  const { error } = await apiRequest("/api/deposits/adjust-balance", {
    method: "POST",
    body: JSON.stringify({ user_id: userId, amount, reason }),
  })
  if (error) throw new Error(error)

  revalidatePath("/admin/users")
}

export async function deleteUser(id: string) {
  await assertAdmin()
  // Backend doesn't expose a DELETE /admin/users/:id endpoint yet.
  // This is a known gap - see migration report.
  throw new Error("User deletion is not yet supported by the new backend API")
}