import { apiRequest } from "@/lib/auth/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const { data, error } = await apiRequest<{ count: number }>("/api/carts/count")

    if (error || !data) {
      return NextResponse.json({ count: 0 })
    }

    return NextResponse.json({ count: data.count || 0 })
  } catch {
    return NextResponse.json({ count: 0 })
  }
}