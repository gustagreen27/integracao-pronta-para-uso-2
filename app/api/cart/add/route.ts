import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 })
    }

    const body = await request.json()
    const { item_slug, item_img, price } = body

    if (!item_slug) {
      return NextResponse.json({ success: false, error: "item_slug is required" }, { status: 400 })
    }

    const { data, error } = await supabase
      .from("carts")
      .insert({
        user_id: user.id,
        item_slug,
        item_img: item_img || null,
        price: price || 0,
        status: "nopaid"
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (e) {
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 })
  }
}
