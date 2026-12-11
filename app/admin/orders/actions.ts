"use server"

import { revalidatePath } from "next/cache"
import { apiRequest, isAdmin } from "@/lib/auth/server"

async function assertAdmin() {
  const admin = await isAdmin()
  if (!admin) throw new Error("Not authorized")
}

export async function updateOrderStatus(id: string, status: string) {
  await assertAdmin()

  const { error } = await apiRequest(`/api/orders/${id}`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  })
  if (error) throw new Error(error)

  revalidatePath("/admin/orders")
}

export async function deleteOrder(id: string) {
  await assertAdmin()
  // Backend doesn't expose a DELETE /orders/:id endpoint yet.
  throw new Error("Order deletion is not yet supported by the new backend API")
}