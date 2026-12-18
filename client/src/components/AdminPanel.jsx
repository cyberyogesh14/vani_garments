import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../lib/api.js'
import { formatPrice } from '../data/products.js'
import ProductVisual from './ProductVisual.jsx'
import { CheckIcon, CloseIcon, EyeIcon, EyeOffIcon, FlowerIcon, SearchIcon, TrashIcon } from './Icons.jsx'

const GARMENT_TYPES = ['dress', 'coord', 'top', 'skirt', 'slip', 'kurta', 'jacket']
const CATEGORIES = ['Dresses', 'Tops', 'Skirts', 'Co-ords', 'Ethnic', 'Outerwear']
const PRODUCT_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

const DEFAULT_SIZE_STOCK = { XS: 4, S: 6, M: 8, L: 6, XL: 4, XXL: 0 }

function distributeLegacyStock(total = 20) {
  const n = Math.max(0, Math.floor(Number(total) || 0))
  const base = Math.floor(n / 5)
  const rem = n % 5
  return {
    XS: base,
    S: base + (rem >= 1 ? 1 : 0),
    M: base + (rem >= 2 ? 1 : 0),
    L: base + (rem >= 3 ? 1 : 0),
    XL: base + (rem >= 4 ? 1 : 0),
    XXL: 0,
  }
}

const EMPTY_PRODUCT = {
  name: '',
  sku: '',
  category: 'Dresses',
  type: 'dress',
  price: '',
  oldPrice: '',
  badge: 'New',
  fabric: '',
  fit: '',
  care: '',
  description: '',
  sizeStock: { ...DEFAULT_SIZE_STOCK },
  active: true,
  image: '',
  imagePublicId: '',
  primaryHex: '#C98BA1',
  secondaryHex: '#A9617D',
  accentHex: '#EEDCE1',
  colors: [
    { name: 'Dusty Rose', hex: '#C98BA1' },
    { name: 'Blush', hex: '#EEDCE1' },
  ],
}

export default function AdminPanel({ onBackToStore, onCatalogChanged, showToast }) {
  const [authed, setAuthed] = useState(false)
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [otpRequired, setOtpRequired] = useState(false)
  const [adminOtp, setAdminOtp] = useState('')
  const [loginInfo, setLoginInfo] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginSubmitting, setLoginSubmitting] = useState(false)
  const [tab, setTab] = useState('orders')
  const [loading, setLoading] = useState(false)

  const [overview, setOverview] = useState({
    revenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    productsCount: 0,
    subscribersCount: 0,
    customersCount: 0,
  })
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [customers, setCustomers] = useState([])
  const [subscribers, setSubscribers] = useState([])
  const [orderFilter, setOrderFilter] = useState('all')
  const [productSearch, setProductSearch] = useState('')
  const [customerSearch, setCustomerSearch] = useState('')

  const [showProductForm, setShowProductForm] = useState(false)
  const [editingProductId, setEditingProductId] = useState(null)
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [savingProduct, setSavingProduct] = useState(false)

  // UPI verification
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [paymentSearch, setPaymentSearch] = useState('')
  const [verifyingId, setVerifyingId] = useState(null)
  const [rejectingId, setRejectingId] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [rejectOpenId, setRejectOpenId] = useState(null)

  const fetchAdminBundle = useCallback(async () => {
    const [ov, ord, prod, cust, sub] = await Promise.all([
      apiRequest('/api/admin/overview'),
      apiRequest('/api/orders'),
      apiRequest('/api/products?all=true'),
      apiRequest('/api/admin/customers'),
      apiRequest('/api/newsletter'),
    ])
    setOverview(ov)
    setOrders(ord)
    setProducts(prod)
    setCustomers(cust)
    setSubscribers(sub)
  }, [])

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      await fetchAdminBundle()
    } catch (err) {
      if (err.message.toLowerCase().includes('token') || err.status === 401) {
        setAuthed(false)
      } else {
        showToast(err.message)
      }
    } finally {
      setLoading(false)
    }
  }, [fetchAdminBundle, showToast])

  useEffect(() => {
    let active = true
    apiRequest('/api/auth/me')
      .then((data) => {
        if (active) setAuthed(Boolean(data?.admin))
      })
      .catch(() => {
        // Not signed in yet
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!authed) return undefined
    let active = true
    Promise.all([
      apiRequest('/api/admin/overview'),
      apiRequest('/api/orders'),
      apiRequest('/api/products?all=true'),
      apiRequest('/api/admin/customers'),
      apiRequest('/api/newsletter'),
    ])
      .then(([ov, ord, prod, cust, sub]) => {
        if (!active) return
        setOverview(ov)
        setOrders(ord)
        setProducts(prod)
        setCustomers(cust)
        setSubscribers(sub)
      })
      .catch((err) => {
        if (!active) return
        if (err.message.toLowerCase().includes('token') || err.status === 401) {
          setAuthed(false)
        } else {
          showToast(err.message)
        }
      })
    return () => {
      active = false
    }
  }, [authed, showToast])

  const handleLogin = async (event) => {
    event.preventDefault()
    setLoginError('')
    setLoginInfo('')
    setLoginSubmitting(true)
    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginForm),
      })
      if (res?.requiresOtp) {
        setOtpRequired(true)
        setAdminOtp('')
        setLoginInfo(res.message || 'Verification code sent to your admin email.')
      } else {
        setAuthed(true)
      }
    } catch (err) {
      setLoginError(err.message)
    } finally {
      setLoginSubmitting(false)
    }
  }

  const handleVerifyAdminOtp = async (event) => {
    event.preventDefault()
    setLoginError('')
    setLoginSubmitting(true)
    try {
      await apiRequest('/api/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ otp: adminOtp.trim() }),
      })
      setOtpRequired(false)
      setAdminOtp('')
      setLoginForm({ email: '', password: '' })
      setAuthed(true)
    } catch (err) {
      setLoginError(err.message)
    } finally {
      setLoginSubmitting(false)
    }
  }

  const handleLogout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' })
    } catch {
      // Ignore logout request errors
    }
    setAuthed(false)
    setOtpRequired(false)
  }

  const handleOrderStatus = async (orderId, status) => {
    try {
      const updated = await apiRequest(`/api/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      setOrders((prev) => prev.map((o) => (o._id === orderId ? updated : o)))
      loadData()
      showToast(`Order ${updated.orderNumber} marked ${status}`)
    } catch (err) {
      showToast(err.message)
    }
  }

  const handleDeleteOrder = async (orderId) => {
    try {
      await apiRequest(`/api/orders/${orderId}`, { method: 'DELETE' })
      setOrders((prev) => prev.filter((o) => o._id !== orderId))
      loadData()
      showToast('Order removed')
    } catch (err) {
      showToast(err.message)
    }
  }

  const handleVerifyPayment = async (orderId) => {
    if (!window.confirm('Verify this UPI payment after checking the actual transaction in your UPI account?')) return
    setVerifyingId(orderId)
    try {
      const updated = await apiRequest(`/api/orders/${orderId}/payment/verify`, { method: 'PATCH' })
      setOrders((prev) => prev.map((o) => (o._id === orderId ? updated : o)))
      showToast(`Payment verified for ${updated.orderNumber}`)
      loadData()
    } catch (err) {
      showToast(err.message)
    } finally {
      setVerifyingId(null)
    }
  }

  const handleRejectPayment = async (orderId) => {
    const reason = rejectReason.trim()
    if (reason.length < 5) {
      showToast('Please enter a rejection reason (min 5 characters).')
      return
    }
    setRejectingId(orderId)
    try {
      const updated = await apiRequest(`/api/orders/${orderId}/payment/reject`, {
        method: 'PATCH',
        body: JSON.stringify({ reason }),
      })
      setOrders((prev) => prev.map((o) => (o._id === orderId ? updated : o)))
      setRejectOpenId(null)
      setRejectReason('')
      showToast(`Payment rejected for ${updated.orderNumber}`)
      loadData()
    } catch (err) {
      showToast(err.message)
    } finally {
      setRejectingId(null)
    }
  }

  const openNewProduct = () => {
    setEditingProductId(null)
    setProductForm(EMPTY_PRODUCT)
    setShowProductForm(true)
  }

  const openEditProduct = (product) => {
    setEditingProductId(product.id)
    const sizeStock = product.hasSizeStock && product.sizeStock
      ? {
          XS: Number(product.sizeStock.XS ?? 0),
          S: Number(product.sizeStock.S ?? 0),
          M: Number(product.sizeStock.M ?? 0),
          L: Number(product.sizeStock.L ?? 0),
          XL: Number(product.sizeStock.XL ?? 0),
          XXL: Number(product.sizeStock.XXL ?? 0),
        }
      : distributeLegacyStock(product.stock ?? 20)

    const primaryHex = product.palette?.primary || '#C98BA1'
    const secondaryHex = product.palette?.secondary || '#A9617D'
    const accentHex = product.palette?.accent || '#EEDCE1'

    setProductForm({
      name: product.name,
      sku: product.sku || '',
      category: product.category,
      type: product.type,
      price: product.price,
      oldPrice: product.oldPrice,
      badge: product.badge || '',
      fabric: product.fabric || '',
      fit: product.fit || '',
      care: product.care || '',
      description: product.description,
      sizeStock,
      active: product.active !== false,
      image: product.image || '',
      imagePublicId: product.imagePublicId || '',
      primaryHex,
      secondaryHex,
      accentHex,
      colors:
        Array.isArray(product.colors) && product.colors.length > 0
          ? product.colors.map((c) => ({ name: c.name, hex: c.hex }))
          : [{ name: 'Rose', hex: primaryHex }],
    })
    setShowProductForm(true)
    window.scrollTo({ top: 260, behavior: 'smooth' })
  }

  const handlePhotoUpload = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setUploadingPhoto(true)
    try {
      const body = new FormData()
      body.append('photo', file)
      const result = await apiRequest('/api/admin/upload', {
        method: 'POST',
        body,
      })
      setProductForm((prev) => ({
        ...prev,
        image: result.url,
        imagePublicId: result.publicId || '',
      }))
      showToast('Photo uploaded to Cloudinary')
    } catch (err) {
      showToast(err.message)
    } finally {
      setUploadingPhoto(false)
    }
  }

  const formTotalStock = PRODUCT_SIZES.reduce(
    (sum, size) => sum + Math.max(0, Math.floor(Number(productForm.sizeStock?.[size] || 0))),
    0
  )

  const handleSizeStockChange = (size, value) => {
    const qty = Math.max(0, Math.floor(Number(value || 0)))
    setProductForm((prev) => ({
      ...prev,
      sizeStock: {
        ...prev.sizeStock,
        [size]: qty,
      },
    }))
  }

  const handleSaveProduct = async (event) => {
    event.preventDefault()
    setSavingProduct(true)
    const cleanColors = (productForm.colors || [])
      .map((c) => ({ name: (c.name || '').trim(), hex: c.hex || '#C98BA1' }))
      .filter((c) => c.name)

    const payload = {
      name: productForm.name.trim(),
      sku: productForm.sku.trim(),
      category: productForm.category,
      type: productForm.type,
      price: Number(productForm.price),
      oldPrice: Number(productForm.oldPrice || productForm.price),
      badge: productForm.badge.trim(),
      fabric: productForm.fabric.trim(),
      fit: productForm.fit.trim(),
      care: productForm.care.trim(),
      description: productForm.description.trim(),
      sizeStock: productForm.sizeStock,
      stock: formTotalStock,
      active: Boolean(productForm.active),
      image: productForm.image.trim(),
      imagePublicId: productForm.imagePublicId.trim(),
      palette: {
        primary: productForm.primaryHex,
        secondary: productForm.secondaryHex,
        accent: productForm.accentHex,
      },
      colors:
        cleanColors.length > 0
          ? cleanColors
          : [
              { name: 'Rose', hex: productForm.primaryHex },
              { name: 'Blush', hex: productForm.accentHex },
            ],
    }

    try {
      if (editingProductId) {
        await apiRequest(`/api/products/${editingProductId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
        showToast('Piece updated in collection')
      } else {
        await apiRequest('/api/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        showToast('New piece added to collection')
      }
      setShowProductForm(false)
      setEditingProductId(null)
      setProductForm(EMPTY_PRODUCT)
      await loadData()
      if (onCatalogChanged) onCatalogChanged()
    } catch (err) {
      showToast(err.message)
    } finally {
      setSavingProduct(false)
    }
  }

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}" from the collection?`)) return
    try {
      await apiRequest(`/api/products/${product.id}`, { method: 'DELETE' })
      if (editingProductId === product.id) {
        setShowProductForm(false)
        setEditingProductId(null)
      }
      showToast(`${product.name} deleted`)
      await loadData()
      if (onCatalogChanged) onCatalogChanged()
    } catch (err) {
      showToast(err.message)
    }
  }

  const visibleOrders =
    orderFilter === 'all' ? orders : orders.filter((o) => o.status === orderFilter)

  const upiOrders = useMemo(() => orders.filter((o) => o.paymentMethod === 'UPI'), [orders])
  const visibleUpiOrders = useMemo(() => {
    const q = paymentSearch.trim().toLowerCase()
    return upiOrders.filter((o) => {
      const statusOk =
        paymentFilter === 'all' ||
        (paymentFilter === 'pending' && o.paymentStatus === 'pending') ||
        (paymentFilter === 'verified' && o.paymentStatus === 'verified') ||
        (paymentFilter === 'rejected' && o.paymentStatus === 'rejected')
      if (!statusOk) return false
      if (!q) return true
      return [o.orderNumber, o.customerName, o.phone, o.email, o.transactionId]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    })
  }, [upiOrders, paymentFilter, paymentSearch])

  const visibleProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase()
    if (!q) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        String(p.id).includes(q)
    )
  }, [products, productSearch])

  const visibleCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase()
    if (!q) return customers
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q)
    )
  }, [customers, customerSearch])

  if (!authed) {
    return (
      <section className="admin-shell section-wrap">
        <div className="admin-login-card">
          <div className="admin-login-head">
            <FlowerIcon size={28} className="brand-flower" />
            <p className="eyebrow">Vani Garments</p>
            <h1>Admin <span className="script">atelier</span></h1>
            <p className="admin-sub">Sign in to manage orders, collection pieces, customers and subscribers.</p>
          </div>

          {otpRequired ? (
            <form onSubmit={handleVerifyAdminOtp} className="admin-login-form">
              <div className="checkout-field">
                <label htmlFor="admin-otp">6-digit verification code</label>
                <input
                  id="admin-otp"
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  autoComplete="one-time-code"
                  value={adminOtp}
                  onChange={(e) => setAdminOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                />
              </div>
              {loginInfo && <p className="auth-alert auth-alert-info">{loginInfo}</p>}
              {loginError && <p className="checkout-error">{loginError}</p>}
              <button
                type="submit"
                className="button button-primary drawer-checkout"
                disabled={loginSubmitting}
              >
                {loginSubmitting ? 'Verifying...' : 'Verify & sign in'}
              </button>
              <button
                type="button"
                className="text-button admin-back-link"
                onClick={() => {
                  setOtpRequired(false)
                  setAdminOtp('')
                  setLoginError('')
                  setLoginInfo('')
                }}
              >
                ← Back to credentials
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="admin-login-form">
              <div className="checkout-field">
                <label htmlFor="admin-email">Email</label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={loginForm.email}
                  onChange={(e) => setLoginForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="admin@vanigarments.in"
                />
              </div>
              <div className="checkout-field">
                <label htmlFor="admin-password">Password</label>
                <div className="password-input-wrap">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginForm.password}
                    onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Enter admin password"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                  </button>
                </div>
              </div>
              {loginError && <p className="checkout-error">{loginError}</p>}
              <button
                type="submit"
                className="button button-primary drawer-checkout"
                disabled={loginSubmitting}
              >
                {loginSubmitting ? 'Checking...' : 'Sign in'}
              </button>
            </form>
          )}

          <button type="button" className="text-button admin-back-link" onClick={onBackToStore}>
            ← Return to storefront
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="admin-shell section-wrap">
      <div className="admin-top">
        <div>
          <p className="eyebrow">Vani Garments · Atelier</p>
          <h1>Store <span className="script">admin</span> panel</h1>
        </div>
        <div className="admin-top-actions">
          <button type="button" className="button button-outline" onClick={onBackToStore}>
            ← Back to store
          </button>
          <button type="button" className="button button-outline" onClick={loadData}>
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button type="button" className="button button-dark" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </div>

      <div className="admin-stats admin-stats-5">
        <div className="admin-stat-card">
          <span>Total revenue</span>
          <strong>{formatPrice(overview.revenue)}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Orders</span>
          <strong>{overview.totalOrders}</strong>
          <small>{overview.pendingOrders} pending</small>
        </div>
        <div className="admin-stat-card">
          <span>Collection pieces</span>
          <strong>{overview.productsCount}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Customers</span>
          <strong>{overview.customersCount ?? customers.length}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Subscribers</span>
          <strong>{overview.subscribersCount}</strong>
        </div>
      </div>

      <div className="admin-tabs">
        {[
          { id: 'orders', label: `Orders (${orders.length})` },
      { id: 'payments', label: `UPI Verification (${orders.filter(o=>o.paymentMethod==='UPI').length})` },
          { id: 'products', label: `Collection (${products.length})` },
          { id: 'customers', label: `Customers (${customers.length})` },
          { id: 'subscribers', label: `Subscribers (${subscribers.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            className={`filter-chip ${tab === item.id ? 'is-active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="admin-section">
          <div className="admin-bar">
            <h2>Customer orders</h2>
            <div className="admin-filter-pills">
              {['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`filter-chip ${orderFilter === st ? 'is-active' : ''}`}
                  onClick={() => setOrderFilter(st)}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {visibleOrders.length === 0 ? (
            <div className="empty-state">
              <span>✧</span>
              <h3>No orders yet</h3>
              <p>Orders placed through the shopping bag checkout will appear here.</p>
            </div>
          ) : (
            <div className="admin-orders-list">
              {visibleOrders.map((order) => (
                <article className="admin-order-card" key={order._id}>
                  <div className="admin-order-head">
                    <div>
                      <span className="admin-order-num">{order.orderNumber}</span>
                      <h3>{order.customerName}</h3>
                      <p>
                        {order.email} · {order.phone} · {order.city}
                      </p>
                      <p className="admin-order-address">{order.address}</p>
                    </div>
                    <div className="admin-order-controls">
                      <strong className="admin-order-total">{formatPrice(order.total)}</strong>
                      <select
                        value={order.status}
                        onChange={(e) => handleOrderStatus(order._id, e.target.value)}
                      >
                        <option value="pending">pending</option>
                        <option value="confirmed">confirmed</option>
                        <option value="shipped">shipped</option>
                        <option value="delivered">delivered</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                      <button
                        type="button"
                        className="icon-button"
                        aria-label="Delete order"
                        onClick={() => handleDeleteOrder(order._id)}
                      >
                        <TrashIcon size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="admin-order-items">
                    {order.items.map((item, idx) => (
                      <span key={idx} className="admin-item-pill">
                        {item.name} · Size {item.size} × {item.qty} ({formatPrice(item.price)})
                      </span>
                    ))}
                    <span className="admin-item-pill muted">
                      {order.paymentMethod}
                      {order.paymentStatus ? ` · ${order.paymentStatus}` : ''}
                      {order.transactionId ? ` · UTR: ${order.transactionId}` : ''}
                      {order.promoCode ? ` · ${order.promoCode}` : ''}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'payments' && (
        <div className="admin-section">
          <div className="admin-bar">
            <h2>UPI Payment Verification</h2>
            <div className="admin-bar-tools">
              <label className="shop-search admin-search-box">
                <SearchIcon size={16} />
                <input
                  type="search"
                  value={paymentSearch}
                  placeholder="Search order / phone / UTR..."
                  aria-label="Search UPI payments"
                  onChange={(e) => setPaymentSearch(e.target.value)}
                />
              </label>
            </div>
          </div>
          <div className="admin-filter-pills" style={{ marginBottom: '1rem' }}>
            {[
              { id: 'all', label: 'All payments' },
              { id: 'pending', label: 'Pending verification' },
              { id: 'verified', label: 'Verified' },
              { id: 'rejected', label: 'Rejected' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-chip ${paymentFilter === f.id ? 'is-active' : ''}`}
                onClick={() => setPaymentFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <p className="admin-note">Manual check required: verify the UTR in your actual UPI account before approving. A UTR or screenshot is not automatic proof of payment.</p>

          {visibleUpiOrders.length === 0 ? (
            <div className="empty-state">
              <span>✧</span>
              <h3>No UPI payments found</h3>
              <p>Manual UPI orders matching this filter will appear here.</p>
            </div>
          ) : (
            <div className="admin-orders-list">
              {visibleUpiOrders.map((order) => (
                <article className="admin-order-card" key={order._id}>
                  <div className="admin-order-head">
                    <div>
                      <span className="admin-order-num">{order.orderNumber}</span>
                      <h3>{order.customerName}</h3>
                      <p>{order.phone} · {order.email}</p>
                      <p className="admin-order-address">{order.address}, {order.city}</p>
                    </div>
                    <div className="admin-order-controls">
                      <strong className="admin-order-total">{formatPrice(order.total)}</strong>
                      <span className={`auth-status-pill status-${order.paymentStatus === 'verified' ? 'delivered' : order.paymentStatus === 'rejected' ? 'cancelled' : 'pending'}`}>
                        {order.paymentStatus === 'pending' ? 'Pending verification' : order.paymentStatus}
                      </span>
                    </div>
                  </div>

                  <div className="admin-order-items">
                    <span className="admin-item-pill"><strong>UTR / Txn ID:</strong>&nbsp;{order.transactionId || '—'}</span>
                    <span className="admin-item-pill muted">Order date: {new Date(order.createdAt).toLocaleString()}</span>
                    <span className="admin-item-pill muted">Order status: {order.status}</span>
                  </div>

                  {order.paymentScreenshotUrl && (
                    <div className="admin-payment-proof">
                      <p className="admin-photo-title">Payment screenshot</p>
                      <a href={order.paymentScreenshotUrl} target="_blank" rel="noreferrer" className="admin-proof-link">
                        <img src={order.paymentScreenshotUrl} alt={`Payment proof for ${order.orderNumber}`} className="admin-proof-thumb" loading="lazy" />
                      </a>
                    </div>
                  )}

                  {order.paymentRejectionReason && (
                    <p className="admin-wa-error" style={{ marginTop: '0.5rem' }}><strong>Rejection reason:</strong> {order.paymentRejectionReason}</p>
                  )}

                  <div className="admin-payment-actions">
                    {order.paymentStatus === 'pending' && (
                      <>
                        <button
                          type="button"
                          className="button button-primary"
                          disabled={verifyingId === order._id}
                          onClick={() => handleVerifyPayment(order._id)}
                        >
                          {verifyingId === order._id ? 'Verifying...' : 'Verify payment'}
                        </button>
                        <button
                          type="button"
                          className="button button-outline"
                          onClick={() => { setRejectOpenId(rejectOpenId === order._id ? null : order._id); setRejectReason('') }}
                        >
                          Reject payment
                        </button>
                      </>
                    )}
                    {order.paymentStatus === 'verified' && (
                      <span className="admin-wa-detail">Verified by {order.paymentVerifiedBy || 'admin'}{order.paymentVerifiedAt ? ` on ${new Date(order.paymentVerifiedAt).toLocaleString()}` : ''}</span>
                    )}
                    {order.paymentStatus === 'rejected' && (
                      <span className="admin-wa-detail">Rejected. Customer was notified with reason.</span>
                    )}
                  </div>

                  {rejectOpenId === order._id && order.paymentStatus === 'pending' && (
                    <div className="admin-reject-box">
                      <label className="checkout-field">
                        <span>Rejection reason (required)</span>
                        <textarea
                          rows={3}
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="e.g. UTR not found in UPI account / amount mismatch / duplicate screenshot"
                        />
                      </label>
                      <div className="checkout-actions">
                        <button type="button" className="button button-outline" onClick={() => { setRejectOpenId(null); setRejectReason('') }}>Cancel</button>
                        <button type="button" className="button button-dark" disabled={rejectingId === order._id} onClick={() => handleRejectPayment(order._id)}>
                          {rejectingId === order._id ? 'Rejecting...' : 'Confirm rejection'}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'products' && (
        <div className="admin-section">
          <div className="admin-bar">
            <h2>Vani Garments catalog</h2>
            <div className="admin-bar-tools">
              <label className="shop-search admin-search-box">
                <SearchIcon size={16} />
                <input
                  type="search"
                  value={productSearch}
                  placeholder="Search pieces..."
                  aria-label="Search collection pieces"
                  onChange={(e) => setProductSearch(e.target.value)}
                />
              </label>
              <button type="button" className="button button-primary" onClick={openNewProduct}>
                + Add new piece
              </button>
            </div>
          </div>

          {showProductForm && (
            <form className="admin-product-form" onSubmit={handleSaveProduct}>
              <div className="admin-form-head">
                <h3>{editingProductId ? `Edit piece #${editingProductId}` : 'Add new piece'}</h3>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Close product form"
                  onClick={() => setShowProductForm(false)}
                >
                  <CloseIcon size={16} />
                </button>
              </div>

              <div className="admin-photo-uploader">
                <div className="admin-photo-preview">
                  <ProductVisual
                    product={{
                      name: productForm.name,
                      type: productForm.type,
                      image: productForm.image,
                      palette: {
                        primary: productForm.primaryHex,
                        secondary: productForm.secondaryHex,
                        accent: productForm.accentHex,
                      },
                    }}
                  />
                </div>
                <div className="admin-photo-controls">
                  <p className="admin-photo-title">Product photo (Cloudinary)</p>
                  <p className="admin-photo-hint">
                    Upload a JPG, PNG, WebP, or AVIF photo (max 5 MB), or leave empty to use the illustrated silhouette.
                  </p>
                  <div className="admin-photo-buttons">
                    <label className={`button button-outline admin-upload-btn ${uploadingPhoto ? 'is-disabled' : ''}`}>
                      {uploadingPhoto ? 'Uploading...' : productForm.image ? 'Change photo' : 'Upload photo'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        disabled={uploadingPhoto}
                        onChange={handlePhotoUpload}
                        hidden
                      />
                    </label>
                    {productForm.image && (
                      <button
                        type="button"
                        className="text-button muted"
                        onClick={() =>
                          setProductForm((p) => ({ ...p, image: '', imagePublicId: '' }))
                        }
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                  <div className="checkout-field">
                    <label htmlFor="prod-image-url">Or paste image URL</label>
                    <input
                      id="prod-image-url"
                      type="url"
                      value={productForm.image}
                      onChange={(e) =>
                        setProductForm((p) => ({
                          ...p,
                          image: e.target.value,
                          imagePublicId: e.target.value === p.image ? p.imagePublicId : '',
                        }))
                      }
                      placeholder="https://res.cloudinary.com/..."
                    />
                  </div>
                </div>
              </div>

              <div className="admin-form-grid">
                <div className="checkout-field">
                  <label htmlFor="prod-name">Name *</label>
                  <input
                    id="prod-name"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Blush Linen Midi"
                  />
                </div>
                <div className="checkout-field">
                  <label htmlFor="prod-cat">Category *</label>
                  <select
                    id="prod-cat"
                    value={productForm.category}
                    onChange={(e) => setProductForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="checkout-field">
                  <label htmlFor="prod-type">Garment silhouette</label>
                  <select
                    id="prod-type"
                    value={productForm.type}
                    onChange={(e) => setProductForm((p) => ({ ...p, type: e.target.value }))}
                  >
                    {GARMENT_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="checkout-field">
                  <label htmlFor="prod-price">Price (₹) *</label>
                  <input
                    id="prod-price"
                    type="number"
                    min="0"
                    required
                    value={productForm.price}
                    onChange={(e) => setProductForm((p) => ({ ...p, price: e.target.value }))}
                  />
                </div>
                <div className="checkout-field">
                  <label htmlFor="prod-oldprice">Compare-at price (₹)</label>
                  <input
                    id="prod-oldprice"
                    type="number"
                    min="0"
                    value={productForm.oldPrice}
                    onChange={(e) => setProductForm((p) => ({ ...p, oldPrice: e.target.value }))}
                  />
                </div>
                <div className="checkout-field">
                  <label htmlFor="prod-badge">Badge</label>
                  <input
                    id="prod-badge"
                    value={productForm.badge}
                    onChange={(e) => setProductForm((p) => ({ ...p, badge: e.target.value }))}
                    placeholder="New / Bestseller / Sale"
                  />
                </div>
                <div className="checkout-field">
                  <label htmlFor="prod-sku">SKU / Style code</label>
                  <input
                    id="prod-sku"
                    value={productForm.sku}
                    onChange={(e) => setProductForm((p) => ({ ...p, sku: e.target.value }))}
                    placeholder="BB-DRS-009"
                  />
                </div>
                <div className="checkout-field">
                  <label>Primary / Secondary hex</label>
                  <div className="checkout-field-row">
                    <input
                      type="color"
                      aria-label="Primary colour"
                      value={productForm.primaryHex}
                      onChange={(e) => setProductForm((p) => ({ ...p, primaryHex: e.target.value }))}
                    />
                    <input
                      type="color"
                      aria-label="Secondary colour"
                      value={productForm.secondaryHex}
                      onChange={(e) => setProductForm((p) => ({ ...p, secondaryHex: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="checkout-field">
                  <label htmlFor="prod-fabric">Fabric / Material</label>
                  <input
                    id="prod-fabric"
                    value={productForm.fabric}
                    onChange={(e) => setProductForm((p) => ({ ...p, fabric: e.target.value }))}
                    placeholder="100% Breathable Cotton"
                  />
                </div>
                <div className="checkout-field">
                  <label htmlFor="prod-fit">Fit &amp; silhouette</label>
                  <input
                    id="prod-fit"
                    value={productForm.fit}
                    onChange={(e) => setProductForm((p) => ({ ...p, fit: e.target.value }))}
                    placeholder="Relaxed fit / Fit & flare"
                  />
                </div>
                <div className="checkout-field">
                  <label htmlFor="prod-care">Care instructions</label>
                  <input
                    id="prod-care"
                    value={productForm.care}
                    onChange={(e) => setProductForm((p) => ({ ...p, care: e.target.value }))}
                    placeholder="Gentle cold wash"
                  />
                </div>
              </div>

              <div className="admin-size-stock-box">
                <div className="admin-size-stock-head">
                  <div>
                    <p className="admin-photo-title">Inventory by size</p>
                    <p className="admin-photo-hint">
                      Set exact stock for XS, S, M, L, XL &amp; XXL — total updates automatically.
                    </p>
                  </div>
                  <div className="admin-size-stock-actions">
                    <span className="admin-total-stock-pill">Total stock: {formTotalStock}</span>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() =>
                        setProductForm((p) => ({
                          ...p,
                          sizeStock: { XS: 5, S: 5, M: 5, L: 5, XL: 5, XXL: 5 },
                        }))
                      }
                    >
                      Set all 5
                    </button>
                  </div>
                </div>
                <div className="admin-size-stock-grid">
                  {PRODUCT_SIZES.map((size) => (
                    <div className="admin-size-input-card" key={size}>
                      <label htmlFor={`stock-${size}`}>{size}</label>
                      <input
                        id={`stock-${size}`}
                        type="number"
                        min="0"
                        value={productForm.sizeStock?.[size] ?? 0}
                        onChange={(e) => handleSizeStockChange(size, e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-colors-box">
                <div className="admin-size-stock-head">
                  <p className="admin-photo-title">Available colour swatches</p>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() =>
                      setProductForm((p) => ({
                        ...p,
                        colors: [...(p.colors || []), { name: 'New shade', hex: '#C98BA1' }],
                      }))
                    }
                  >
                    + Add colour
                  </button>
                </div>
                <div className="admin-colors-list">
                  {(productForm.colors || []).map((col, idx) => (
                    <div className="admin-color-row" key={idx}>
                      <input
                        type="color"
                        aria-label={`Colour ${idx + 1} hex`}
                        value={col.hex}
                        onChange={(e) =>
                          setProductForm((p) => ({
                            ...p,
                            colors: p.colors.map((c, i) => (i === idx ? { ...c, hex: e.target.value } : c)),
                          }))
                        }
                      />
                      <input
                        type="text"
                        aria-label={`Colour ${idx + 1} name`}
                        value={col.name}
                        placeholder="Dusty Rose"
                        onChange={(e) =>
                          setProductForm((p) => ({
                            ...p,
                            colors: p.colors.map((c, i) => (i === idx ? { ...c, name: e.target.value } : c)),
                          }))
                        }
                      />
                      {productForm.colors.length > 1 && (
                        <button
                          type="button"
                          className="icon-button"
                          aria-label="Remove colour"
                          onClick={() =>
                            setProductForm((p) => ({
                              ...p,
                              colors: p.colors.filter((_, i) => i !== idx),
                            }))
                          }
                        >
                          <CloseIcon size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="checkout-field">
                <label htmlFor="prod-desc">Description *</label>
                <textarea
                  id="prod-desc"
                  rows={3}
                  required
                  value={productForm.description}
                  onChange={(e) => setProductForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="A thoughtful description of fabric, silhouette and occasion."
                />
              </div>

              <label className="admin-checkbox-row">
                <input
                  type="checkbox"
                  checked={productForm.active}
                  onChange={(e) => setProductForm((p) => ({ ...p, active: e.target.checked }))}
                />
                <span>Visible on storefront</span>
              </label>

              <div className="checkout-actions">
                <button
                  type="button"
                  className="button button-outline"
                  onClick={() => setShowProductForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={uploadingPhoto || savingProduct}
                >
                  {savingProduct
                    ? 'Saving...'
                    : editingProductId
                      ? 'Save changes'
                      : 'Create piece'}
                </button>
              </div>
            </form>
          )}

          {visibleProducts.length === 0 ? (
            <div className="empty-state">
              <span>✧</span>
              <h3>No matching pieces</h3>
              <p>Add a new piece or clear your search filter.</p>
            </div>
          ) : (
            <div className="admin-products-grid">
              {visibleProducts.map((product) => (
                <article className="admin-product-card" key={product.id}>
                  <div className="admin-product-thumb">
                    <ProductVisual product={product} />
                  </div>
                  <div className="admin-product-body">
                    <div className="admin-product-meta-top">
                      <span className="admin-order-num">
                        #{product.id} · {product.category}{product.sku ? ` · ${product.sku}` : ''}
                      </span>
                      {product.active === false && (
                        <span className="admin-hidden-pill">Hidden</span>
                      )}
                    </div>
                    <h3>{product.name}</h3>
                    <p>
                      <strong>{formatPrice(product.price)}</strong>{' '}
                      <del>{formatPrice(product.oldPrice)}</del> · Total stock: {product.stock ?? 20}
                    </p>
                    {product.hasSizeStock && product.sizeStock && (
                      <div className="admin-card-size-pills">
                        {PRODUCT_SIZES.map((sz) => {
                          const qty = Number(product.sizeStock[sz] ?? 0)
                          return (
                            <span
                              key={sz}
                              className={`admin-size-pill ${qty === 0 ? 'is-empty' : ''}`}
                            >
                              {sz}: {qty}
                            </span>
                          )
                        })}
                      </div>
                    )}
                    <div className="admin-product-actions">
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => openEditProduct(product)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="text-button muted"
                        onClick={() => handleDeleteProduct(product)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'customers' && (
        <div className="admin-section">
          <div className="admin-bar">
            <h2>Registered customers</h2>
            <label className="shop-search admin-search-box">
              <SearchIcon size={16} />
              <input
                type="search"
                value={customerSearch}
                placeholder="Search name, email or phone..."
                aria-label="Search customers"
                onChange={(e) => setCustomerSearch(e.target.value)}
              />
            </label>
          </div>

          {visibleCustomers.length === 0 ? (
            <div className="empty-state">
              <span>✧</span>
              <h3>{customers.length === 0 ? 'No customers yet' : 'No matching customers'}</h3>
              <p>
                {customers.length === 0
                  ? 'Customers who sign up with Google or email OTP will appear here.'
                  : 'Try searching with a different name, email, or phone number.'}
              </p>
            </div>
          ) : (
            <div className="admin-customers-grid">
              {visibleCustomers.map((cust) => (
                <article className="admin-customer-card" key={cust._id}>
                  <div className="admin-customer-head">
                    <div>
                      <h3>{cust.name}</h3>
                      <p className="admin-customer-email">{cust.email}</p>
                      {cust.phone && <p className="admin-customer-phone">{cust.phone}</p>}
                    </div>
                    <div className="admin-customer-badges">
                      <span className={`admin-verified-pill ${cust.isVerified ? 'is-verified' : ''}`}>
                        {cust.isVerified && <CheckIcon size={12} />}
                        {cust.isVerified ? 'Verified' : 'Pending'}
                      </span>
                      <span className="admin-provider-pill">
                        {cust.authProvider === 'both'
                          ? 'Google + OTP'
                          : cust.authProvider === 'google'
                            ? 'Google'
                            : 'Email OTP'}
                      </span>
                    </div>
                  </div>
                  <div className="admin-customer-metrics">
                    <div>
                      <span>Orders</span>
                      <strong>{cust.ordersCount ?? 0}</strong>
                    </div>
                    <div>
                      <span>Total spent</span>
                      <strong>{formatPrice(cust.totalSpent ?? 0)}</strong>
                    </div>
                    <div>
                      <span>Joined</span>
                      <strong>{new Date(cust.createdAt).toLocaleDateString()}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'subscribers' && (
        <div className="admin-section">
          <div className="admin-bar">
            <h2>Newsletter list</h2>
          </div>
          {subscribers.length === 0 ? (
            <div className="empty-state">
              <span>✧</span>
              <h3>No subscribers yet</h3>
              <p>Signups from the newsletter section will appear here.</p>
            </div>
          ) : (
            <div className="admin-subs-list">
              {subscribers.map((sub) => (
                <div className="admin-sub-row" key={sub._id}>
                  <strong>{sub.email}</strong>
                  <span>{new Date(sub.createdAt).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
