import { useState } from 'react'
import {
  BagIcon,
  CloseIcon,
  FlowerIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from './Icons.jsx'

const links = [
  { label: 'Home', href: '#home' },
  { label: 'Shop', href: '#shop' },
  { label: 'New Arrivals', href: '#new' },
  { label: 'Our Story', href: '#story' },
  { label: 'Reviews', href: '#reviews' },
]

export default function Header({
  cartCount,
  wishlistCount,
  search,
  onSearchChange,
  onCartOpen,
  onWishlistOpen,
  onAdminOpen,
  customer,
  onAuthOpen,
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      <div className="announcement">
        <span className="announcement-pulse" aria-hidden="true" />
        <span>New Drop: Spring / Summer ’26</span>
        <span className="announcement-dot">·</span>
        <span>Use code <strong>VANI20</strong> for 20% off</span>
        <span className="announcement-dot">·</span>
        <span>Free shipping above ₹1,999</span>
      </div>

      <header className="site-header" id="home">
        <div className="header-inner">
          <button
            className="icon-button mobile-menu-button"
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
          >
            <MenuIcon />
          </button>

          <a className="brand" href="#home" aria-label="Vani Garments home">
            <FlowerIcon size={30} className="brand-flower" />
            <span className="brand-text">
              vani <span>garments</span>
            </span>
          </a>

          <nav className="desktop-nav" aria-label="Main navigation">
            {links.map((link) => (
              <a key={link.label} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <label className="header-search">
              <SearchIcon size={18} />
              <input
                type="search"
                value={search}
                placeholder="Search the collection"
                aria-label="Search products"
                onChange={(event) => onSearchChange(event.target.value)}
              />
            </label>
            <button
              className={`account-trigger ${customer ? 'is-signed-in' : ''}`}
              type="button"
              aria-label={customer ? `Account (${customer.name})` : 'Sign in or create account'}
              title={customer ? `Signed in as ${customer.name}` : 'Sign in / Create account'}
              onClick={onAuthOpen}
            >
              <UserIcon />
              <span className="account-trigger-label">
                {customer ? customer.name.split(' ')[0] : 'Sign in'}
              </span>
              {customer && <span className="account-active-dot" aria-hidden="true" />}
            </button>
            <button
              className="icon-button"
              type="button"
              aria-label={`Wishlist, ${wishlistCount} items`}
              onClick={onWishlistOpen}
            >
              <HeartIcon />
              {wishlistCount > 0 && <span className="count-bubble">{wishlistCount}</span>}
            </button>
            <button
              className="icon-button"
              type="button"
              aria-label={`Shopping bag, ${cartCount} items`}
              onClick={onCartOpen}
            >
              <BagIcon />
              {cartCount > 0 && <span className="count-bubble">{cartCount}</span>}
            </button>
          </div>
        </div>

        <div className={`mobile-nav ${mobileOpen ? 'is-open' : ''}`}>
          <div className="mobile-nav-top">
            <span className="brand-text">vani garments</span>
            <button
              className="icon-button"
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
            >
              <CloseIcon />
            </button>
          </div>
          <label className="mobile-search">
            <SearchIcon size={18} />
            <input
              type="search"
              value={search}
              placeholder="Search the collection"
              aria-label="Search products"
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </label>
          <nav aria-label="Mobile navigation">
            {links.map((link) => (
              <a key={link.label} href={link.href} onClick={() => setMobileOpen(false)}>
                {link.label}
              </a>
            ))}
            {onAuthOpen && (
              <a
                href="#account"
                onClick={(event) => {
                  event.preventDefault()
                  setMobileOpen(false)
                  onAuthOpen()
                }}
              >
                {customer ? `Account (${customer.name.split(' ')[0]})` : 'Sign in / Sign up'}
              </a>
            )}
            {onAdminOpen && (
              <a
                href="#admin"
                onClick={(event) => {
                  event.preventDefault()
                  setMobileOpen(false)
                  onAdminOpen()
                }}
              >
                Admin Panel
              </a>
            )}
          </nav>
          <button
            className="button button-primary mobile-cart-button"
            type="button"
            onClick={() => {
              setMobileOpen(false)
              onCartOpen()
            }}
          >
            <BagIcon size={18} /> View bag ({cartCount})
          </button>
        </div>
      </header>
    </>
  )
}
