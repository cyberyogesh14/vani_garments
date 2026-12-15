import { useEffect, useState } from 'react'
import {
  BagIcon,
  CheckIcon,
  CloseIcon,
  MinusIcon,
  PlusIcon,
  ShieldIcon,
  TrashIcon,
} from './Icons.jsx'
import ProductVisual from './ProductVisual.jsx'
import { formatPrice } from '../data/products.js'
import { apiRequest } from '../lib/api.js'
import { loadRazorpayScript } from '../lib/razorpay.js'

export default function CartDrawer({
  open,
  mode,
  items,
  wishlistProducts,
  customer,
  onCustomerUpdated,
  onOpenAuth,
  onOpenPolicy,
  onClose,
  onQtyChange,
  onRemove,
  onToggleWishlist,
  onAddToBag,
  onOrderComplete,
}) {
  const [step, setStep] = useState('bag')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  const [saveAddress, setSaveAddress] = useState(true)
  const [acceptedTerms, setAcceptedTerms] = useState(true)
  const [razorpayConfig, setRazorpayConfig] = useState({ loaded: false, razorpayEnabled: true })
  const [form, setForm] = useState({
    customerName: null,
    email: null,
    phone: null,
    address: null,
    city: null,
    promoCode: '',
    paymentMethod: 'Razorpay',
  })

  useEffect(() => {
    if (!open || step !== 'checkout') return
    let active = true
    apiRequest('/api/orders/payment-config')
      .then((cfg) => {
        if (!active) return
        const enabled = Boolean(cfg?.razorpayEnabled)
        setRazorpayConfig({ loaded: true, razorpayEnabled: enabled })
        if (enabled) {
          loadRazorpayScript()
        }
      })
      .catch(() => {
        if (active) setRazorpayConfig((prev) => ({ ...prev, loaded: true }))
      })
    return () => {
      active = false
    }
  }, [open, step])

  const defaultAddr =
    customer?.addresses?.find((a) => a.isDefault) || customer?.addresses?.[0] || null

  const checkoutValues = {
    customerName: form.customerName ?? customer?.name ?? '',
    email: form.email ?? customer?.email ?? '',
    phone: form.phone ?? (defaultAddr?.phone || customer?.phone) ?? '',
    address: form.address ?? defaultAddr?.line1 ?? '',
    city: form.city ?? defaultAddr?.city ?? '',
    promoCode: form.promoCode,
    paymentMethod: form.paymentMethod,
  }

  const addressAlreadySaved = Boolean(
    customer?.addresses?.some(
      (a) =>
        a.line1.trim().toLowerCase() === checkoutValues.address.trim().toLowerCase() &&
        a.city.trim().toLowerCase() === checkoutValues.city.trim().toLowerCase()
    )
  )

  const isWishlist = mode === 'wishlist'
  const count = isWishlist ? wishlistProducts.length : items.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0)
  const promoCodeUpper = checkoutValues.promoCode.trim().toUpperCase()
  const promoApplied = promoCodeUpper === 'VANI20' || promoCodeUpper === 'BLOOM20'
  const discount = promoApplied ? Math.round(subtotal * 0.2) : 0
  const afterDiscount = Math.max(0, subtotal - discount)
  const shipping = afterDiscount >= 1999 || afterDiscount === 0 ? 0 : 149
  const total = afterDiscount + shipping

  const handleClose = () => {
    setStep('bag')
    setError('')
    setConfirmedOrder(null)
    onClose()
  }

  const saveAddressIfNeeded = () => {
    if (
      customer &&
      saveAddress &&
      !addressAlreadySaved &&
      checkoutValues.address.trim() &&
      checkoutValues.city.trim()
    ) {
      apiRequest('/api/auth/customer/addresses', {
        method: 'POST',
        auth: 'customer',
        body: JSON.stringify({
          label: 'Home',
          line1: checkoutValues.address.trim(),
          city: checkoutValues.city.trim(),
          phone: checkoutValues.phone.trim(),
          isDefault: (customer.addresses?.length || 0) === 0,
        }),
      })
        .then((res) => {
          if (res?.customer && onCustomerUpdated) onCustomerUpdated(res.customer)
        })
        .catch(() => {})
    }
  }

  const finalizeConfirmedOrder = (order) => {
    saveAddressIfNeeded()
    setConfirmedOrder(order)
    setStep('confirmed')
    setForm({
      customerName: null,
      email: null,
      phone: null,
      address: null,
      city: null,
      promoCode: '',
      paymentMethod: 'Razorpay',
    })
    if (onOrderComplete) onOrderComplete(order)
  }

  const handlePlaceOrder = async (event) => {
    event.preventDefault()
    if (!acceptedTerms) {
      setError('Please accept our Terms & Conditions, Refund Policy, and Privacy Policy to continue.')
      return
    }
    setSubmitting(true)
    setError('')

    const orderPayload = {
      ...checkoutValues,
      items: items.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        category: item.product.category,
        size: item.size,
        price: item.product.price,
        qty: item.qty,
      })),
    }

    if (checkoutValues.paymentMethod === 'Razorpay') {
      try {
        const scriptReady = await loadRazorpayScript()
        if (!scriptReady || typeof window.Razorpay !== 'function') {
          throw new Error('Unable to load Razorpay Checkout. Please check your connection and try again.')
        }

        const session = await apiRequest('/api/orders/razorpay/create', {
          method: 'POST',
          auth: 'customer',
          body: JSON.stringify(orderPayload),
        })

        const rzp = new window.Razorpay({
          key: session.keyId,
          amount: session.amount,
          currency: session.currency || 'INR',
          name: 'Vani Garments',
          description: `Order ${session.orderNumber}`,
          order_id: session.razorpayOrderId,
          prefill: session.prefill || {
            name: checkoutValues.customerName,
            email: checkoutValues.email,
            contact: checkoutValues.phone,
          },
          notes: {
            orderNumber: session.orderNumber,
          },
          theme: {
            color: '#8c3d59',
          },
          modal: {
            ondismiss: () => {
              setSubmitting(false)
              setError('Payment cancelled. Your bag is saved — you can try again anytime.')
            },
          },
          handler: async (response) => {
            try {
              const verifiedOrder = await apiRequest('/api/orders/razorpay/verify', {
                method: 'POST',
                auth: 'customer',
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                }),
              })
              finalizeConfirmedOrder(verifiedOrder)
            } catch (verifyErr) {
              setError(verifyErr.message)
            } finally {
              setSubmitting(false)
            }
          },
        })

        rzp.on('payment.failed', (resp) => {
          setSubmitting(false)
          setError(resp?.error?.description || 'Payment failed. Please try another method or retry.')
        })

        rzp.open()
      } catch (err) {
        setError(err.message)
        setSubmitting(false)
      }
      return
    }

    try {
      const order = await apiRequest('/api/orders', {
        method: 'POST',
        auth: 'customer',
        body: JSON.stringify(orderPayload),
      })
      finalizeConfirmedOrder(order)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={`drawer-root ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <button className="drawer-overlay" type="button" aria-label="Close panel" onClick={handleClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={isWishlist ? 'Your wishlist' : 'Your shopping bag'}>
        <div className="drawer-header">
          <div>
            <p className="eyebrow">
              {step === 'checkout' ? 'Delivery details' : step === 'confirmed' ? 'Order confirmed' : 'Your selection'}
            </p>
            <h2>
              {isWishlist
                ? 'Saved pieces'
                : step === 'checkout'
                  ? 'Checkout'
                  : step === 'confirmed'
                    ? 'Thank you'
                    : 'Shopping bag'}{' '}
              {step === 'bag' && <span>({count})</span>}
            </h2>
          </div>
          <button className="icon-button" type="button" aria-label="Close panel" onClick={handleClose}>
            <CloseIcon />
          </button>
        </div>

        {step === 'confirmed' && confirmedOrder ? (
          <div className="drawer-empty">
            <span className="drawer-empty-icon"><CheckIcon size={34} /></span>
            <h3>Order {confirmedOrder.orderNumber}</h3>
            <p>
              Thank you, {confirmedOrder.customerName}. Your order for{' '}
              <strong>{formatPrice(confirmedOrder.total)}</strong> has been{' '}
              {confirmedOrder.paymentStatus === 'paid' ? 'paid and confirmed' : 'received'}.
            </p>
            {confirmedOrder.razorpayPaymentId && (
              <p style={{ fontSize: '0.82rem', opacity: 0.78 }}>
                Razorpay Payment ID: {confirmedOrder.razorpayPaymentId}
              </p>
            )}
            <button className="button button-primary" type="button" onClick={handleClose}>
              Continue shopping
            </button>
          </div>
        ) : count === 0 ? (
          <div className="drawer-empty">
            <span className="drawer-empty-icon">{isWishlist ? '♡' : '✧'}</span>
            <h3>{isWishlist ? 'Nothing saved yet' : 'Your bag is empty'}</h3>
            <p>
              {isWishlist
                ? 'Save the pieces you love and find them here whenever you return.'
                : 'Discover considered pieces worth keeping.'}
            </p>
            <button className="button button-primary" type="button" onClick={handleClose}>
              Continue browsing
            </button>
          </div>
        ) : step === 'checkout' && !isWishlist ? (
          <form className="checkout-form" onSubmit={handlePlaceOrder}>
            <div className="drawer-items checkout-fields">
              <div className="checkout-account-banner">
                {customer ? (
                  <span>Ordering as <strong>{customer.name}</strong></span>
                ) : (
                  <>
                    <span>Have an account?</span>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => {
                        handleClose()
                        if (onOpenAuth) onOpenAuth()
                      }}
                    >
                      Sign in with OTP
                    </button>
                  </>
                )}
              </div>
              <div className="checkout-field">
                <label htmlFor="co-name">Full name *</label>
                <input
                  id="co-name"
                  required
                  value={checkoutValues.customerName}
                  onChange={(e) => setForm((p) => ({ ...p, customerName: e.target.value }))}
                  placeholder="Ananya Sharma"
                />
              </div>
              <div className="checkout-field-row">
                <div className="checkout-field">
                  <label htmlFor="co-email">Email *</label>
                  <input
                    id="co-email"
                    type="email"
                    required
                    value={checkoutValues.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="ananya@email.com"
                  />
                </div>
                <div className="checkout-field">
                  <label htmlFor="co-phone">Phone *</label>
                  <input
                    id="co-phone"
                    required
                    value={checkoutValues.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="+91 9254112289"
                  />
                </div>
              </div>
              {customer?.addresses?.length > 0 && (
                <div className="checkout-saved-addresses">
                  <p className="checkout-saved-label">Saved addresses</p>
                  <div className="checkout-saved-chips">
                    {customer.addresses.map((addr) => {
                      const isSelected =
                        checkoutValues.address === addr.line1 && checkoutValues.city === addr.city
                      return (
                        <button
                          key={addr._id}
                          type="button"
                          className={`filter-chip ${isSelected ? 'is-active' : ''}`}
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              address: addr.line1,
                              city: addr.city,
                              phone: addr.phone || p.phone,
                            }))
                          }
                        >
                          {addr.label}: {addr.city}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
              <div className="checkout-field">
                <label htmlFor="co-address">Delivery address *</label>
                <input
                  id="co-address"
                  required
                  value={checkoutValues.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  placeholder="Street, apartment, landmark"
                />
              </div>
              <div className="checkout-field-row">
                <div className="checkout-field">
                  <label htmlFor="co-city">City *</label>
                  <input
                    id="co-city"
                    required
                    value={checkoutValues.city}
                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    placeholder="Mumbai"
                  />
                </div>
                <div className="checkout-field">
                  <label htmlFor="co-promo">Promo code</label>
                  <input
                    id="co-promo"
                    value={checkoutValues.promoCode}
                    onChange={(e) => setForm((p) => ({ ...p, promoCode: e.target.value }))}
                    placeholder="VANI20"
                  />
                </div>
              </div>
              {customer && !addressAlreadySaved && (
                <label className="admin-checkbox-row">
                  <input
                    type="checkbox"
                    checked={saveAddress}
                    onChange={(e) => setSaveAddress(e.target.checked)}
                  />
                  <span>Save this address to my account</span>
                </label>
              )}
              <div className="checkout-field">
                <label htmlFor="co-pay">Payment method</label>
                <select
                  id="co-pay"
                  value={checkoutValues.paymentMethod}
                  onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value }))}
                >
                  <option value="Razorpay">Pay Online (Razorpay — UPI, Card, Netbanking)</option>
                  <option value="COD">Cash on Delivery</option>
                </select>
                {checkoutValues.paymentMethod === 'Razorpay' && razorpayConfig.loaded && !razorpayConfig.razorpayEnabled && (
                  <p className="checkout-error">
                    Razorpay keys are not configured on the server yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to server/.env or select Cash on Delivery.
                  </p>
                )}
              </div>
              <label className="checkout-terms-row">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                />
                <span>
                  I agree to Vani Garments’{' '}
                  <button
                    type="button"
                    className="checkout-terms-link"
                    onClick={() => onOpenPolicy && onOpenPolicy('terms')}
                  >
                    Terms &amp; Conditions
                  </button>
                  ,{' '}
                  <button
                    type="button"
                    className="checkout-terms-link"
                    onClick={() => onOpenPolicy && onOpenPolicy('refunds')}
                  >
                    Refund &amp; Cancellation Policy
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    className="checkout-terms-link"
                    onClick={() => onOpenPolicy && onOpenPolicy('privacy')}
                  >
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>
              {error && <p className="checkout-error">{error}</p>}
            </div>

            <div className="drawer-footer">
              <div className="checkout-summary-lines">
                <div><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                {promoApplied && (
                  <div className="promo-line"><span>{promoCodeUpper} (20% off)</span><span>-{formatPrice(discount)}</span></div>
                )}
                <div><span>Shipping</span><span>{shipping === 0 ? 'Complimentary' : formatPrice(shipping)}</span></div>
              </div>
              <div className="subtotal-row">
                <span>Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>
              <div className="checkout-actions">
                <button className="button button-outline" type="button" onClick={() => setStep('bag')}>
                  Back
                </button>
                <button className="button button-primary drawer-checkout" type="submit" disabled={submitting}>
                  {submitting
                    ? checkoutValues.paymentMethod === 'Razorpay'
                      ? 'Opening Razorpay...'
                      : 'Placing order...'
                    : checkoutValues.paymentMethod === 'Razorpay'
                      ? `Pay ${formatPrice(total)}`
                      : 'Place order'}
                </button>
              </div>
            </div>
          </form>
        ) : (
          <>
            <div className="drawer-items">
              {isWishlist
                ? wishlistProducts.map((product) => (
                    <div className="drawer-item" key={product.id}>
                      <div className="drawer-thumb">
                        <ProductVisual product={product} />
                      </div>
                      <div className="drawer-item-info">
                        <h3>{product.name}</h3>
                        <p className="drawer-item-category">{product.category}</p>
                        <strong>{formatPrice(product.price)}</strong>
                        <div className="drawer-item-actions">
                          <button
                            className="text-button"
                            type="button"
                            onClick={() => onAddToBag(product, 'M')}
                          >
                            Add to bag
                          </button>
                          <button
                            className="text-button muted"
                            type="button"
                            onClick={() => onToggleWishlist(product.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <button
                        className="drawer-remove"
                        type="button"
                        aria-label={`Remove ${product.name} from wishlist`}
                        onClick={() => onToggleWishlist(product.id)}
                      >
                        <CloseIcon size={15} />
                      </button>
                    </div>
                  ))
                : items.map((item) => (
                    <div className="drawer-item" key={`${item.product.id}-${item.size}`}>
                      <div className="drawer-thumb">
                        <ProductVisual product={item.product} />
                      </div>
                      <div className="drawer-item-info">
                        <h3>{item.product.name}</h3>
                        <p className="drawer-item-category">Size {item.size} · {item.product.category}</p>
                        <strong>{formatPrice(item.product.price)}</strong>
                        <div className="qty-row">
                          <div className="qty-control">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.product.name}`}
                              onClick={() => onQtyChange(item.product.id, item.size, -1)}
                            >
                              <MinusIcon size={13} />
                            </button>
                            <span>{item.qty}</span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.product.name}`}
                              onClick={() => onQtyChange(item.product.id, item.size, 1)}
                            >
                              <PlusIcon size={13} />
                            </button>
                          </div>
                          <button
                            className="drawer-remove-inline"
                            type="button"
                            aria-label={`Remove ${item.product.name}`}
                            onClick={() => onRemove(item.product.id, item.size)}
                          >
                            <TrashIcon size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
            </div>

            {!isWishlist && (
              <div className="drawer-footer">
                <div className="subtotal-row">
                  <span>Subtotal</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>
                <p className="shipping-note">
                  {subtotal >= 1999
                    ? 'Complimentary shipping unlocked.'
                    : `Add ${formatPrice(1999 - subtotal)} more for complimentary shipping.`}
                </p>
                <button
                  className="button button-primary drawer-checkout"
                  type="button"
                  onClick={() => setStep('checkout')}
                >
                  <BagIcon size={18} /> Checkout
                </button>
                <p className="secure-note">
                  <ShieldIcon size={15} /> Secure checkout · 7-day returns
                </p>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  )
}
