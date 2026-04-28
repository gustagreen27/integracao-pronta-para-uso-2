import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ items: [], total: 0 })
    }

    const { data, error } = await supabase
      .from("carts")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "nopaid")
      .order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json({ items: [], total: 0 })
    }

    const items = data || []
    const total = items.reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0)

    return NextResponse.json({ items, total })
  } catch {
    return NextResponse.json({ items: [], total: 0 })
  }
}
