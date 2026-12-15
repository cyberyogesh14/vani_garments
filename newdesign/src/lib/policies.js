export const POLICY_TABS = [
  { id: 'terms', label: 'Terms & Conditions' },
  { id: 'refunds', label: 'Refund & Cancellation' },
  { id: 'shipping', label: 'Shipping & Delivery' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'contact', label: 'Contact Us' },
]

export function resolvePolicyFromLocation() {
  if (typeof window === 'undefined') return null
  const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '')
  const hash = window.location.hash.toLowerCase()

  if (pathname === '/terms' || pathname === '/terms-and-conditions' || hash === '#terms') {
    return 'terms'
  }
  if (
    pathname === '/refund-policy' ||
    pathname === '/refunds' ||
    pathname === '/cancellations-and-refunds' ||
    hash === '#refund-policy' ||
    hash === '#refunds'
  ) {
    return 'refunds'
  }
  if (pathname === '/shipping-policy' || pathname === '/shipping' || hash === '#shipping-policy') {
    return 'shipping'
  }
  if (pathname === '/privacy' || pathname === '/privacy-policy' || hash === '#privacy') {
    return 'privacy'
  }
  if (pathname === '/contact' || pathname === '/contact-us' || hash === '#contact') {
    return 'contact'
  }
  return null
}
