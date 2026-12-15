import { useEffect, useState } from 'react'
import { ArrowIcon, SparkleIcon, StarIcon } from './Icons.jsx'
import { Garment } from './Illustrations.jsx'
import { formatPrice } from '../data/products.js'
import editorialHeroImg from '../assets/editorial-hero.jpg'

function formatCountdown(secs) {
  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = secs % 60
  return `${String(h).padStart(2, '0')}h : ${String(m).padStart(2, '0')}m : ${String(s).padStart(2, '0')}s`
}

export default function Hero({ products = [], featuredProduct, onQuickView }) {
  const heroLooks = [
    products[0] || featuredProduct || {
      id: 1,
      name: 'Blush Rose Midi Dress',
      category: 'Dresses',
      type: 'dress',
      price: 2499,
      palette: { primary: '#C98BA1', secondary: '#A9617D', accent: '#EEDCE1' },
    },
    products[1] || {
      id: 2,
      name: 'Tailored Rose Co-ord',
      category: 'Co-ords',
      type: 'coord',
      price: 2899,
      palette: { primary: '#D09BAB', secondary: '#B2768C', accent: '#F1E2E5' },
    },
    products[4] || products[2] || {
      id: 5,
      name: 'Mauve Evening Gown',
      category: 'Dresses',
      type: 'slip',
      price: 4299,
      palette: { primary: '#A97D91', secondary: '#835B70', accent: '#E8D9DF' },
    },
  ]

  const [activeLookIdx, setActiveLookIdx] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(6 * 3600 + 18 * 60 + 42)

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 6 * 3600 + 18 * 60 + 42))
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  const activeLook = heroLooks[activeLookIdx] || heroLooks[0]
  const showEditorialPhoto = activeLookIdx === 0 && !activeLook?.image

  return (
    <section className="hero section-wrap" id="new">
      <div className="hero-copy">
        <div className="hero-drop-pill">
          <span className="announcement-pulse" aria-hidden="true" />
          <span>Spring ’26 Privilege · 20% Off Ends In</span>
          <strong>{formatCountdown(secondsLeft)}</strong>
        </div>

        <p className="eyebrow">
          <SparkleIcon size={13} /> Spring / Summer Atelier 2026
        </p>
        <h1>
          Dressed with{' '}
          <span className="script hero-highlight">
            quiet confidence
            <svg
              className="hero-underline"
              viewBox="0 0 320 18"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 13C78 4 218 2 316 11"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </span>
          .
        </h1>
        <p className="hero-description">
          Considered silhouettes, luminous natural silks and cottons, and a signature palette of
          dusty rose, champagne and ivory — made to turn heads softly.
        </p>

        <div className="hero-tags" aria-label="Atelier highlights">
          <span>Natural Fabrics</span>
          <span>Small-Batch Craft</span>
          <span>Hand-Finished Seams</span>
        </div>

        <div className="hero-buttons">
          <a className="button button-primary button-shine" href="#shop">
            Shop the new edit <ArrowIcon size={17} />
          </a>
          <a className="button button-outline" href="#spotlight">
            Signature Atelier
          </a>
        </div>

        <div className="hero-social-proof">
          <div className="avatar-stack" aria-hidden="true">
            <span>am</span>
            <span>ri</span>
            <span>an</span>
            <span>ka</span>
          </div>
          <div>
            <div className="stars" aria-label="Rated 4.9 out of 5">
              {[1, 2, 3, 4, 5].map((star) => (
                <StarIcon key={star} size={14} />
              ))}
              <strong>4.9/5</strong>
            </div>
            <p>Loved by 12,000+ women across India</p>
          </div>
        </div>
      </div>

      <div className="hero-visual">
        <div className="hero-aura" aria-hidden="true" />
        <div className="hero-arch-frame">
          <div className="hero-arch">
            <span className="arch-glow" />
            <span className="arch-ring" aria-hidden="true" />
            {showEditorialPhoto ? (
              <img
                src={editorialHeroImg}
                alt={`${activeLook.name} editorial portrait`}
                className="hero-editorial-photo"
              />
            ) : activeLook?.image ? (
              <img
                src={activeLook.image}
                alt={activeLook.name}
                className="hero-editorial-photo"
              />
            ) : (
              <Garment
                type={activeLook?.type || 'dress'}
                primary={activeLook?.palette?.primary}
                secondary={activeLook?.palette?.secondary}
                accent={activeLook?.palette?.accent}
                className="hero-figure"
              />
            )}
          </div>
        </div>

        <div className="floating-seal" aria-label="20 percent off with code VANI20">
          <span>20% OFF</span>
          <small>Code VANI20</small>
        </div>

        <div className="hero-look-switcher" role="group" aria-label="Switch featured look">
          {heroLooks.map((look, idx) => (
            <button
              key={look.id || idx}
              type="button"
              className={`hero-look-pill ${activeLookIdx === idx ? 'is-active' : ''}`}
              onClick={() => setActiveLookIdx(idx)}
            >
              <span>0{idx + 1}</span>
              <small>{look.category}</small>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="floating-card floating-card-btn"
          onClick={() => onQuickView && activeLook && onQuickView(activeLook)}
        >
          <span className="floating-card-icon">✧</span>
          <div>
            <strong>{activeLook.name}</strong>
            <small>{formatPrice(activeLook.price)} · Shop the look →</small>
          </div>
        </button>
      </div>
    </section>
  )
}
