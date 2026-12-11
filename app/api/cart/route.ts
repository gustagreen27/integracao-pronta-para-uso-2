import { apiRequest } from "@/lib/auth/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const { data, error } = await apiRequest<{ items: unknown[] }>("/api/carts")

    if (error || !data) {
      return NextResponse.json({ items: [], total: 0 })
    }

    const items = data.items || []
    const total = items.reduce((sum: number, item: Record<string, unknown>) => sum + (parseFloat(String(item.price)) || 0), 0)

    return NextResponse.json({ items, total })
  } catch {
    return NextResponse.json({ items: [], total: 0 })
  }
}