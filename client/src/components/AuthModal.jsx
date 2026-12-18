import { useEffect, useRef, useState } from 'react'
import { apiRequest } from '../lib/api.js'
import { formatPrice } from '../data/products.js'
import { CheckIcon, CloseIcon, FlowerIcon, ShieldIcon, TrashIcon } from './Icons.jsx'
import GoogleSignInButton from './GoogleSignInButton.jsx'

function formatCountdown(seconds) {
  const s = Math.max(0, Math.ceil(seconds))
  const hrs = Math.floor(s / 3600)
  const mins = Math.floor((s % 3600) / 60)
  const rem = s % 60
  if (hrs > 0) return `${hrs}h ${String(mins).padStart(2, '0')}m`
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
}

export default function AuthModal({
  open,
  onClose,
  customer,
  onAuthSuccess,
  onCustomerUpdated,
  onOrdersChanged,
  onLogout,
  showToast,
}) {
  const [mode, setMode] = useState('login')
  const [step, setStep] = useState('form')
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  const [otpMeta, setOtpMeta] = useState({
    sendCount: 0,
    maxOtps: 5,
    remainingOtps: 5,
    nextResendAt: null,
    limitReached: false,
    deliveryMode: 'smtp',
  })
  const [nowMs, setNowMs] = useState(() => Date.now())

  const [accountTab, setAccountTab] = useState('profile')
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [cancellingId, setCancellingId] = useState('')

  const [editingProfile, setEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({ name: '', phone: '' })
  const [savingProfile, setSavingProfile] = useState(false)

  const [showAddressForm, setShowAddressForm] = useState(false)
  const [addressForm, setAddressForm] = useState({
    label: 'Home',
    line1: '',
    city: '',
    phone: '',
    isDefault: false,
  })
  const [savingAddress, setSavingAddress] = useState(false)

  const otpRefs = useRef([])

  const secondsLeft = otpMeta.nextResendAt
    ? Math.max(0, Math.ceil((new Date(otpMeta.nextResendAt).getTime() - nowMs) / 1000))
    : 0

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    if (!otpMeta.nextResendAt) return undefined
    const id = window.setInterval(() => {
      setNowMs(Date.now())
    }, 1000)
    return () => window.clearInterval(id)
  }, [otpMeta.nextResendAt])

  const loadCustomerOrders = async () => {
    setOrdersLoading(true)
    try {
      const data = await apiRequest('/api/auth/customer/orders', { auth: 'customer' })
      setOrders(Array.isArray(data) ? data : [])
    } catch (err) {
      showToast(err.message)
    } finally {
      setOrdersLoading(false)
    }
  }

  const handleSaveProfile = async (event) => {
    event.preventDefault()
    setSavingProfile(true)
    try {
      const data = await apiRequest('/api/auth/customer/profile', {
        method: 'PATCH',
        auth: 'customer',
        body: JSON.stringify({
          name: profileForm.name.trim(),
          phone: profileForm.phone.trim(),
        }),
      })
      if (data?.customer && onCustomerUpdated) {
        onCustomerUpdated(data.customer)
      }
      setEditingProfile(false)
      showToast('Profile updated')
    } catch (err) {
      showToast(err.message)
    } finally {
      setSavingProfile(false)
    }
  }

  const handleAddAddress = async (event) => {
    event.preventDefault()
    setSavingAddress(true)
    try {
      const data = await apiRequest('/api/auth/customer/addresses', {
        method: 'POST',
        auth: 'customer',
        body: JSON.stringify(addressForm),
      })
      if (data?.customer && onCustomerUpdated) {
        onCustomerUpdated(data.customer)
      }
      setAddressForm({ label: 'Home', line1: '', city: '', phone: '', isDefault: false })
      setShowAddressForm(false)
      showToast('Delivery address saved')
    } catch (err) {
      showToast(err.message)
    } finally {
      setSavingAddress(false)
    }
  }

  const handleSetDefaultAddress = async (addressId) => {
    try {
      const data = await apiRequest(`/api/auth/customer/addresses/${addressId}/default`, {
        method: 'PATCH',
        auth: 'customer',
      })
      if (data?.customer && onCustomerUpdated) {
        onCustomerUpdated(data.customer)
      }
      showToast('Default address updated')
    } catch (err) {
      showToast(err.message)
    }
  }

  const handleDeleteAddress = async (addressId) => {
    try {
      const data = await apiRequest(`/api/auth/customer/addresses/${addressId}`, {
        method: 'DELETE',
        auth: 'customer',
      })
      if (data?.customer && onCustomerUpdated) {
        onCustomerUpdated(data.customer)
      }
      showToast('Address removed')
    } catch (err) {
      showToast(err.message)
    }
  }

  const handleCancelOrder = async (order) => {
    if (!window.confirm(`Cancel order ${order.orderNumber}?`)) return
    setCancellingId(order._id)
    try {
      const data = await apiRequest(`/api/auth/customer/orders/${order._id}/cancel`, {
        method: 'POST',
        auth: 'customer',
      })
      if (data?.order) {
        setOrders((prev) => prev.map((o) => (o._id === order._id ? data.order : o)))
      }
      if (onOrdersChanged) onOrdersChanged()
      showToast(`Order ${order.orderNumber} cancelled`)
    } catch (err) {
      showToast(err.message)
    } finally {
      setCancellingId('')
    }
  }

  if (!open) return null

  const applyRateMeta = (payload = {}) => {
    const now = Date.now()
    setNowMs(now)
    const nextResendAt = payload.nextResendAt
      ? payload.nextResendAt
      : payload.retryAfterSeconds
        ? new Date(now + payload.retryAfterSeconds * 1000).toISOString()
        : payload.cooldownSeconds
          ? new Date(now + payload.cooldownSeconds * 1000).toISOString()
          : null

    setOtpMeta((prev) => ({
      sendCount: payload.sendCount ?? prev.sendCount,
      maxOtps: payload.maxOtps ?? prev.maxOtps,
      remainingOtps: payload.remainingOtps ?? prev.remainingOtps,
      nextResendAt,
      limitReached: Boolean(payload.limitReached ?? (payload.remainingOtps === 0)),
      deliveryMode: payload.deliveryMode || prev.deliveryMode,
    }))
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setStep('form')
    setError('')
    setInfo('')
    setOtpDigits(['', '', '', '', '', ''])
  }

  const handleSendOtp = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setInfo('')
    try {
      const data = await apiRequest('/api/auth/customer/send-otp', {
        method: 'POST',
        auth: 'none',
        body: JSON.stringify({
          mode,
          email: form.email.trim(),
          name: form.name.trim(),
          phone: form.phone.trim(),
        }),
      })
      applyRateMeta(data)
      setOtpDigits(['', '', '', '', '', ''])
      setStep('otp')
      setInfo(data.message)
      window.setTimeout(() => otpRefs.current[0]?.focus(), 50)
    } catch (err) {
      if (err.data) applyRateMeta(err.data)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleResendOtp = async () => {
    if (secondsLeft > 0 || otpMeta.remainingOtps <= 0) return
    setResending(true)
    setError('')
    setInfo('')
    try {
      const data = await apiRequest('/api/auth/customer/resend-otp', {
        method: 'POST',
        auth: 'none',
        body: JSON.stringify({
          mode,
          email: form.email.trim(),
        }),
      })
      applyRateMeta(data)
      setOtpDigits(['', '', '', '', '', ''])
      setInfo(data.message)
      otpRefs.current[0]?.focus()
    } catch (err) {
      if (err.data) applyRateMeta(err.data)
      setError(err.message)
    } finally {
      setResending(false)
    }
  }

  const handleVerifyOtp = async (event) => {
    event.preventDefault()
    const code = otpDigits.join('')
    if (code.length !== 6) {
      setError('Please enter all 6 digits of your verification code.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const data = await apiRequest('/api/auth/customer/verify-otp', {
        method: 'POST',
        auth: 'none',
        body: JSON.stringify({
          email: form.email.trim(),
          otp: code,
        }),
      })
      setStep('form')
      setOtpDigits(['', '', '', '', '', ''])
      onAuthSuccess(data.customer)
      showToast(
        mode === 'signup'
          ? `Welcome to Vani Garments, ${data.customer.name}`
          : `Welcome back, ${data.customer.name}`
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleCredential = async (credential) => {
    setLoading(true)
    setError('')
    setInfo('')
    try {
      const data = await apiRequest('/api/auth/customer/google', {
        method: 'POST',
        auth: 'none',
        body: JSON.stringify({ credential }),
      })
      setStep('form')
      setOtpDigits(['', '', '', '', '', ''])
      onAuthSuccess(data.customer)
      showToast(
        data.isNewUser
          ? `Welcome to Vani Garments, ${data.customer.name}`
          : `Welcome back, ${data.customer.name}`
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleOtpChange = (index, rawValue) => {
    const digitsOnly = rawValue.replace(/\D/g, '')
    if (!digitsOnly) {
      setOtpDigits((prev) => {
        const next = [...prev]
        next[index] = ''
        return next
      })
      return
    }

    if (digitsOnly.length > 1) {
      const pasted = digitsOnly.slice(0, 6).split('')
      setOtpDigits((prev) => prev.map((_, i) => pasted[i] || ''))
      const focusIdx = Math.min(5, pasted.length - 1)
      otpRefs.current[focusIdx]?.focus()
      return
    }

    setOtpDigits((prev) => {
      const next = [...prev]
      next[index] = digitsOnly
      return next
    })
    if (index < 5) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowLeft' && index > 0) {
      otpRefs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowRight' && index < 5) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  return (
    <div className="modal-root" role="presentation">
      <button className="modal-overlay" type="button" aria-label="Close account modal" onClick={onClose} />
      <div
        className="auth-modal"
        role="dialog"
        aria-modal="true"
        aria-label={customer ? 'Your Vani Garments account' : 'Customer sign in and sign up'}
      >
        <button className="modal-close icon-button" type="button" aria-label="Close modal" onClick={onClose}>
          <CloseIcon />
        </button>

        {customer ? (
          <div className="auth-account-view">
            <div className="auth-head">
              {customer.avatar ? (
                <img
                  src={customer.avatar}
                  alt={customer.name}
                  className="auth-avatar"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <FlowerIcon size={26} className="brand-flower" />
              )}
              <p className="eyebrow">Vani Garments · Member</p>
              <h2>
                Welcome, <span className="script">{customer.name.split(' ')[0]}</span>
              </h2>
              <p className="auth-subtitle">{customer.email}</p>
            </div>

            <div className="auth-tabs auth-tabs-3" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={accountTab === 'profile'}
                className={`auth-tab ${accountTab === 'profile' ? 'is-active' : ''}`}
                onClick={() => setAccountTab('profile')}
              >
                Profile
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={accountTab === 'addresses'}
                className={`auth-tab ${accountTab === 'addresses' ? 'is-active' : ''}`}
                onClick={() => setAccountTab('addresses')}
              >
                Addresses
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={accountTab === 'orders'}
                className={`auth-tab ${accountTab === 'orders' ? 'is-active' : ''}`}
                onClick={() => {
                  setAccountTab('orders')
                  loadCustomerOrders()
                }}
              >
                My orders
              </button>
            </div>

            {accountTab === 'profile' ? (
              editingProfile ? (
                <form className="auth-form auth-profile-edit" onSubmit={handleSaveProfile}>
                  <div className="checkout-field">
                    <label htmlFor="prof-name">Full name *</label>
                    <input
                      id="prof-name"
                      required
                      minLength={2}
                      value={profileForm.name}
                      onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                    />
                  </div>
                  <div className="checkout-field">
                    <label htmlFor="prof-phone">Phone</label>
                    <input
                      id="prof-phone"
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="+91 9254112289"
                    />
                  </div>
                  <div className="checkout-actions">
                    <button
                      type="button"
                      className="button button-outline"
                      onClick={() => setEditingProfile(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="button button-primary drawer-checkout"
                      disabled={savingProfile}
                    >
                      {savingProfile ? 'Saving...' : 'Save profile'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="auth-profile-card">
                  <div className="auth-profile-row">
                    <span>Full name</span>
                    <strong>{customer.name}</strong>
                  </div>
                  <div className="auth-profile-row">
                    <span>Email</span>
                    <strong>{customer.email}</strong>
                  </div>
                  <div className="auth-profile-row">
                    <span>Phone</span>
                    <strong>{customer.phone || 'Not provided'}</strong>
                  </div>
                  <div className="auth-profile-row">
                    <span>Sign-in method</span>
                    <strong>
                      {customer.authProvider === 'both'
                        ? 'Google & Email OTP'
                        : customer.authProvider === 'google'
                          ? 'Google'
                          : 'Email OTP'}
                    </strong>
                  </div>
                  <div className="auth-profile-row">
                    <span>Verification</span>
                    <strong className="auth-verified-badge">
                      <CheckIcon size={13} /> Email verified
                    </strong>
                  </div>
                  <div className="auth-profile-edit-row">
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => {
                        setProfileForm({ name: customer.name || '', phone: customer.phone || '' })
                        setEditingProfile(true)
                      }}
                    >
                      Edit name &amp; phone
                    </button>
                  </div>
                </div>
              )
            ) : accountTab === 'addresses' ? (
              <div className="auth-addresses-section">
                {(customer.addresses || []).length === 0 && !showAddressForm && (
                  <p className="auth-empty-note">No saved delivery addresses yet.</p>
                )}

                {(customer.addresses || []).map((addr) => (
                  <article className="auth-address-card" key={addr._id}>
                    <div className="auth-address-top">
                      <div className="auth-address-title">
                        <strong>{addr.label || 'Home'}</strong>
                        {addr.isDefault && <span className="auth-default-pill">Default</span>}
                      </div>
                      <button
                        type="button"
                        className="icon-button"
                        aria-label="Delete address"
                        onClick={() => handleDeleteAddress(addr._id)}
                      >
                        <TrashIcon size={14} />
                      </button>
                    </div>
                    <p>{addr.line1}</p>
                    <p className="auth-address-meta">
                      {addr.city}{addr.phone ? ` · ${addr.phone}` : ''}
                    </p>
                    {!addr.isDefault && (
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => handleSetDefaultAddress(addr._id)}
                      >
                        Set as default
                      </button>
                    )}
                  </article>
                ))}

                {showAddressForm ? (
                  <form className="auth-form auth-address-form" onSubmit={handleAddAddress}>
                    <div className="checkout-field-row">
                      <div className="checkout-field">
                        <label htmlFor="addr-label">Label</label>
                        <input
                          id="addr-label"
                          value={addressForm.label}
                          onChange={(e) => setAddressForm((p) => ({ ...p, label: e.target.value }))}
                          placeholder="Home / Work"
                        />
                      </div>
                      <div className="checkout-field">
                        <label htmlFor="addr-city">City *</label>
                        <input
                          id="addr-city"
                          required
                          value={addressForm.city}
                          onChange={(e) => setAddressForm((p) => ({ ...p, city: e.target.value }))}
                          placeholder="Mumbai"
                        />
                      </div>
                    </div>
                    <div className="checkout-field">
                      <label htmlFor="addr-line1">Address *</label>
                      <input
                        id="addr-line1"
                        required
                        value={addressForm.line1}
                        onChange={(e) => setAddressForm((p) => ({ ...p, line1: e.target.value }))}
                        placeholder="Street, apartment, landmark"
                      />
                    </div>
                    <div className="checkout-field">
                      <label htmlFor="addr-phone">Phone</label>
                      <input
                        id="addr-phone"
                        type="tel"
                        value={addressForm.phone}
                        onChange={(e) => setAddressForm((p) => ({ ...p, phone: e.target.value }))}
                        placeholder={customer.phone || '+91 9254112289'}
                      />
                    </div>
                    <label className="admin-checkbox-row">
                      <input
                        type="checkbox"
                        checked={addressForm.isDefault}
                        onChange={(e) => setAddressForm((p) => ({ ...p, isDefault: e.target.checked }))}
                      />
                      <span>Set as default address</span>
                    </label>
                    <div className="checkout-actions">
                      <button
                        type="button"
                        className="button button-outline"
                        onClick={() => setShowAddressForm(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="button button-primary drawer-checkout"
                        disabled={savingAddress}
                      >
                        {savingAddress ? 'Saving...' : 'Save address'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    className="button button-outline drawer-checkout"
                    onClick={() => setShowAddressForm(true)}
                  >
                    + Add new address
                  </button>
                )}
              </div>
            ) : (
              <div className="auth-orders-list">
                {ordersLoading ? (
                  <p className="auth-empty-note">Loading your orders...</p>
                ) : orders.length === 0 ? (
                  <div className="auth-empty-orders">
                    <p>No orders placed yet with {customer.email}.</p>
                    <button type="button" className="button button-outline" onClick={onClose}>
                      Explore the collection
                    </button>
                  </div>
                ) : (
                  orders.map((order) => (
                    <article className="auth-order-card" key={order._id}>
                      <div className="auth-order-top">
                        <span className="admin-order-num">{order.orderNumber}</span>
                        <span className={`auth-status-pill status-${order.status}`}>{order.status}</span>
                      </div>
                      <div className="auth-order-meta">
                        <strong>{formatPrice(order.total)}</strong>
                        <span>
                          {order.paymentMethod === 'UPI'
                            ? `UPI · ${order.paymentStatus === 'verified' ? 'Payment verified' : order.paymentStatus === 'rejected' ? 'Payment rejected' : 'Payment pending verification'}`
                            : (order.paymentMethod || 'COD')}{' '}
                          · {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="auth-order-items">
                        {order.items.map((item) => `${item.name} (${item.size} × ${item.qty})`).join(', ')}
                      </p>
                      <p className="auth-order-address">
                        {order.address}, {order.city}
                      </p>
                      {order.paymentMethod === 'UPI' && (
                        <div className="auth-payment-note">
                          <span className={`auth-status-pill status-${order.paymentStatus === 'verified' ? 'delivered' : order.paymentStatus === 'rejected' ? 'cancelled' : 'pending'}`}>
                            {order.paymentStatus === 'verified' ? 'Payment verified' : order.paymentStatus === 'rejected' ? 'Payment rejected' : 'Payment pending verification'}
                          </span>
                          {order.transactionId && <span className="admin-wa-detail">UTR: {order.transactionId}</span>}
                          {order.paymentStatus === 'pending' && <p className="auth-payment-help">We’re manually checking your UPI transaction. This usually happens after we confirm the amount in our UPI account.</p>}
                          {order.paymentStatus === 'rejected' && (
                            <p className="auth-payment-help auth-payment-help-error">
                              {order.paymentRejectionReason ? `Reason: ${order.paymentRejectionReason}. ` : ''}
                              Please contact support with your UTR, or place a new order and submit the correct transaction ID after paying.
                            </p>
                          )}
                        </div>
                      )}
                      {order.status === 'pending' && (
                        <div className="auth-order-footer">
                          <button
                            type="button"
                            className="text-button muted auth-cancel-order-btn"
                            disabled={cancellingId === order._id}
                            onClick={() => handleCancelOrder(order)}
                          >
                            {cancellingId === order._id ? 'Cancelling...' : 'Cancel order'}
                          </button>
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            )}

            <div className="auth-account-actions">
              <button type="button" className="button button-outline" onClick={onClose}>
                Continue shopping
              </button>
              <button
                type="button"
                className="button button-dark"
                onClick={() => {
                  onLogout()
                  onClose()
                }}
              >
                Sign out
              </button>
            </div>
          </div>
        ) : (
          <div className="auth-guest-view">
            <div className="auth-head">
              <FlowerIcon size={26} className="brand-flower" />
              <p className="eyebrow">Vani Garments · Atelier</p>
              <h2>
                {step === 'otp' ? (
                  <>
                    Verify your <span className="script">email</span>
                  </>
                ) : mode === 'signup' ? (
                  <>
                    Join the <span className="script">atelier</span>
                  </>
                ) : (
                  <>
                    Welcome <span className="script">back</span>
                  </>
                )}
              </h2>
              <p className="auth-subtitle">
                {step === 'otp'
                  ? `Enter the 6-digit code sent to ${form.email.trim().toLowerCase()}`
                  : 'Sign in with Google or passwordless email OTP.'}
              </p>
            </div>

            {step === 'form' && (
              <>
                <div className="auth-tabs" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'login'}
                    className={`auth-tab ${mode === 'login' ? 'is-active' : ''}`}
                    onClick={() => switchMode('login')}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signup'}
                    className={`auth-tab ${mode === 'signup' ? 'is-active' : ''}`}
                    onClick={() => switchMode('signup')}
                  >
                    Create account
                  </button>
                </div>

                <div className="auth-google-section">
                  <GoogleSignInButton
                    mode={mode}
                    disabled={loading}
                    onCredential={handleGoogleCredential}
                    onError={(msg) => setError(msg)}
                  />
                  <div className="auth-divider">
                    <span>or continue with email OTP</span>
                  </div>
                </div>

                <form className="auth-form" onSubmit={handleSendOtp}>
                  {mode === 'signup' && (
                    <div className="checkout-field">
                      <label htmlFor="auth-name">Full name *</label>
                      <input
                        id="auth-name"
                        type="text"
                        required
                        minLength={2}
                        autoComplete="name"
                        value={form.name}
                        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                        placeholder="Aisha Kapoor"
                      />
                    </div>
                  )}

                  <div className="checkout-field">
                    <label htmlFor="auth-email">Email address *</label>
                    <input
                      id="auth-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="you@example.com"
                    />
                  </div>

                  {mode === 'signup' && (
                    <div className="checkout-field">
                      <label htmlFor="auth-phone">Phone (optional)</label>
                      <input
                        id="auth-phone"
                        type="tel"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                        placeholder="+91 9254112289"
                      />
                    </div>
                  )}

                  {error && <p className="auth-alert auth-alert-error">{error}</p>}

                  {secondsLeft > 0 && (
                    <p className="auth-cooldown-note">
                      Cooldown active: next code available in <strong>{formatCountdown(secondsLeft)}</strong>
                    </p>
                  )}

                  <button
                    type="submit"
                    className="button button-primary drawer-checkout"
                    disabled={loading || (otpMeta.limitReached && secondsLeft > 0)}
                  >
                    {loading ? 'Sending code...' : 'Send verification code'}
                  </button>
                </form>
              </>
            )}

            {step === 'otp' && (
              <form className="auth-form" onSubmit={handleVerifyOtp}>
                <div className="otp-quota-bar">
                  <div className="otp-dots" aria-hidden="true">
                    {Array.from({ length: otpMeta.maxOtps }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`otp-dot ${idx < otpMeta.sendCount ? 'is-used' : ''}`}
                      />
                    ))}
                  </div>
                  <span>
                    {otpMeta.remainingOtps} of {otpMeta.maxOtps} OTPs remaining
                  </span>
                </div>

                <div className="otp-inputs" role="group" aria-label="6-digit verification code">
                  {otpDigits.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        otpRefs.current[index] = el
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={index === 0 ? 6 : 1}
                      autoComplete={index === 0 ? 'one-time-code' : 'off'}
                      aria-label={`Digit ${index + 1}`}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className="otp-box"
                    />
                  ))}
                </div>

                {info && <p className="auth-alert auth-alert-info">{info}</p>}
                {error && <p className="auth-alert auth-alert-error">{error}</p>}

                <button type="submit" className="button button-primary drawer-checkout" disabled={loading}>
                  {loading ? 'Verifying...' : mode === 'signup' ? 'Verify & create account' : 'Verify & sign in'}
                </button>

                <div className="otp-actions-row">
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => {
                      setStep('form')
                      setError('')
                      setInfo('')
                    }}
                  >
                    ← Change email
                  </button>

                  {otpMeta.remainingOtps <= 0 ? (
                    <span className="otp-limit-text">
                      5/5 OTPs used · Wait {formatCountdown(secondsLeft)}
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="text-button otp-resend-btn"
                      disabled={secondsLeft > 0 || resending}
                      onClick={handleResendOtp}
                    >
                      {resending
                        ? 'Resending...'
                        : secondsLeft > 0
                          ? `Resend in ${formatCountdown(secondsLeft)}`
                          : 'Resend code'}
                    </button>
                  )}
                </div>

                <p className="otp-schedule-hint">
                  Resend wait times: 1m → 5m → 10m → 15m (max {otpMeta.maxOtps} OTPs per user).
                </p>
              </form>
            )}

            <p className="secure-note">
              <ShieldIcon size={15} /> Protected by single-use OTP verification
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
