import { getUser, getTokenFromCookie } from "@/lib/auth/server"
import { CartContent } from "@/components/cart-content"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { getMenuTree } from "@/lib/menu"
import Link from "next/link"

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.veriftools.info'

export default async function CartPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const menuTree = await getMenuTree()
  const user = await getUser()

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

  // Fetch cart items from backend
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let cartItems: any[] = []
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let paidItems: any[] = []
  const token = await getTokenFromCookie()

  try {
    // Get unpaid items (cart)
    const cartResponse = await fetch(`${apiUrl}/api/carts`, {
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      cache: 'no-store',
    })
    if (cartResponse.ok) {
      const cartData = await cartResponse.json()
      cartItems = cartData.items || cartData || []
    }

    // Get paid items (history)
    const historyResponse = await fetch(`${apiUrl}/api/carts?status=paid`, {
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      cache: 'no-store',
    })
    if (historyResponse.ok) {
      const historyData = await historyResponse.json()
      paidItems = historyData.items || historyData || []
    }
  } catch (error) {
    console.error(`[cart/${lang}] Failed to fetch cart data:`, error)
  }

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
          items={cartItems}
          paidItems={paidItems}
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