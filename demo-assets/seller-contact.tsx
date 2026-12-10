/**
 * INTERNAL — public demo only (demo-assets/ is export-ignored, so this never ships in the template).
 * A "want a site like this?" band for restaurant owners, placed between the fictional restaurant's
 * contact section and the footer. It is rendered as its own small React root so the template's
 * source stays untouched; showcase.config.ts loads it in the browser only.
 */
import { createRoot } from 'react-dom/client'
import { Icon } from '../src/lib/Icon'
import { TornEdge } from '../src/lib/TornEdge'
import './seller-contact.css'

/** The seller's confirmed business Instagram profile. Left empty, the band is not shown. */
const INSTAGRAM_URL = ''

function SellerContact() {
  return (
    <section className="seller section--cream" aria-labelledby="seller-title" data-seller-contact>
      <TornEdge color="var(--brown)" flip seed={57} />
      <div className="seller__inner">
        <div className="seller__text">
          <p className="seller__kicker">From the developer of this demo · not part of Fire Alley</p>
          <h2 id="seller-title" className="seller__title display">
            Want a website like this for your restaurant?
          </h2>
          <p className="seller__copy">
            I’m Eyas, a web developer in Mississauga. I can adapt this design to your restaurant or build a site around
            your brand.
          </p>
        </div>
        <a
          className="btn btn--orange btn--big seller__cta"
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener"
          aria-label="Message Eyas for a quote on Instagram (opens in a new tab)"
        >
          <Icon name="instagram" size={20} />
          <span>Message Eyas for a quote</span>
        </a>
      </div>
      <TornEdge color="var(--orange)" seed={58} />
    </section>
  )
}

function mount() {
  if (!/^https:\/\/(www\.)?instagram\.com\/[A-Za-z0-9._]+\/?$/.test(INSTAGRAM_URL)) return
  const place = () => {
    const footer = document.querySelector('footer.footer')
    if (!footer?.parentNode) return false
    const host = document.createElement('div')
    host.setAttribute('translate', 'no')
    footer.parentNode.insertBefore(host, footer)
    createRoot(host).render(<SellerContact />)
    // the footer moved down: let ScrollTrigger re-measure its scroll-driven animations
    requestAnimationFrame(() => import('../src/lib/anim').then(({ ScrollTrigger }) => ScrollTrigger.refresh()))
    return true
  }
  if (place()) return
  const mo = new MutationObserver(() => place() && mo.disconnect())
  mo.observe(document.getElementById('root') ?? document.body, { childList: true })
}

mount()
