import { useState } from 'react'
import { BagIcon, CloseIcon, HeartIcon, StarIcon } from './Icons.jsx'
import ProductVisual from './ProductVisual.jsx'
import { formatPrice } from '../data/products.js'

export default function QuickView({ product, onClose, onAddToBag, wished, onToggleWishlist }) {
  const colors =
    Array.isArray(product?.colors) && product.colors.length > 0
      ? product.colors
      : [{ name: 'Rose', hex: product?.palette?.primary || '#C98BA1' }]

  const availableSizes =
    product?.hasSizeStock && Number(product?.sizeStock?.XXL || 0) > 0
      ? ['XS', 'S', 'M', 'L', 'XL', 'XXL']
      : ['XS', 'S', 'M', 'L', 'XL']

  const getSizeQty = (sz) => {
    if (product?.hasSizeStock && product?.sizeStock) {
      return Math.max(0, Number(product.sizeStock[sz] ?? 0))
    }
    return Math.max(0, Number(product?.stock ?? 20))
  }

  const defaultSize =
    getSizeQty('M') > 0
      ? 'M'
      : availableSizes.find((sz) => getSizeQty(sz) > 0) || 'M'

  const [size, setSize] = useState(defaultSize)
  const [color, setColor] = useState(colors[0]?.name || 'Rose')

  const price = Number(product?.price || 0)
  const oldPrice = Number(product?.oldPrice || 0)
  const hasDiscount = oldPrice > price
  const rating = product?.rating ?? 4.8
  const reviews = product?.reviews ?? 0
  const selectedQty = getSizeQty(size)
  const specs = [
    { label: 'Fabric', value: product?.fabric },
    { label: 'Fit', value: product?.fit },
    { label: 'Care', value: product?.care },
    { label: 'SKU', value: product?.sku },
  ].filter((s) => s.value)

  return (
    <div className="modal-root" role="presentation">
      <button className="modal-overlay" type="button" aria-label="Close quick view" onClick={onClose} />
      <div className="quick-view" role="dialog" aria-modal="true" aria-label={product?.name || 'Product details'}>
        <button className="modal-close icon-button" type="button" aria-label="Close quick view" onClick={onClose}>
          <CloseIcon />
        </button>

        <div className="quick-view-visual">
          <span className="quick-view-badge">{product?.badge || 'New arrival'}</span>
          <ProductVisual product={product} className="quick-view-garment" />
        </div>

        <div className="quick-view-details">
          <p className="eyebrow">{product?.category || 'Collection'}</p>
          <h2>{product?.name}</h2>
          <div className="quick-view-rating">
            <span className="stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <StarIcon key={star} size={14} />
              ))}
            </span>
            <span>{rating} · {reviews} reviews</span>
          </div>
          <div className="quick-view-price">
            <strong>{formatPrice(price)}</strong>
            {hasDiscount && (
              <>
                <del>{formatPrice(oldPrice)}</del>
                <span className="save-pill">Save {formatPrice(oldPrice - price)}</span>
              </>
            )}
          </div>
          <p className="quick-view-description">{product?.description}</p>

          {specs.length > 0 && (
            <dl className="quick-view-specs">
              {specs.map((spec) => (
                <div key={spec.label}>
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="option-group">
            <p className="option-label">Colour: <strong>{color}</strong></p>
            <div className="color-options">
              {colors.map((item) => (
                <button
                  key={item.name}
                  className={`color-dot ${color === item.name ? 'is-selected' : ''}`}
                  type="button"
                  aria-label={item.name}
                  title={item.name}
                  style={{ background: item.hex }}
                  onClick={() => setColor(item.name)}
                />
              ))}
            </div>
          </div>

          <div className="option-group">
            <div className="option-label-row">
              <p className="option-label">Select size</p>
              <span className={`stock-status-note ${selectedQty === 0 ? 'is-out' : selectedQty <= 5 ? 'is-low' : ''}`}>
                {selectedQty === 0
                  ? `Out of stock in ${size}`
                  : selectedQty <= 5
                    ? `Only ${selectedQty} left in ${size}`
                    : `${selectedQty} in stock`}
              </span>
            </div>
            <div className="size-options">
              {availableSizes.map((item) => {
                const qty = getSizeQty(item)
                const out = product?.hasSizeStock && qty === 0
                return (
                  <button
                    key={item}
                    className={`size-dot ${size === item ? 'is-selected' : ''} ${out ? 'is-out' : ''}`}
                    type="button"
                    disabled={out}
                    title={out ? `${item} — Out of stock` : `${item} — ${qty} left`}
                    onClick={() => setSize(item)}
                  >
                    {item}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="quick-view-actions">
            <button
              className="button button-primary"
              type="button"
              disabled={selectedQty === 0}
              onClick={() => {
                onAddToBag(product, size)
                onClose()
              }}
            >
              <BagIcon size={18} /> {selectedQty === 0 ? 'Out of stock' : 'Add to bag'}
            </button>
            <button
              className={`button button-wish ${wished ? 'is-active' : ''}`}
              type="button"
              aria-label="Toggle wishlist"
              onClick={() => onToggleWishlist(product.id)}
            >
              <HeartIcon size={19} filled={wished} />
            </button>
          </div>
          <p className="quick-view-note">Complimentary shipping over ₹1,999 · 7-day returns</p>
        </div>
      </div>
    </div>
  )
}
