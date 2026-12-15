import { FacebookIcon, FlowerIcon, InstagramIcon, PinterestIcon } from './Icons.jsx'

const columns = [
  {
    title: 'Shop',
    links: [
      { label: 'New arrivals', href: '#new' },
      { label: 'Dresses', href: '#shop' },
      { label: 'Ethnic wear', href: '#shop' },
      { label: 'Co-ords', href: '#shop' },
      { label: 'Tops', href: '#shop' },
    ],
  },
  {
    title: 'Policies',
    links: [
      { label: 'Terms & Conditions', policy: 'terms', href: '#terms' },
      { label: 'Privacy Policy', policy: 'privacy', href: '#privacy' },
      { label: 'Refund & Cancellation', policy: 'refunds', href: '#refund-policy' },
      { label: 'Shipping & Delivery', policy: 'shipping', href: '#shipping-policy' },
      { label: 'Contact Us', policy: 'contact', href: '#contact' },
    ],
  },
  {
    title: 'About',
    links: [
      { label: 'Our story', href: '#story' },
      { label: 'The atelier journal', href: '#spotlight' },
      { label: 'Client reviews', href: '#reviews' },
      { label: 'Shipping & returns', policy: 'refunds', href: '#refund-policy' },
    ],
  },
]

export default function Footer({ onAdminOpen, onOpenPolicy }) {
  return (
    <footer className="site-footer">
      <div className="footer-inner section-wrap">
        <div className="footer-brand">
          <a className="brand" href="#home">
            <FlowerIcon size={28} className="brand-flower" />
            <span className="brand-text">vani <span>garments</span></span>
          </a>
          <p>
            Considered clothing in soft, enduring colours. Designed for women who dress for
            themselves — quietly, confidently and well.
          </p>
          <div className="social-links">
            <a href="#reviews" aria-label="Instagram"><InstagramIcon size={18} /></a>
            <a href="#reviews" aria-label="Facebook"><FacebookIcon size={18} /></a>
            <a href="#reviews" aria-label="Pinterest"><PinterestIcon size={18} /></a>
          </div>
        </div>

        {columns.map((column) => (
          <div className="footer-column" key={column.title}>
            <h3>{column.title}</h3>
            <ul>
              {column.links.map((link) => (
                <li key={link.label}>
                  {link.policy && onOpenPolicy ? (
                    <button
                      type="button"
                      className="footer-policy-btn"
                      onClick={() => onOpenPolicy(link.policy)}
                    >
                      {link.label}
                    </button>
                  ) : (
                    <a href={link.href}>{link.label}</a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="footer-column footer-contact">
          <h3>Say hello</h3>
          <p>hello@vanigarments.in</p>
          <p>+91 9254112289</p>
          <p className="footer-address">Mon–Sat, 10am – 6pm IST</p>
          {onAdminOpen && (
            <button type="button" className="footer-admin-link" onClick={onAdminOpen}>
              Admin panel
            </button>
          )}
        </div>
      </div>
      <div className="footer-bottom section-wrap">
        <p>© 2026 Vani Garments. All rights reserved.</p>
        <div className="payment-pills">
          <span>Razorpay</span><span>UPI</span><span>VISA</span><span>Mastercard</span><span>COD</span>
        </div>
      </div>
    </footer>
  )
}
