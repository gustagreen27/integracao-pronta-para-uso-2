import { createClient } from "@/lib/supabase/server"
import { CartContent } from "@/components/cart-content"
import Link from "next/link"

export default async function CartPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return (
      <div className="cart-page">
        <div className="cart-container">
          <h1 className="cart-title">Shopping Cart</h1>
          <div className="cart-empty">
            <p>Please log in to view your cart</p>
            <Link href={`/${lang}`} className="button green">
              Go to Home
            </Link>
          </div>
        </div>
      </div>
    )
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
