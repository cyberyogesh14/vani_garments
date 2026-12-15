import { useState } from 'react'
import { BagIcon, CheckIcon, HeartIcon, SearchIcon, SparkleIcon, StarIcon } from './Icons.jsx'
import ProductVisual from './ProductVisual.jsx'
import { categories, formatPrice } from '../data/products.js'

const QUICK_SIZES = ['XS', 'S', 'M', 'L', 'XL']

function ProductCard({ product, wished, onToggleWishlist, onQuickView, onAddToBag }) {
  const price = Number(product?.price || 0)
  const oldPrice = Number(product?.oldPrice || 0)
  const discount = oldPrice > price && oldPrice > 0 ? Math.round((1 - price / oldPrice) * 100) : 0
  const colors = Array.isArray(product?.colors) ? product.colors : []
  const isSoldOut = typeof product?.stock === 'number' && product.stock <= 0
  const [selectedColorIdx, setSelectedColorIdx] = useState(0)
  const [selectedSize, setSelectedSize] = useState('M')
  const [justAdded, setJustAdded] = useState(false)
  const activeColor = colors[selectedColorIdx]

  const handleQuickAdd = () => {
    onAddToBag(product, selectedSize)
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1100)
  }

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <div className="product-image-bg">
          <span className="product-sheen" aria-hidden="true" />
          <ProductVisual product={product} className="product-garment" />
        </div>
        {(isSoldOut || product.badge) && (
          <span className={`product-badge ${isSoldOut ? 'is-soldout' : ''}`}>
            {isSoldOut ? 'Sold out' : product.badge}
          </span>
        )}
        {discount > 0 && <span className="product-discount">Save {discount}%</span>}
        <button
          className={`wishlist-button ${wished ? 'is-active' : ''}`}
          type="button"
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          onClick={() => onToggleWishlist(product.id)}
        >
          <HeartIcon size={18} filled={wished} />
        </button>

        <div className="card-hover-dock">
          {!isSoldOut && (
            <div className="card-quick-sizes" role="group" aria-label={`Select size for ${product.name}`}>
              {QUICK_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={selectedSize === sz ? 'is-selected' : ''}
                  onClick={() => setSelectedSize(sz)}
                >
                  {sz}
                </button>
              ))}
            </div>
          )}
          <button
            className="quick-view-button"
            type="button"
            onClick={() => onQuickView(product)}
          >
            Quick view
          </button>
        </div>
      </div>

      <div className="product-info">
        <div className="product-meta">
          <span>{product.category}</span>
          <span className="product-rating">
            <StarIcon size={12} /> {product.rating ?? 4.8}
          </span>
        </div>
        <h3>{product.name}</h3>
        <div className="product-bottom">
          <div className="price-row">
            <strong>{formatPrice(price)}</strong>
            {oldPrice > price && <del>{formatPrice(oldPrice)}</del>}
          </div>
          <button
            className={`add-small add-pill ${justAdded ? 'is-added' : ''}`}
            type="button"
            disabled={isSoldOut}
            aria-label={isSoldOut ? `${product.name} is sold out` : `Add ${product.name} to bag`}
            onClick={handleQuickAdd}
          >
            {justAdded ? (
              <>
                <CheckIcon size={14} />
                <span>Added</span>
              </>
            ) : (
              <>
                <BagIcon size={15} />
                <span>{isSoldOut ? 'Sold out' : `Add · ${selectedSize}`}</span>
              </>
            )}
          </button>
        </div>
        {colors.length > 0 && (
          <div className="product-swatch-row">
            <div className="product-swatches" role="group" aria-label={`Available colours for ${product.name}`}>
              {colors.map((color, idx) => (
                <button
                  key={color.name}
                  type="button"
                  className={`swatch-dot ${selectedColorIdx === idx ? 'is-selected' : ''}`}
                  style={{ background: color.hex }}
                  title={color.name}
                  aria-label={color.name}
                  aria-pressed={selectedColorIdx === idx}
                  onClick={() => setSelectedColorIdx(idx)}
                />
              ))}
            </div>
            {activeColor?.name && <span className="swatch-label">{activeColor.name}</span>}
          </div>
        )}
      </div>
    </article>
  )
}

export default function Shop({
  products,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  search,
  onSearchChange,
  wishlist,
  onToggleWishlist,
  onQuickView,
  onAddToBag,
  showingCount,
}) {
  const [copiedCode, setCopiedCode] = useState(false)

  const handleCopyCode = () => {
    navigator.clipboard?.writeText('VANI20').catch(() => {})
    setCopiedCode(true)
    window.setTimeout(() => setCopiedCode(false), 2000)
  }

  return (
    <section className="shop section-wrap" id="shop">
      <div className="shop-promo-banner">
        <div className="shop-promo-copy">
          <SparkleIcon size={15} />
          <span>
            <strong>Atelier Privilege:</strong> Enjoy 20% off your first bag with code <code>VANI20</code>
          </span>
        </div>
        <button type="button" className="shop-copy-btn" onClick={handleCopyCode}>
          {copiedCode ? (
            <>
              <CheckIcon size={13} /> Copied VANI20
            </>
          ) : (
            'Copy code'
          )}
        </button>
      </div>

      <div className="section-heading">
        <div>
          <p className="eyebrow">The collection</p>
          <h2><span className="script">Vani</span> Garments</h2>
          <p className="section-subtitle">
            Timeless pieces with thoughtful details — made to be worn, not just admired.
          </p>
        </div>
        <div className="shop-tools">
          <label className="shop-search">
            <SearchIcon size={17} />
            <input
              type="search"
              value={search}
              placeholder="Find a piece..."
              aria-label="Search products"
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </label>
          <label className="sort-select">
            <span className="sr-only">Sort products</span>
            <select value={sort} onChange={(event) => onSortChange(event.target.value)}>
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </label>
        </div>
      </div>

      <div className="shop-bar">
        <div className="filter-row" role="group" aria-label="Filter by category">
          {categories.map((item) => (
            <button
              key={item}
              className={`filter-chip ${category === item ? 'is-active' : ''}`}
              type="button"
              onClick={() => onCategoryChange(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <p className="result-count">Showing {showingCount} curated pieces</p>
      </div>

      {products.length > 0 ? (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              wished={wishlist.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onQuickView={onQuickView}
              onAddToBag={onAddToBag}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span>✧</span>
          <h3>No pieces found</h3>
          <p>Try a different search or browse the full collection.</p>
          <button
            className="button button-outline"
            type="button"
            onClick={() => {
              onCategoryChange('All')
              onSearchChange('')
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  )
}
