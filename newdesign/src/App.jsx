import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Shop from './components/Shop.jsx'
import CategoryShowcase, { Newsletter, Testimonials, TrustStrip, VelvetSpotlight } from './components/Sections.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import QuickView from './components/QuickView.jsx'
import Footer from './components/Footer.jsx'
import AdminPanel from './components/AdminPanel.jsx'
import AuthModal from './components/AuthModal.jsx'
import PolicyModal from './components/PolicyModal.jsx'
import { CheckIcon } from './components/Icons.jsx'
import { products as initialProducts } from './data/products.js'
import { apiRequest } from './lib/api.js'
import { resolvePolicyFromLocation } from './lib/policies.js'
import './App.css'
import './styles/luxury-theme.css'

const CART_STORAGE_KEY = 'bloom_cart'
const WISHLIST_STORAGE_KEY = 'bloom_wishlist'

function loadStoredCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]')
    if (!Array.isArray(raw)) return []
    return raw.filter((item) => item?.product?.id && Number(item?.qty) > 0)
  } catch {
    return []
  }
}

function loadStoredWishlist() {
  try {
    const raw = JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY) || '[]')
    if (!Array.isArray(raw)) return []
    return [...new Set(raw.map((id) => Number(id)).filter(Boolean))]
  } catch {
    return []
  }
}

function mergeCartItems(localCart, remoteCart, catalog) {
  const merged = [...localCart]
  if (!Array.isArray(remoteCart) || remoteCart.length === 0) return merged

  const productMap = new Map(catalog.map((p) => [p.id, p]))
  for (const entry of remoteCart) {
    const product = productMap.get(Number(entry.productId))
    if (!product) continue
    const size = String(entry.size || 'M').toUpperCase()
    const existing = merged.find((item) => item.product.id === product.id && item.size === size)
    if (!existing) {
      merged.push({
        product,
        size,
        qty: Math.max(1, Math.floor(Number(entry.qty || 1))),
      })
    }
  }
  return merged
}

export default function App() {
  const [products, setProducts] = useState(initialProducts)
  const [showAdmin, setShowAdmin] = useState(
    () => window.location.pathname === '/admin' || window.location.hash === '#admin'
  )
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('featured')
  const [cart, setCart] = useState(loadStoredCart)
  const [wishlist, setWishlist] = useState(loadStoredWishlist)
  const [drawerMode, setDrawerMode] = useState(null)
  const [quickView, setQuickView] = useState(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [activePolicy, setActivePolicy] = useState(resolvePolicyFromLocation)
  const [customer, setCustomer] = useState(null)
  const [toast, setToast] = useState('')
  const productsRef = useRef(products)

  useEffect(() => {
    productsRef.current = products
  }, [products])

  const fetchProducts = useCallback(async () => {
    try {
      const data = await apiRequest('/api/products')
      if (Array.isArray(data) && data.length > 0) {
        setProducts(data)
      }
    } catch {
      // Keep local fallback products if API is temporarily unavailable
    }
  }, [])

  const syncCustomerLocalState = useCallback((nextCustomer) => {
    if (!nextCustomer) return
    setWishlist((prev) => [
      ...new Set([...prev, ...(nextCustomer.wishlist || []).map((id) => Number(id)).filter(Boolean)]),
    ])
    setCart((prev) => mergeCartItems(prev, nextCustomer.cart, productsRef.current))
  }, [])

  useEffect(() => {
    let active = true
    apiRequest('/api/products')
      .then((data) => {
        if (!active || !Array.isArray(data) || data.length === 0) return
        setProducts(data)
        const map = new Map(data.map((p) => [p.id, p]))
        setCart((prev) =>
          prev.map((item) => {
            const latest = map.get(item.product.id)
            return latest ? { ...item, product: latest } : item
          })
        )
      })
      .catch(() => {
        // Keep local fallback products if API is temporarily unavailable
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    apiRequest('/api/auth/customer/me', { auth: 'customer' })
      .then((data) => {
        if (active && data?.customer) {
          setCustomer(data.customer)
          syncCustomerLocalState(data.customer)
        }
      })
      .catch(() => {
        // Not signed in
      })
    return () => {
      active = false
    }
  }, [syncCustomerLocalState])

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
    } catch {
      // Ignore storage quota errors
    }
  }, [cart])

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist))
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist])

  useEffect(() => {
    if (!customer) return undefined
    const timer = window.setTimeout(() => {
      apiRequest('/api/auth/customer/state', {
        method: 'PUT',
        auth: 'customer',
        body: JSON.stringify({
          wishlist,
          cart: cart.map((item) => ({
            productId: item.product.id,
            size: item.size,
            qty: item.qty,
          })),
        }),
      }).catch(() => {
        // Silent background sync
      })
    }, 450)
    return () => window.clearTimeout(timer)
  }, [cart, wishlist, customer])

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    const result = products.filter((product) => {
      const matchesCategory = category === 'All' || product.category === category
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      return matchesCategory && matchesSearch
    })

    if (sort === 'price-low') result.sort((a, b) => a.price - b.price)
    if (sort === 'price-high') result.sort((a, b) => b.price - a.price)
    if (sort === 'rating') result.sort((a, b) => b.rating - a.rating)

    return result
  }, [products, category, search, sort])

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)
  const wishlistProducts = products.filter((product) => wishlist.includes(product.id))

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    document.body.style.overflow = drawerMode || quickView || authOpen || activePolicy ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [drawerMode, quickView, authOpen, activePolicy])

  const openPolicy = useCallback((policyId) => {
    setActivePolicy(policyId)
  }, [])

  const closePolicy = useCallback(() => {
    setActivePolicy(null)
    if (resolvePolicyFromLocation()) {
      window.history.replaceState(null, '', '/')
    }
  }, [])

  const showToast = (message) => setToast(message)

  const addToCart = (product, size) => {
    setCart((current) => {
      const existing = current.find((item) => item.product.id === product.id && item.size === size)
      if (existing) {
        return current.map((item) =>
          item === existing ? { ...item, qty: item.qty + 1 } : item,
        )
      }
      return [...current, { product, size, qty: 1 }]
    })
    showToast(`${product.name} added to your bag`)
  }

  const toggleWishlist = (id) => {
    const saved = wishlist.includes(id)
    setWishlist((current) =>
      saved ? current.filter((item) => item !== id) : [...current, id],
    )
    showToast(saved ? 'Removed from your saved pieces' : 'Saved to your wishlist')
  }

  const changeQty = (id, size, delta) => {
    setCart((current) =>
      current
        .map((item) =>
          item.product.id === id && item.size === size
            ? { ...item, qty: item.qty + delta }
            : item,
        )
        .filter((item) => item.qty > 0),
    )
  }

  const removeFromCart = (id, size) => {
    setCart((current) =>
      current.filter((item) => !(item.product.id === id && item.size === size)),
    )
    showToast('Removed from your bag')
  }

  const selectCategory = (nextCategory) => {
    setCategory(nextCategory)
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
  }

  const openAdmin = () => {
    setShowAdmin(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const closeAdmin = () => {
    setShowAdmin(false)
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', '/')
    }
    fetchProducts()
  }

  const handleCustomerLogout = async () => {
    try {
      await apiRequest('/api/auth/customer/logout', { method: 'POST', auth: 'customer' })
    } catch {
      // Clear local customer state even if request fails
    }
    setCustomer(null)
    showToast('Signed out')
  }

  return (
    <>
      <Header
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        search={search}
        onSearchChange={(val) => {
          setSearch(val)
          if (showAdmin) setShowAdmin(false)
        }}
        onCartOpen={() => setDrawerMode('cart')}
        onWishlistOpen={() => setDrawerMode('wishlist')}
        onAdminOpen={openAdmin}
        customer={customer}
        onAuthOpen={() => setAuthOpen(true)}
      />

      <main>
        {showAdmin ? (
          <AdminPanel
            onBackToStore={closeAdmin}
            onCatalogChanged={fetchProducts}
            showToast={showToast}
          />
        ) : (
          <>
            <Hero products={products} featuredProduct={products[0]} onQuickView={setQuickView} />
            <TrustStrip />
            <Shop
              products={filteredProducts}
              showingCount={filteredProducts.length}
              category={category}
              onCategoryChange={setCategory}
              sort={sort}
              onSortChange={setSort}
              search={search}
              onSearchChange={setSearch}
              wishlist={wishlist}
              onToggleWishlist={toggleWishlist}
              onQuickView={setQuickView}
              onAddToBag={addToCart}
            />
            <VelvetSpotlight
              products={products}
              onQuickView={setQuickView}
              onSelectCategory={selectCategory}
            />
            <CategoryShowcase onSelectCategory={selectCategory} />
            <Testimonials />
            <Newsletter onSubscribe={(msg) => showToast(msg || 'Thank you — you’re on the list.')} />
          </>
        )}
      </main>

      <Footer onAdminOpen={openAdmin} onOpenPolicy={openPolicy} />

      <CartDrawer
        open={drawerMode !== null}
        mode={drawerMode || 'cart'}
        items={cart}
        wishlistProducts={wishlistProducts}
        customer={customer}
        onCustomerUpdated={setCustomer}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenPolicy={openPolicy}
        onClose={() => setDrawerMode(null)}
        onQtyChange={changeQty}
        onRemove={removeFromCart}
        onToggleWishlist={toggleWishlist}
        onAddToBag={addToCart}
        onOrderComplete={(order) => {
          setCart([])
          fetchProducts()
          showToast(`Order ${order.orderNumber} placed`)
        }}
      />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        customer={customer}
        onAuthSuccess={(nextCustomer) => {
          setCustomer(nextCustomer)
          syncCustomerLocalState(nextCustomer)
          setAuthOpen(false)
        }}
        onCustomerUpdated={setCustomer}
        onOrdersChanged={fetchProducts}
        onLogout={handleCustomerLogout}
        showToast={showToast}
      />

      {quickView && (
        <QuickView
          product={quickView}
          onClose={() => setQuickView(null)}
          onAddToBag={addToCart}
          wished={wishlist.includes(quickView.id)}
          onToggleWishlist={toggleWishlist}
        />
      )}

      <PolicyModal
        activePolicy={activePolicy}
        onSelectPolicy={setActivePolicy}
        onClose={closePolicy}
      />

      <div className={`toast ${toast ? 'is-visible' : ''}`} role="status" aria-live="polite">
        <CheckIcon size={16} /> {toast}
      </div>
    </>
  )
}
