import { CloseIcon, FlowerIcon, ShieldIcon } from './Icons.jsx'
import { POLICY_TABS } from '../lib/policies.js'

export default function PolicyModal({ activePolicy, onSelectPolicy, onClose }) {
  if (!activePolicy) return null

  return (
    <div className="modal-root policy-modal-root" role="presentation">
      <button className="modal-overlay" type="button" aria-label="Close policy modal" onClick={onClose} />
      <div
        className="policy-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Vani Garments Terms and Policies"
      >
        <button className="modal-close icon-button" type="button" aria-label="Close modal" onClick={onClose}>
          <CloseIcon />
        </button>

        <div className="policy-head">
          <FlowerIcon size={24} className="brand-flower" />
          <p className="eyebrow">Vani Garments · Legal &amp; Razorpay Checkout Policies</p>
          <h2>
            Store <span className="script">policies</span> &amp; terms
          </h2>
          <p className="policy-updated">Last updated: December 2026 · Applicable across India</p>
        </div>

        <div className="policy-tabs" role="tablist" aria-label="Store policies">
          {POLICY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activePolicy === tab.id}
              className={`filter-chip ${activePolicy === tab.id ? 'is-active' : ''}`}
              onClick={() => onSelectPolicy(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="policy-body">
          {activePolicy === 'terms' && (
            <div className="policy-section">
              <h3>Terms &amp; Conditions</h3>
              <p>
                Welcome to <strong>Vani Garments</strong>. By accessing our storefront, creating an account,
                or placing an order, you agree to be bound by the following Terms &amp; Conditions.
              </p>

              <h4>1. Eligibility &amp; Account Responsibility</h4>
              <p>
                You confirm that you are at least 18 years of age (or using this website under the
                supervision of a parent or legal guardian) and that all billing, contact, and delivery
                details provided during checkout are accurate and complete.
              </p>

              <h4>2. Products, Pricing &amp; Promotions</h4>
              <p>
                All prices listed on Vani Garments are in <strong>Indian Rupees (INR ₹)</strong>.
                We strive to display product colours, fabrics, and measurements accurately; however, minor
                variations may occur due to screen calibration or small-batch artisanal dyeing.
                Promotional codes (such as <code>VANI20</code>) are subject to eligibility and may be
                modified or withdrawn without prior notice.
              </p>

              <h4>3. Online Payments via Razorpay</h4>
              <p>
                Online payments (UPI, Credit/Debit Cards, Netbanking, and supported Wallets) are
                processed securely through <strong>Razorpay Software Private Limited</strong>, a PCI-DSS
                compliant payment gateway. By choosing Razorpay at checkout, you authorize Razorpay to
                process the transaction amount shown on the order summary. Vani Garments does not store
                your card number, CVV, bank credentials, or UPI PIN.
              </p>

              <h4>4. Order Confirmation &amp; Stock Availability</h4>
              <p>
                Prepaid orders are confirmed only upon successful Razorpay payment authorization and
                server-side signature verification. In the rare event an item becomes unavailable after
                payment capture, we will notify you promptly and issue a full refund to your original
                payment method.
              </p>

              <h4>5. Intellectual Property &amp; Governing Law</h4>
              <p>
                All designs, photography, trademarks, and content on this site belong to Vani Garments.
                These terms are governed by the laws of India, and any disputes shall be subject to the
                jurisdiction of competent courts in India.
              </p>
            </div>
          )}

          {activePolicy === 'refunds' && (
            <div className="policy-section">
              <h3>Refund &amp; Cancellation Policy</h3>
              <p>
                We want you to love every piece from <strong>Vani Garments</strong>. Please review our
                cancellation, return, and Razorpay refund timelines below.
              </p>

              <h4>1. Order Cancellations</h4>
              <ul>
                <li>
                  <strong>Cash on Delivery (COD):</strong> Orders in <em>pending</em> status can be
                  cancelled directly from your Account → Orders panel before dispatch.
                </li>
                <li>
                  <strong>Prepaid Razorpay Orders:</strong> Because prepaid orders are confirmed
                  immediately upon payment verification, please email{' '}
                  <a href="mailto:hello@vanigarments.in">hello@vanigarments.in</a> or call{' '}
                  <strong>+91 9254112289</strong> with your Order Number within 12 hours (and before
                  dispatch) to request cancellation.
                </li>
              </ul>

              <h4>2. 7-Day Returns &amp; Exchanges</h4>
              <p>
                Eligible garments may be returned or exchanged within <strong>7 days of delivery</strong>,
                provided they are unused, unwashed, unaltered, and returned with original tags and
                packaging intact.
              </p>

              <h4>3. Refund Timeline (Razorpay &amp; Bank Transfers)</h4>
              <ul>
                <li>
                  Approved refunds for prepaid orders are initiated to the{' '}
                  <strong>original payment method via Razorpay</strong> (UPI, Card, Netbanking, or
                  Wallet).
                </li>
                <li>
                  Once initiated, refunds typically reflect within <strong>5–7 business days</strong>,
                  depending on your issuing bank or UPI provider.
                </li>
                <li>
                  If an amount was debited during an interrupted or failed Razorpay checkout session and
                  no order was confirmed, the funds are automatically reversed by Razorpay/your bank
                  within 5–7 business days.
                </li>
              </ul>
            </div>
          )}

          {activePolicy === 'shipping' && (
            <div className="policy-section">
              <h3>Shipping &amp; Delivery Policy</h3>
              <p>
                Every Vani Garments piece is inspected, steamed, and packed with care prior to dispatch.
              </p>

              <h4>1. Shipping Fees</h4>
              <ul>
                <li>
                  <strong>Orders ₹1,999 and above (after promo discounts):</strong> Complimentary shipping
                  across India.
                </li>
                <li>
                  <strong>Orders below ₹1,999:</strong> Flat <strong>₹149</strong> shipping charge.
                </li>
              </ul>

              <h4>2. Dispatch &amp; Delivery Timelines</h4>
              <ul>
                <li>In-stock orders are typically dispatched within <strong>1–2 business days</strong>.</li>
                <li>Metro cities: estimated <strong>3–5 business days</strong> after dispatch.</li>
                <li>Other serviceable pin codes in India: estimated <strong>5–7 business days</strong>.</li>
              </ul>

              <h4>3. Order Updates</h4>
              <p>
                Order confirmation and status updates (Confirmed, Shipped, Delivered) are sent to the
                email address provided at checkout.
              </p>
            </div>
          )}

          {activePolicy === 'privacy' && (
            <div className="policy-section">
              <h3>Privacy Policy</h3>
              <p>
                <strong>Vani Garments</strong> respects your privacy and collects only the information
                necessary to fulfill your orders, authenticate your account, and support your shopping
                experience.
              </p>

              <h4>1. Data We Collect</h4>
              <ul>
                <li>Contact &amp; delivery details: full name, email address, phone number, and shipping address.</li>
                <li>Order &amp; preference history: saved addresses, wishlist, bag items, and order records.</li>
              </ul>

              <h4>2. Payment Security (Razorpay)</h4>
              <p>
                All online payments are processed over encrypted HTTPS/TLS connections directly by{' '}
                <strong>Razorpay</strong>. Vani Garments only stores Razorpay transaction reference IDs
                (Order ID and Payment ID) for verification, customer support, and refund reconciliation.
              </p>

              <h4>3. Cookies &amp; Third-Party Integrations</h4>
              <p>
                We use secure <code>httpOnly</code> session cookies for account login, optional Google
                Sign-In for authentication, and Razorpay Checkout for payments. We never sell or rent
                your personal information to third parties.
              </p>

              <h4>4. Your Rights</h4>
              <p>
                You may request access, correction, or deletion of your account data at any time by
                emailing <a href="mailto:hello@vanigarments.in">hello@vanigarments.in</a>.
              </p>
            </div>
          )}

          {activePolicy === 'contact' && (
            <div className="policy-section">
              <h3>Contact &amp; Grievance Support</h3>
              <p>
                Need help with sizing, an existing order, or a Razorpay payment inquiry? Reach out to our
                customer care team directly.
              </p>
              <div className="policy-contact-card">
                <div><strong>Merchant Name:</strong> Vani Garments</div>
                <div><strong>Email:</strong> <a href="mailto:hello@vanigarments.in">hello@vanigarments.in</a></div>
                <div><strong>Phone:</strong> +91 9254112289</div>
                <div><strong>Support Hours:</strong> Monday – Saturday, 10:00 AM – 6:00 PM IST</div>
                <div><strong>Payment Partner:</strong> Razorpay (UPI, Cards, Netbanking, Wallets)</div>
              </div>
              <p>
                For payment or refund questions, please include your Order Number (e.g.,{' '}
                <code>BB-...</code>) and Razorpay Payment ID (e.g., <code>pay_...</code>) if available.
              </p>
            </div>
          )}
        </div>

        <div className="policy-footer">
          <span className="policy-secure-badge">
            <ShieldIcon size={15} /> Secured by Razorpay · Vani Garments
          </span>
          <button type="button" className="button button-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
