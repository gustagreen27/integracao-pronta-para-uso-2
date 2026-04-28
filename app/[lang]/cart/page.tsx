import { createClient } from "@/lib/supabase/server"
import { CartContent } from "@/components/cart-content"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { getMenuTree } from "@/lib/menu"
import Link from "next/link"

export default async function CartPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const supabase = await createClient()
  const menuTree = await getMenuTree()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return (
      <div className="default" dir="ltr">
        <Header />
        <div
          itemScope
          itemType="https://schema.org/WebApplication"
          className="web-app main-content"
        >
          <Sidebar items={menuTree} />
          <main>
            <div className="cart">
              <div className="cart-stats">
                <div className="cart-stats__tab">
                  <div className="cart-stats__tab-cart active">
                    <p className="cart-stats__tab-cart__empty">
                      Please <Link href={`/${lang}`} style={{ color: 'var(--orange)' }}>log in</Link> to view your cart
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
        <footer itemScope itemType="https://schema.org/WPFooter">
          {" "}Verif Tools © 2020 - <span itemProp="copyrightYear">2026</span>
        </footer>
      </div>
    )
  }

  // Get unpaid items (cart)
  const { data: cartItems } = await supabase
    .from("carts")
    .select("*")
    .eq("user_id", user.id)
    .eq("status", "nopaid")
    .order("created_at", { ascending: false })

  // Get paid items (history)
  const { data: paidItems } = await supabase
    .from("carts")
    .select("*")
    .eq("user_id", user.id)
    .eq("status", "paid")
    .order("created_at", { ascending: false })

  // TODO: Get balance and referral info from user profile table
  const balance = 0
  const referralBalance = 0
  const referralCode = `veriftools.blog?gn=${user.id.substring(0, 12).toUpperCase()}`

  return (
    <div className="default" dir="ltr">
      <Header />
      <div
        itemScope
        itemType="https://schema.org/WebApplication"
        className="web-app main-content"
      >
        <Sidebar items={menuTree} />
        <CartContent 
          items={cartItems || []} 
          paidItems={paidItems || []}
          userEmail={user.email || ""} 
          balance={balance}
          referralBalance={referralBalance}
          referralCode={referralCode}
          lang={lang}
        />
      </div>
      <footer itemScope itemType="https://schema.org/WPFooter">
        {" "}Verif Tools © 2020 - <span itemProp="copyrightYear">2026</span>
      </footer>
    </div>
  )
}
