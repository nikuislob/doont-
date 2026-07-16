import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import {
  buildUpiPayload,
  usePaymentSettings,
} from '../context/PaymentSettingsContext'
import { UpiQr } from '../components/UpiQr'

export function Checkout() {
  const { items, subtotal, clear } = useCart()
  const { settings } = usePaymentSettings()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [txnId, setTxnId] = useState('')
  const [placed, setPlaced] = useState(false)
  const [copied, setCopied] = useState(false)

  if (items.length === 0 && !placed) {
    return <Navigate to="/cart" replace />
  }

  const payload = buildUpiPayload(settings, subtotal, `Order for ${name || 'customer'}`)

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(settings.upiId)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!txnId.trim()) return
    clear()
    setPlaced(true)
  }

  if (placed) {
    return (
      <main className="page-narrow success">
        <h1>Order placed</h1>
        <p>
          Thanks{name ? `, ${name}` : ''}. We will verify UPI payment
          {txnId ? ` (ref ${txnId})` : ''} and confirm delivery.
        </p>
        <Link className="btn btn--pink" to="/">
          Back to shop
        </Link>
      </main>
    )
  }

  return (
    <main className="checkout">
      <header className="checkout__header">
        <h1>UPI checkout</h1>
        <p>Pay ₹{subtotal} using the QR or UPI ID below, then confirm.</p>
      </header>

      <div className="checkout__grid">
        <form className="checkout__form" onSubmit={onSubmit}>
          <label>
            Full name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </label>
          <label>
            Phone
            <input
              required
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile"
            />
          </label>
          <label>
            Delivery address
            <textarea
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House, street, city, pincode"
            />
          </label>
          <label>
            UPI transaction / UTR ID
            <input
              required
              value={txnId}
              onChange={(e) => setTxnId(e.target.value)}
              placeholder="Enter after paying"
            />
          </label>
          <button type="submit" className="btn btn--pink btn--block">
            I have paid — place order
          </button>
        </form>

        <aside className="payment-panel">
          <h2>Pay with UPI</h2>
          <p className="payment-panel__merchant">{settings.merchantName}</p>
          <UpiQr amount={subtotal} note={`Order for ${name || 'customer'}`} />
          <div className="upi-id-box">
            <span>UPI ID</span>
            <strong>{settings.upiId}</strong>
            <button type="button" className="btn btn--outline" onClick={copyUpi}>
              {copied ? 'Copied' : 'Copy UPI ID'}
            </button>
          </div>
          <p className="payment-panel__amount">
            Amount payable: <strong>₹{subtotal}</strong>
          </p>
          <a className="btn btn--light btn--block" href={payload}>
            Open UPI app
          </a>
          <p className="payment-panel__admin-hint">
            Need to change UPI or QR?{' '}
            <Link to="/admin">Open admin panel</Link>
          </p>
        </aside>
      </div>
    </main>
  )
}
