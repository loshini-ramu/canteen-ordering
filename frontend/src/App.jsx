import { useEffect, useMemo, useState } from 'react'
import { confirmCash, createOrder, getMenu, payDemo, submitComplaint } from './api'

const money = (value) => `₹${Number(value).toFixed(2)}`

export default function App() {
  const [customerName, setCustomerName] = useState('')
  const [menu, setMenu] = useState([])
  const [cart, setCart] = useState({})
  const [paymentMethod, setPaymentMethod] = useState('UPI')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)
  const [complaintOpen, setComplaintOpen] = useState(false)
  const [complaint, setComplaint] = useState({ name: '', email: '', orderNumber: '', category: 'Food quality', message: '' })
  const [complaintSubmitting, setComplaintSubmitting] = useState(false)
  const [complaintFeedback, setComplaintFeedback] = useState('')

  useEffect(() => {
    getMenu()
      .then(({ data }) => setMenu(data))
      .catch(() => setError('Cannot connect to backend. Start Spring Boot and check MySQL.'))
      .finally(() => setLoading(false))
  }, [])

  const cartItems = useMemo(() => menu
    .filter((item) => cart[item.id] > 0)
    .map((item) => ({ ...item, quantity: cart[item.id] })), [menu, cart])

  const total = cartItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0)
  const categories = [...new Set(menu.map((item) => item.category || 'Other'))]

  const changeQty = (id, amount) => {
    setCart((current) => {
      const next = { ...current }
      const qty = (next[id] || 0) + amount
      if (qty <= 0) delete next[id]
      else next[id] = qty
      return next
    })
  }

  const placeOrder = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess(null)
    if (!customerName.trim()) return setError('Enter your name.')
    if (!cartItems.length) return setError('Add at least one item to your cart.')

    setSubmitting(true)
    try {
      const payload = {
        customerName: customerName.trim(),
        paymentMethod,
        items: cartItems.map((item) => ({ productId: item.id, quantity: item.quantity }))
      }
      const { data: order } = await createOrder(payload)

      if (paymentMethod === 'CASH') {
        await confirmCash(order.id)
        setSuccess({ ...order, paymentStatus: 'PAY_AT_COUNTER', orderStatus: 'CONFIRMED' })
      } else {
        await payDemo(order.id)
        setSuccess({ ...order, paymentStatus: 'PAID_DEMO', orderStatus: 'CONFIRMED' })
      }
      setCart({})
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.detail || 'Order failed. Check backend and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const sendComplaint = async (event) => {
    event.preventDefault()
    setComplaintFeedback('')
    if (!complaint.name.trim() || !complaint.message.trim()) {
      setComplaintFeedback('Please enter your name and complaint.')
      return
    }
    setComplaintSubmitting(true)
    try {
      await submitComplaint({
        ...complaint,
        name: complaint.name.trim(),
        email: complaint.email.trim(),
        orderNumber: complaint.orderNumber.trim(),
        message: complaint.message.trim()
      })
      setComplaintFeedback('Your complaint was submitted successfully. Thank you for your feedback.')
      setComplaint({ name: '', email: '', orderNumber: '', category: 'Food quality', message: '' })
    } catch (err) {
      setComplaintFeedback(err.response?.data?.message || 'Could not submit complaint. Please check that the backend is running and try again.')
    } finally {
      setComplaintSubmitting(false)
    }
  }

  if (success) {
    return <main className="success-page">
      <div className="success-card">
        <div className="success-icon">✓</div>
        <p className="eyebrow">ORDER RECEIVED</p>
        <h1>Thank you, {success.customerName}!</h1>
        <p>Your order has been placed successfully.</p>
        <div className="order-summary">
          <div><span>Order number</span><strong>{success.orderNumber || `ORD-${String(success.id).padStart(6, '0')}`}</strong></div>
          <div><span>Total</span><strong>{money(success.totalAmount)}</strong></div>
          <div><span>Payment</span><strong>{success.paymentStatus === 'PAID_DEMO' ? 'Demo paid' : 'Pay at counter'}</strong></div>
        </div>
        {success.paymentStatus === 'PAID_DEMO' && <p className="demo-note">Demo transaction only — no money was charged.</p>}
        <button className="primary-btn full" onClick={() => setSuccess(null)}>Place another order</button>
      </div>
    </main>
  }

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand-mark">🍽️</div>
      <div><strong>Campus Canteen</strong><small>Fresh food, easy ordering</small></div>
      <button className="complaint-trigger" onClick={() => { setComplaintOpen(true); setComplaintFeedback('') }}>⚑ Complaint</button>
    </header>

    {complaintOpen && <div className="modal-backdrop" onClick={() => setComplaintOpen(false)}>
      <section className="complaint-modal" role="dialog" aria-modal="true" aria-labelledby="complaint-title" onClick={(event) => event.stopPropagation()}>
        <button className="modal-close" type="button" aria-label="Close complaint form" onClick={() => setComplaintOpen(false)}>×</button>
        <p className="eyebrow">WE VALUE YOUR FEEDBACK</p>
        <h2 id="complaint-title">Submit a complaint</h2>
        <p className="complaint-intro">Tell us what went wrong and our canteen team will review it.</p>
        <form onSubmit={sendComplaint}>
          <label>Your name *</label>
          <input value={complaint.name} onChange={(e) => setComplaint({ ...complaint, name: e.target.value })} placeholder="Enter your name" maxLength="100" required />
          <label>Email (optional)</label>
          <input type="email" value={complaint.email} onChange={(e) => setComplaint({ ...complaint, email: e.target.value })} placeholder="you@example.com" maxLength="150" />
          <label>Order number (optional)</label>
          <input value={complaint.orderNumber} onChange={(e) => setComplaint({ ...complaint, orderNumber: e.target.value })} placeholder="e.g. ORD-A1B2C3D4" maxLength="40" />
          <label>Complaint type</label>
          <select value={complaint.category} onChange={(e) => setComplaint({ ...complaint, category: e.target.value })}>
            <option>Food quality</option><option>Missing or incorrect item</option><option>Payment issue</option><option>Staff behaviour</option><option>Delay in order</option><option>Other</option>
          </select>
          <label>Describe your complaint *</label>
          <textarea value={complaint.message} onChange={(e) => setComplaint({ ...complaint, message: e.target.value })} placeholder="Please describe the issue..." rows="4" maxLength="1000" required />
          {complaintFeedback && <p className={complaintFeedback.startsWith('Your complaint') ? 'complaint-success' : 'complaint-error'}>{complaintFeedback}</p>}
          <button className="primary-btn full" type="submit" disabled={complaintSubmitting}>{complaintSubmitting ? 'Submitting...' : 'Submit complaint'}</button>
        </form>
      </section>
    </div>}

    <section className="hero">
      <div>
        <p className="eyebrow">WELCOME TO OUR CANTEEN</p>
        <h1>Good food.<br /><span>No waiting.</span></h1>
        <p>Choose your favourites, place your order, and collect it using your order number.</p>
      </div>
      <div className="hero-art">🥗</div>
    </section>

    <main className="content-grid">
      <section className="menu-section">
        <div className="section-heading"><div><p className="eyebrow">OUR MENU</p><h2>Explore dishes</h2></div><span>{menu.length} items</span></div>
        {loading && <p className="info">Loading menu...</p>}
        {error && <div className="error-box">{error}</div>}
        {!loading && categories.map((category) => <div className="category" key={category}>
          <h3>{category}</h3>
          <div className="menu-grid">
            {menu.filter((item) => (item.category || 'Other') === category).map((item) => (
              <article className="food-card" key={item.id}>
                <div className="food-emoji">{item.category === 'Beverages' ? '🥤' : item.category === 'Snacks' ? '🥪' : item.category === 'Lunch' ? '🍚' : '🍽️'}</div>
                <div className="food-info"><h4>{item.name}</h4><p>{item.description}</p><strong>{money(item.price)}</strong></div>
                <button className="add-btn" onClick={() => changeQty(item.id, 1)} aria-label={`Add ${item.name}`}>+</button>
                {cart[item.id] > 0 && <span className="qty-tag">{cart[item.id]} in cart</span>}
              </article>
            ))}
          </div>
        </div>)}
      </section>

      <aside className="cart-card">
        <div className="cart-heading"><h2>Your order</h2><span>{cartItems.reduce((n, i) => n + i.quantity, 0)} items</span></div>
        <form onSubmit={placeOrder}>
          <label>Your name</label>
          <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Enter your name" maxLength="100" />
          <div className="cart-items">
            {cartItems.length === 0 ? <div className="empty-cart"><span>🛒</span><p>Your cart is empty</p><small>Add dishes from the menu</small></div> :
              cartItems.map((item) => <div className="cart-line" key={item.id}>
                <div className="cart-line-info"><strong>{item.name}</strong><small>{money(item.price)} each</small></div>
                <div className="stepper"><button type="button" onClick={() => changeQty(item.id, -1)}>−</button><b>{item.quantity}</b><button type="button" onClick={() => changeQty(item.id, 1)}>+</button></div>
                <strong>{money(Number(item.price) * item.quantity)}</strong>
              </div>)}
          </div>
          <div className="total-line"><span>Total</span><strong>{money(total)}</strong></div>
          <label>Payment method</label>
          <div className="payment-options">
            {['UPI', 'CASH'].map((method) => <button type="button" key={method} className={paymentMethod === method ? 'payment-option selected' : 'payment-option'} onClick={() => setPaymentMethod(method)}>
              <span>{method === 'UPI' ? '📱' : '💵'}</span>{method === 'CASH' ? 'Cash' : 'Pay via UPI'}
            </button>)}
          </div>
          {paymentMethod === 'UPI' && <p className="demo-note">Dummy UPI payment only. No real money is collected.</p>}
          <button className="primary-btn full" type="submit" disabled={submitting || !cartItems.length}>{submitting ? 'Processing...' : `Place order · ${money(total)}`}</button>
        </form>
      </aside>
    </main>
    <footer>Campus Canteen · QR Food Ordering System</footer>
  </div>
}
