import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { CartContent } from "@/components/cart-content"

export default async function CartPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/${lang}`)
  }

  const { data: items } = await supabase
    .from("carts")
    .select("*")
    .eq("user_id", user.id)
    .eq("status", "nopaid")
    .order("created_at", { ascending: false })

  const cartItems = items || []
  const total = cartItems.reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0)

  return <CartContent items={cartItems} total={total} userEmail={user.email || ""} lang={lang} />
}
