import { useState } from 'react'
import { ArrowIcon, ReturnIcon, ShieldIcon, SparkleIcon, TruckIcon } from './Icons.jsx'
import { Garment } from './Illustrations.jsx'
import ProductVisual from './ProductVisual.jsx'
import { formatPrice } from '../data/products.js'
import { apiRequest } from '../lib/api.js'

const atelierPillars = [
  'Spring / Summer ’26 Edit',
  '20% Off First Order · Code VANI20',
  'Breathable Handloom Cotton & Silk',
  'Complimentary Shipping Above ₹1,999',
  'Small-Batch Atelier Tailoring',
]

export function TrustStrip() {
  const items = [
    { icon: TruckIcon, title: 'Complimentary shipping', text: 'On orders above ₹1,999' },
    { icon: ReturnIcon, title: 'Easy 7-day returns', text: 'Hassle-free doorstep pickup' },
    { icon: ShieldIcon, title: 'Secure checkout', text: 'UPI, cards & cash on delivery' },
    { icon: SparkleIcon, title: 'Considered craft', text: 'Small-batch tailoring & finer fabrics' },
  ]

  return (
    <div className="trust-band">
      <div className="trust-strip">
        {items.map(({ icon: Icon, title, text }) => (
          <div className="trust-item" key={title}>
            <span className="trust-icon"><Icon size={21} /></span>
            <div>
              <strong>{title}</strong>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="atelier-marquee" aria-label="Atelier highlights">
        <div className="atelier-marquee-track">
          {[0, 1].map((dup) => (
            <div className="atelier-marquee-group" key={dup} aria-hidden={dup === 1}>
              {atelierPillars.map((pillar) => (
                <span key={`${dup}-${pillar}`}>
                  <i>✦</i> {pillar}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const vibes = [
  {
    num: '01',
    title: 'Everyday ease',
    text: 'Dresses & co-ords',
    category: 'Dresses',
    type: 'dress',
    palette: { primary: '#C98BA1', secondary: '#A9617D', accent: '#EEDCE1' },
    bg: 'blush',
  },
  {
    num: '02',
    title: 'Occasion wear',
    text: 'Ethnic & kurta sets',
    category: 'Ethnic',
    type: 'kurta',
    palette: { primary: '#C4879D', secondary: '#9E5C77', accent: '#EEDBE2' },
    bg: 'rose',
  },
  {
    num: '03',
    title: 'Soft layering',
    text: 'Shirts & blazers',
    category: 'Outerwear',
    type: 'jacket',
    palette: { primary: '#D9B7BE', secondary: '#B98E9C', accent: '#F7EDEF' },
    bg: 'cream',
  },
]

export function VelvetSpotlight({ products = [], onQuickView, onSelectCategory }) {
  const picks = [
    products[0],
    products[4] || products[1],
    products[1] || products[2],
  ].filter(Boolean)

  if (picks.length === 0) return null

  return (
    <section className="velvet-spotlight" id="spotlight">
      <div className="velvet-spotlight-inner section-wrap">
        <div className="velvet-header">
          <div>
            <p className="eyebrow">Signature Atelier Edit</p>
            <h2>
              Crafted to <span className="script">linger</span> in memory
            </h2>
          </div>
          <p className="velvet-lead">
            Small-batch pieces spun from breathable cottons, silk blends and luminous rose-dyed
            silhouettes — tailored with quiet drama.
          </p>
          <button
            type="button"
            className="button button-shine velvet-cta"
            onClick={() => onSelectCategory && onSelectCategory('Dresses')}
          >
            Shop signature dresses <ArrowIcon size={16} />
          </button>
        </div>

        <div className="velvet-grid">
          {picks.map((piece, idx) => (
            <article className="velvet-card" key={piece.id || idx}>
              <div className="velvet-card-top">
                <span className="velvet-index">0{idx + 1}</span>
                <span className="velvet-cat">{piece.category}</span>
              </div>
              <div className="velvet-visual">
                <ProductVisual product={piece} className="velvet-garment" />
              </div>
              <div className="velvet-card-body">
                <h3>{piece.name}</h3>
                <p>{piece.description}</p>
                <div className="velvet-card-footer">
                  <strong>{formatPrice(piece.price)}</strong>
                  <button
                    type="button"
                    className="velvet-shop-link"
                    onClick={() => onQuickView && onQuickView(piece)}
                  >
                    Quick view <ArrowIcon size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function CategoryShowcase({ onSelectCategory }) {
  return (
    <section className="showcase section-wrap" id="story">
      <div className="showcase-heading">
        <p className="eyebrow">The Lookbook</p>
        <h2>Dressed for <span className="script">every</span> chapter</h2>
        <p className="section-subtitle">
          From unhurried sunlit mornings to evening celebrations, discover silhouettes designed to
          feel effortless and unforgettable.
        </p>
      </div>
      <div className="vibe-grid">
        {vibes.map((vibe) => (
          <button
            className={`vibe-card vibe-${vibe.bg}`}
            type="button"
            key={vibe.title}
            onClick={() => onSelectCategory(vibe.category)}
          >
            <div className="vibe-copy">
              <span className="vibe-num">{vibe.num}</span>
              <span className="vibe-text">{vibe.text}</span>
              <h3>{vibe.title}</h3>
              <span className="vibe-link">Shop edit <ArrowIcon size={16} /></span>
            </div>
            <div className="vibe-stage" aria-hidden="true">
              <Garment {...vibe.palette} type={vibe.type} className="vibe-garment" />
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}

const reviews = [
  {
    name: 'Ananya S.',
    initials: 'AS',
    location: 'Mumbai',
    piece: 'Blush Rose Midi Dress',
    quote:
      'The midi dress is even more luminous in person. The fabric drapes beautifully and the tailoring feels genuinely bespoke.',
  },
  {
    name: 'Riya M.',
    initials: 'RM',
    location: 'Delhi',
    piece: 'Tailored Rose Co-ord',
    quote:
      'A label that truly understands understated luxury. The co-ord moves from studio meetings to dinner seamlessly.',
  },
  {
    name: 'Meera K.',
    initials: 'MK',
    location: 'Bengaluru',
    piece: 'Chanderi Kurta Set',
    quote:
      'Thoughtful packaging, prompt delivery and breathable fabric that holds its shape all day. Already curating my next order.',
  },
]

export function Testimonials() {
  return (
    <section className="reviews section-wrap" id="reviews">
      <div className="showcase-heading">
        <p className="eyebrow">Kind words</p>
        <h2>Worn &amp; <span className="script">cherished</span></h2>
        <div className="reviews-rating-pill">
          <span>★★★★★</span> 4.9 average across 12,000+ orders
        </div>
      </div>
      <div className="review-grid">
        {reviews.map((review) => (
          <article className="review-card" key={review.name}>
            <span className="review-quote-mark" aria-hidden="true">“</span>
            <div className="stars" aria-label="5 out of 5 stars">
              {[1, 2, 3, 4, 5].map((star) => <span key={star}>★</span>)}
            </div>
            <p>“{review.quote}”</p>
            <div className="review-footer">
              <div className="review-author">
                <span className="review-avatar">{review.initials}</span>
                <div>
                  <strong>{review.name}</strong>
                  <small>{review.location} · Verified Client</small>
                </div>
              </div>
              <span className="review-piece">{review.piece}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Newsletter({ onSubscribe }) {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!email.trim() || submitting) return
    setSubmitting(true)
    try {
      const res = await apiRequest('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim() }),
      })
      setDone(true)
      setEmail('')
      onSubscribe(res.message || 'Thank you — you’re on the list.')
    } catch (err) {
      onSubscribe(err.message || 'Could not subscribe right now.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="newsletter-section section-wrap">
      <div className="newsletter">
        <span className="newsletter-flower flower-left" aria-hidden="true">✿</span>
        <span className="newsletter-flower flower-right" aria-hidden="true">✿</span>
        <div className="newsletter-inner">
          <p className="eyebrow">The Atelier List</p>
          <h2>Notes from the <span className="script">atelier</span></h2>
          <p className="newsletter-copy">
            Early access to limited-run drops, styling notes, and 20% off your first order with <strong>VANI20</strong>.
          </p>

          {done ? (
            <p className="newsletter-success">Thank you — you’re on the private list.</p>
          ) : (
            <form className="newsletter-form" onSubmit={handleSubmit}>
              <label className="sr-only" htmlFor="newsletter-email">Email address</label>
              <input
                id="newsletter-email"
                type="email"
                required
                placeholder="Your email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <button className="button button-dark button-shine" type="submit" disabled={submitting}>
                {submitting ? 'Joining...' : 'Unlock 20% off'}
              </button>
            </form>
          )}
          <p className="newsletter-fine">Thoughtful notes only. Unsubscribe at any time.</p>
        </div>
      </div>
    </section>
  )
}
