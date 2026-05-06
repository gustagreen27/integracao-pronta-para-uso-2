"use client"

import { useState, useEffect } from "react"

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
  paidItems: CartItem[]
  userEmail: string
  balance: number
  referralBalance: number
  referralCode: string
  lang?: string
}

function formatDate(dateStr: string) {
  const dt = new Date(dateStr)
  const months = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May.', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.']
  const month = months[dt.getMonth()]
  const day = dt.getDate()
  const year = dt.getFullYear()
  const hours = dt.getHours() % 12 || 12
  const minutes = dt.getMinutes().toString().padStart(2, '0')
  const ampm = dt.getHours() >= 12 ? 'pm' : 'am'
  return `${month} ${day}, ${year} ${hours}:${minutes} ${ampm}`
}

function formatDatePrefix(dateStr: string) {
  const dt = new Date(dateStr)
  const months = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May.', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.']
  return `${months[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}`
}

function formatTime(dateStr: string) {
  const dt = new Date(dateStr)
  const hours = dt.getHours() % 12 || 12
  const minutes = dt.getMinutes().toString().padStart(2, '0')
  const ampm = dt.getHours() >= 12 ? 'pm' : 'am'
  return `${hours}:${minutes} ${ampm}`
}

function formatItemName(slug: string) {
  return slug.split(/[_-]/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
}

export function CartContent({ items, paidItems, userEmail, balance, referralBalance, referralCode }: CartContentProps) {
  const [activeTab, setActiveTab] = useState<'cart' | 'history'>('cart')
  const [cartItems, setCartItems] = useState(items)
  const [historyItems, setHistoryItems] = useState(paidItems)
  const [isDeleting, setIsDeleting] = useState<number | null>(null)
  const [isBuying, setIsBuying] = useState<number | null>(null)
  const [showTopupModal, setShowTopupModal] = useState(false)
  const [topupAmount, setTopupAmount] = useState('')
  const [topupMethod, setTopupMethod] = useState('bitcoin')
  const [topupMethodLabel, setTopupMethodLabel] = useState('Bitcoin, Litecoin')
  const [showPaymentOptions, setShowPaymentOptions] = useState(false)
  
  const paymentOptions = [
    { value: 'bitcoin', label: 'Bitcoin, Litecoin' },
    { value: 'bitcart_usdt', label: 'Tether USDT (TRC20)' },
    { value: 'Solana', label: 'Solana (SOL)' },
  ]

  // Set scroll position CSS variable for modal positioning
  useEffect(() => {
    const updateScrollY = () => {
      document.documentElement.style.setProperty('--scroll-y', `${window.scrollY}px`)
    }
    window.addEventListener('scroll', updateScrollY)
    updateScrollY()
    return () => window.removeEventListener('scroll', updateScrollY)
  }, [])

  const handleDelete = async (id: number) => {
    setIsDeleting(id)
    try {
      const res = await fetch("/api/cart/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })
      if (res.ok) {
        setCartItems(cartItems.filter(item => item.id !== id))
        setHistoryItems(historyItems.filter(item => item.id !== id))
      }
    } catch (e) {
      console.error(e)
    }
    setIsDeleting(null)
  }

  const handleBuy = async (id: number) => {
    setIsBuying(id)
    // TODO: Implement buy logic with payment modal
    setTimeout(() => setIsBuying(null), 1000)
  }

  return (
    <main>
      <div className="cart">
        {/* Balance Section */}
        <div className="cart-balance">
          <div className="cart-balance__balance">
            <div>
              <span className="label">Balance:</span>
              <span className="money">$ {balance.toFixed(2)}</span>
            </div>
            <button 
              type="button" 
              className="button green"
              onClick={() => setShowTopupModal(true)}
            >
              Top up
            </button>
          </div>
          <div className="cart-balance__referral">
            <div className="cart-balance__referral-top">
              <div className="cart-balance__referral-top__link">{referralCode}</div>
              <p>10%</p>
            </div>
            <div className="cart-balance__referral-bottom">
              <div>
                <span className="label">Referral balance:</span>
                <span className="money">$ {referralBalance.toFixed(2)}</span>
              </div>
              <button type="button" className="button green">Withdraw</button>
            </div>
          </div>
        </div>

        {/* Stats/Tabs Section */}
        <div className="cart-stats">
          <div className="cart-stats__steps">
            <div className="cart-stats__steps-left">
              <div 
                className={`cart-stats__steps-left step${activeTab === 'cart' ? ' active' : ''}`}
                onClick={() => setActiveTab('cart')}
              >
                Cart
              </div>
              <div 
                className={`cart-stats__steps-left step${activeTab === 'history' ? ' active' : ''}`}
                onClick={() => setActiveTab('history')}
              >
                History
              </div>
            </div>
            <div className="cart-stats__steps-right">
              <div className="cart-stats__steps-right__step">Referrals</div>
            </div>
          </div>

          <div className="cart-stats__tab">
            {/* Cart Tab */}
            <div className={`cart-stats__tab-cart${activeTab === 'cart' ? ' active' : ''}`}>
              {cartItems.length === 0 ? (
                <p className="cart-stats__tab-cart__empty">Your cart is empty :(</p>
              ) : (
                <table className="cart-table">
                  <thead>
                    <tr className="table-header">
                      <th>Photo</th>
                      <th>Item</th>
                      <th>Date</th>
                      <th>Price</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cartItems.map((item) => (
                      <tr key={item.id} data-id={item.id}>
                        <td>
                          {item.item_img && (
                            <img 
                              src={item.item_img} 
                              alt={item.item_slug}
                              style={{ maxWidth: 64, maxHeight: 64, objectFit: 'cover' }}
                            />
                          )}
                        </td>
                        <td>{formatItemName(item.item_slug)}</td>
                        <td>{formatDate(item.created_at)}</td>
                        <td>$ {Number(item.price).toFixed(2)}</td>
                        <td>
                          <button 
                            className="buy" 
                            data-id={item.id}
                            onClick={() => handleBuy(item.id)}
                            disabled={isBuying === item.id}
                          >
                            {isBuying === item.id ? '...' : 'Buy'}
                          </button>
                          <div 
                            className="delete" 
                            data-id={item.id}
                            onClick={() => handleDelete(item.id)}
                            style={{ opacity: isDeleting === item.id ? 0.5 : 1 }}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-trash-2">
                              <path d="M3 6h18m-2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-6 5v6m4-6v6"></path>
                            </svg>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* History Tab */}
            <div className={`cart-stats__tab-history${activeTab === 'history' ? ' active' : ''}${historyItems.length === 0 ? ' empty' : ''}`}>
              {historyItems.length === 0 ? (
                <p className="cart-stats__tab-cart__empty">Your history is empty :(</p>
              ) : (
                <table className="history-table">
                  <thead>
                    <tr className="table-header">
                      <th>Photo</th>
                      <th>Item</th>
                      <th>Date</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyItems.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <img 
                            src={item.item_img || `https://via.placeholder.com/150x150/0066cc/white?text=${encodeURIComponent(formatItemName(item.item_slug).substring(0, 20))}`}
                            style={{ maxWidth: 150, maxHeight: 150, objectFit: 'cover' }}
                            alt={item.item_slug}
                          />
                        </td>
                        <td>{formatItemName(item.item_slug)}</td>
                        <td>
                          {formatDatePrefix(item.created_at)} <span>{formatTime(item.created_at)}</span>
                        </td>
                        <td>
                          <a download className="buy" href={item.item_img || '#'}>Download</a>
                          <div 
                            className="delete" 
                            data-id={item.id}
                            onClick={() => handleDelete(item.id)}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-trash-2">
                              <path d="M3 6h18m-2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-6 5v6m4-6v6"></path>
                            </svg>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Top Up Modal */}
      {showTopupModal && (
        <div className="modal-overlay" onClick={() => setShowTopupModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-card">
              <div className="topup">
                <form className="topup-form" onSubmit={async (e) => {
                  e.preventDefault()
                  
                  if (!topupAmount || parseFloat(topupAmount) < 15) {
                    alert('Minimum amount is $15')
                    return
                  }
                  
                  try {
                    const response = await fetch('/api/payment/create', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        amount: parseFloat(topupAmount),
                        method: topupMethod,
                      }),
                    })
                    
                    const result = await response.json()
                    
                    if (!response.ok) {
                      alert(result.error || 'Failed to create payment')
                      return
                    }
                    
                    // Redirect to checkout page with payment data
                    const paymentData = btoa(JSON.stringify(result.payment))
                    window.location.href = `/checkout?data=${paymentData}`
                  } catch (error) {
                    console.error('Payment error:', error)
                    alert('Failed to create payment. Please try again.')
                  }
                }}>
                  <div className="topup-form__field">
                    <label htmlFor="amount">Amount (USD)</label>
                    <input
                      className="input"
                      type="number"
                      name="amount"
                      id="amount"
                      min="15"
                      step="0.01"
                      placeholder="Enter amount (min $15)"
                      value={topupAmount}
                      onChange={(e) => setTopupAmount(e.target.value)}
                    />
                  </div>
                  <div className="topup-form__field" style={{ position: 'relative' }}>
                    <label>Payment system</label>
                    <div 
                      className={`select ${showPaymentOptions ? 'active' : ''}`}
                      onClick={() => setShowPaymentOptions(!showPaymentOptions)}
                    >
                      {topupMethodLabel}
                    </div>
                    {showPaymentOptions && (
                      <div className="options active">
                        {paymentOptions.map((option) => (
                          <div 
                            key={option.value}
                            className="option" 
                            data-value={option.value}
                            onClick={() => {
                              setTopupMethod(option.value)
                              setTopupMethodLabel(option.label)
                              setShowPaymentOptions(false)
                            }}
                          >
                            {option.label}
                          </div>
                        ))}
                      </div>
                    )}
                    <input type="hidden" name="method" value={topupMethod} />
                  </div>
                  <button type="submit" className="button green">Top up</button>
                </form>
                <p className="topup-info">To top up your balance, enter the amount and select a payment system.</p>
              </div>
            </div>
            <span className="modal-close" onClick={() => setShowTopupModal(false)}></span>
          </div>
        </div>
      )}
    </main>
  )
}
