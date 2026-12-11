"use client"

import { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Suspense } from "react"
import Script from "next/script"

interface PaymentData {
  payment_id: string
  pay_address: string
  pay_amount: number
  pay_currency: string
  price_amount: number
  price_currency: string
  coin_label: string
  coin_symbol: string
  coin_icon: string
  exchange_rate: string
}

function CheckoutContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [payment, setPayment] = useState<PaymentData | null>(null)
  const [status, setStatus] = useState<string>("waiting")
  const [statusText, setStatusText] = useState<string>("Waiting for payment...")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [isPaid, setIsPaid] = useState(false)

  useEffect(() => {
    const paymentData = searchParams.get("data")
    if (paymentData) {
      try {
        const decoded = JSON.parse(atob(paymentData))
        setPayment(decoded)
        setLoading(false)
      } catch {
        setError("Invalid payment data")
        setLoading(false)
      }
    } else {
      setError("No payment data provided")
      setLoading(false)
    }
  }, [searchParams])

  // Poll payment status
  useEffect(() => {
    if (!payment?.payment_id || isPaid) return

    const checkStatus = async () => {
      try {
        const response = await fetch(`/api/payment/status?payment_id=${payment.payment_id}`)
        const data = await response.json()
        
        if (data.payment_status) {
          setStatus(data.payment_status)
          
          if (["finished", "confirmed", "sending"].includes(data.payment_status)) {
            setIsPaid(true)
          } else if (data.payment_status === "confirming") {
            setStatusText("Confirming on network...")
          }
        }
      } catch (err) {
        console.error("Status check error:", err)
      }
    }

    const interval = setInterval(checkStatus, 5000)
    checkStatus()

    return () => clearInterval(interval)
  }, [payment?.payment_id, isPaid])

  const copyToClipboard = (value: string, event?: React.MouseEvent) => {
    try {
      navigator.clipboard.writeText(value)
      
      if (event) {
        const btn = event.currentTarget as HTMLElement
        btn.setAttribute("data-clipboard-confirming", "true")
        setTimeout(() => {
          btn.removeAttribute("data-clipboard-confirming")
        }, 1200)
      }
      
      alert("Copied!")
    } catch (e) {
      console.warn("Clipboard failed", e)
    }
  }

  const changeCurrency = (currency: string) => {
    // Redirect to create new payment with different currency
    // Use relative path via router or same-origin fetch to avoid localhost:3000 redirect in dev/prod mismatch
    const amount = payment?.price_amount || 30
    const url = new URL("/api/payment/create", window.location.origin)
    url.searchParams.set("amount", String(amount))
    url.searchParams.set("currency", currency)
    url.searchParams.set("redirect", "true")
    window.location.assign(url.toString())
  }

  if (loading) {
    return (
      <div className="checkout-loading">
        <div className="spinner"></div>
        <p>Loading payment...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="checkout-error">
        <h2>Error</h2>
        <p>{error}</p>
        <a href="/cart" className="btn btn-warning rounded-pill p-3 fw-bold">Back to Cart</a>
      </div>
    )
  }

  if (!payment) return null

  // Generate QR code value and wallet link based on currency
  const getWalletUri = () => {
    const currency = payment.pay_currency?.toLowerCase()
    const address = payment.pay_address
    const amount = payment.pay_amount

    if (currency === "btc" || currency === "bitcoin") {
      return `bitcoin:${address}?amount=${amount}`
    } else if (currency === "ltc" || currency === "litecoin") {
      return `litecoin:${address}?amount=${amount}`
    } else if (currency === "usdttrc20" || currency === "usdt") {
      return `tron:${address}?amount=${amount}`
    } else if (currency === "sol" || currency === "solana") {
      return `solana:${address}?amount=${amount}`
    }
    return address
  }

  const qrValue = getWalletUri()
  const walletLink = getWalletUri()

  return (
    <>
      <Script src="https://cdn.jsdelivr.net/npm/vue-qrcode@1.0.2/dist/vue-qrcode.min.js" />
      
      <div className="checkout-body">
        <div className="checkout-title">Verif Tools</div>

        <div className="main-card text-center">
          {!isPaid ? (
            <section className="tile">
              <h2 
                className="crypto-amount clipboard-button clipboard-button-hover text-center"
                onClick={(e) => copyToClipboard(payment.pay_amount.toString(), e)}
                style={{ cursor: "pointer" }}
              >
                {payment.pay_amount} {payment.coin_symbol}
              </h2>

              <button
                type="button"
                className="payment-details-button"
                onClick={() => setShowDetails(!showDetails)}
                aria-expanded={showDetails}
              >
                <span className="fw-semibold">View Details</span>
                <svg 
                  className={`icon-caret-down ${showDetails ? "rotated" : ""}`}
                  width="20" 
                  height="20" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2"
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>

              {showDetails && (
                <div className="details-box payment-details">
                  <dl className="pb-4">
                    <div>
                      <dt>Total Price</dt>
                      <dd 
                        className="clipboard-button"
                        onClick={(e) => copyToClipboard(payment.pay_amount.toString(), e)}
                        style={{ cursor: "pointer" }}
                      >
                        {payment.pay_amount} {payment.coin_symbol}
                      </dd>
                    </div>
                    <div>
                      <dt>Total Fiat</dt>
                      <dd 
                        className="clipboard-button"
                        onClick={(e) => copyToClipboard(payment.price_amount.toFixed(2), e)}
                        style={{ cursor: "pointer" }}
                      >
                        ${payment.price_amount.toFixed(2)}
                      </dd>
                    </div>
                    <div>
                      <dt>Exchange Rate</dt>
                      <dd 
                        className="clipboard-button"
                        onClick={(e) => copyToClipboard(payment.exchange_rate, e)}
                        style={{ cursor: "pointer" }}
                      >
                        1 {payment.coin_symbol} = ${payment.exchange_rate}
                      </dd>
                    </div>
                    <div>
                      <dt>Amount Due</dt>
                      <dd 
                        className="clipboard-button"
                        onClick={(e) => copyToClipboard(payment.pay_amount.toString(), e)}
                        style={{ cursor: "pointer" }}
                      >
                        {payment.pay_amount} {payment.coin_symbol}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}

              <div className="pay-with-label">Pay with</div>
              <div className="currency-buttons">
                {(payment.pay_currency === "usdttrc20" || payment.pay_currency === "usdt") ? (
                  <button className="btn btn-pill btn-active">
                    Tether (TRC20)
                  </button>
                ) : (payment.pay_currency === "sol" || payment.pay_currency === "solana") ? (
                  <button className="btn btn-pill btn-active">
                    Solana
                  </button>
                ) : (
                  <>
                    <button
                      className={`btn btn-pill ${payment.pay_currency === "btc" ? "btn-active" : "btn-inactive"}`}
                      onClick={() => changeCurrency("btc")}
                    >
                      Bitcoin
                    </button>
                    <button
                      className={`btn btn-pill ${payment.pay_currency === "ltc" ? "btn-active" : "btn-inactive"}`}
                      onClick={() => changeCurrency("ltc")}
                    >
                      Litecoin
                    </button>
                  </>
                )}
              </div>

              <div className="qr-area">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(qrValue)}`}
                  alt="QR Code"
                  className="qr-code"
                />
                <img src={payment.coin_icon} className="qr-logo" alt={payment.coin_label} />
              </div>

              <div className="address-section">
                <label className="address-label">ADDRESS</label>
                <div className="address-display">
                  <span className="address-text">
                    <span className="address-start">{payment.pay_address.substring(0, 24)}</span>
                    <span className="address-end">{payment.pay_address.slice(-12)}</span>
                  </span>
                  <button 
                    type="button" 
                    className="copy-btn"
                    onClick={(e) => copyToClipboard(payment.pay_address, e)}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                    </svg>
                  </button>
                </div>
              </div>

              <button 
                type="button"
                className="btn-main"
                onClick={() => {
                  navigator.clipboard.writeText(payment.pay_address)
                  alert('Address copied to clipboard!')
                }}
              >
                Pay in wallet
              </button>
            </section>
          ) : (
            <section className="paid-section">
              <h2 className="text-success fw-bold">Paid!</h2>
              <p>Your deposit has been confirmed.</p>
              <a 
                href="/"
                className="btn btn-warning w-100 rounded-pill p-3 fw-bold text-white"
              >
                Back to Store
              </a>
            </section>
          )}
        </div>

        <footer className="store-footer">
          <a href="https://t.me/owner_veriftools" className="contact-link">Contact Us</a>
          <span className="powered-by">
            Powered by Verif Tools
          </span>
        </footer>
      </div>
    </>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="checkout-loading">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  )
}
