"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

interface CartItem {
  id: number
  item_slug: string
  item_img: string | null
  price: number
  status: string
  created_at: string
}

interface CartContentProps {
  items: CartItem[]
  total: number
  userEmail: string
  lang?: string
}

export function CartContent({ items: initialItems, total: initialTotal, userEmail, lang = "en" }: CartContentProps) {
  const router = useRouter()
  const [items, setItems] = useState(initialItems)
  const [total, setTotal] = useState(initialTotal)
  const [loading, setLoading] = useState(false)

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch("/api/cart/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      })

      if (res.ok) {
        const deletedItem = items.find(item => item.id === id)
        setItems(items.filter(item => item.id !== id))
        if (deletedItem) {
          setTotal(total - (parseFloat(String(deletedItem.price)) || 0))
        }
      }
    } catch (e) {
      console.error("Error deleting item:", e)
    }
  }

  const handleBuy = async () => {
    if (items.length === 0) return
    setLoading(true)
    // TODO: Implement payment flow
    alert("Payment functionality coming soon!")
    setLoading(false)
  }

  const formatSlug = (slug: string) => {
    return slug
      .replace(/_/g, " ")
      .replace(/-/g, " ")
      .split(" ")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <h1 className="cart-title">Shopping Cart</h1>
        
        {items.length === 0 ? (
          <div className="cart-empty">
            <p>Your cart is empty</p>
            <a href={`/${lang}`} className="button green">
              Continue Shopping
            </a>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map((item) => (
                <div key={item.id} className="cart-item">
                  <div className="cart-item__image">
                    {item.item_img ? (
                      <img src={item.item_img} alt={item.item_slug} />
                    ) : (
                      <div className="cart-item__placeholder" />
                    )}
                  </div>
                  <div className="cart-item__info">
                    <h3 className="cart-item__name">{formatSlug(item.item_slug)}</h3>
                    <p className="cart-item__price">${parseFloat(String(item.price)).toFixed(2)}</p>
                  </div>
                  <button
                    type="button"
                    className="cart-item__delete"
                    onClick={() => handleDelete(item.id)}
                    title="Remove item"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="cart-summary__row">
                <span>Email:</span>
                <span>{userEmail}</span>
              </div>
              <div className="cart-summary__row cart-summary__total">
                <span>Total:</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <button
                type="button"
                className="button green cart-buy-btn"
                onClick={handleBuy}
                disabled={loading || items.length === 0}
              >
                {loading ? "Processing..." : "Buy Now"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
