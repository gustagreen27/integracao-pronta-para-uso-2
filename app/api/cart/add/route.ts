import { apiRequest } from "@/lib/auth/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { item_slug, item_img, price } = body

    if (!item_slug) {
      return NextResponse.json({ success: false, error: "item_slug is required" }, { status: 400 })
    }

    const { data, error } = await apiRequest("/api/carts/items", {
      method: "POST",
      body: JSON.stringify({
        item_slug,
        item_img: item_img || null,
        price: price || 0,
      }),
    })

    if (error) {
      return NextResponse.json({ success: false, error }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch {
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 })
  }
}