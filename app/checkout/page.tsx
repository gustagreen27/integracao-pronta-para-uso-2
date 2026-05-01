"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"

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
  const [payment, setPayment] = useState<PaymentData | null>(null)
  const [status, setStatus] = useState<string>("waiting")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [timeLeft, setTimeLeft] = useState(30 * 60) // 30 minutes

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
    if (!payment?.payment_id) return

    const checkStatus = async () => {
      try {
        const response = await fetch(`/api/payment/status?payment_id=${payment.payment_id}`)
        const data = await response.json()
        
        if (data.payment_status) {
          setStatus(data.payment_status)
          
          if (data.payment_status === "finished" || data.payment_status === "confirmed") {
            // Payment confirmed - redirect to success
            setTimeout(() => {
              window.location.href = "/cart?payment=success"
            }, 2000)
          }
        }
      } catch (err) {
        console.error("Status check error:", err)
      }
    }

    const interval = setInterval(checkStatus, 10000) // Check every 10 seconds
    checkStatus() // Initial check

    return () => clearInterval(interval)
  }, [payment?.payment_id])

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) return

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const copyAddress = () => {
    if (payment?.pay_address) {
      navigator.clipboard.writeText(payment.pay_address)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const copyAmount = () => {
    if (payment?.pay_amount) {
      navigator.clipboard.writeText(payment.pay_amount.toString())
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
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
        <a href="/cart" className="button">Back to Cart</a>
      </div>
    )
  }

  if (!payment) return null

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(payment.pay_address)}`

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-header">
          <img src={payment.coin_icon} alt={payment.coin_label} className="coin-icon" />
          <h1>Pay with {payment.coin_label}</h1>
          <p className="checkout-subtitle">Send exactly the amount shown below</p>
        </div>

        <div className="checkout-timer">
          <span className="timer-label">Time remaining:</span>
          <span className="timer-value">{formatTime(timeLeft)}</span>
        </div>

        <div className="checkout-amount-box">
          <div className="amount-row">
            <span className="amount-label">Amount to pay:</span>
            <div className="amount-value-wrapper">
              <span className="amount-value">{payment.pay_amount} {payment.coin_symbol}</span>
              <button className="copy-btn" onClick={copyAmount} title="Copy amount">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
              </button>
            </div>
          </div>
          <div className="amount-usd">
            = ${payment.price_amount} USD
          </div>
          <div className="exchange-rate">
            1 {payment.coin_symbol} = ${payment.exchange_rate} USD
          </div>
        </div>

        <div className="checkout-qr">
          <img src={qrCodeUrl} alt="QR Code" className="qr-image" />
        </div>

        <div className="checkout-address">
          <label>Send to this address:</label>
          <div className="address-box">
            <span className="address-text">{payment.pay_address}</span>
            <button className="copy-btn" onClick={copyAddress} title="Copy address">
              {copied ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="checkout-status">
          <div className={`status-indicator ${status}`}>
            {status === "waiting" && (
              <>
                <div className="status-spinner"></div>
                <span>Waiting for payment...</span>
              </>
            )}
            {status === "confirming" && (
              <>
                <div className="status-spinner"></div>
                <span>Confirming transaction...</span>
              </>
            )}
            {(status === "confirmed" || status === "finished") && (
              <>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <span>Payment confirmed!</span>
              </>
            )}
            {status === "expired" && (
              <>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="15" y1="9" x2="9" y2="15"></line>
                  <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>
                <span>Payment expired</span>
              </>
            )}
          </div>
        </div>

        <div className="checkout-warning">
          <strong>Important:</strong> Send only {payment.coin_symbol} to this address. 
          Sending any other cryptocurrency may result in permanent loss.
        </div>

        <a href="/cart" className="checkout-back-link">
          Back to Cart
        </a>
      </div>
    </div>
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
