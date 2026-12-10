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

/** The seller's business Instagram profile (confirmed by the seller). Left empty, the band is not shown. */
const INSTAGRAM_URL = 'https://www.instagram.com/eissa_aldali/'
/** The seller's WhatsApp (Canada, +1 647 581 9684), opening a chat with a ready first message. */
const WHATSAPP_NUMBER = '16475819684'
const WHATSAPP_LABEL = '+1 647-581-9684'
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hi Eyas, I saw the Fire Alley demo and I'd like a quote for my restaurant's website.",
)}`

function SellerContact() {
  return (
    <section id="work-with-eyas" className="seller section--cream" aria-labelledby="seller-title" data-seller-contact>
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
        <div className="seller__actions">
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
          {/^\d{8,15}$/.test(WHATSAPP_NUMBER) && (
            <a
              className="btn btn--brown btn--big seller__cta"
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener"
              aria-label={`WhatsApp Eyas at ${WHATSAPP_LABEL} (opens in a new tab)`}
            >
              <Icon name="phone" size={20} />
              <span>{`WhatsApp ${WHATSAPP_LABEL}`}</span>
            </a>
          )}
        </div>
      </div>
      <TornEdge color="var(--orange)" seed={58} />
    </section>
  )
}

/** A third hero button that jumps to the band. Added next to "See the Menu" / "Find Us" before the
 *  hero's intro runs, so it gets the same entrance animation as its neighbours. */
function addHeroButton() {
  const ctas = document.querySelector('.hero__ctas')
  if (!ctas) return false
  if (!ctas.querySelector('.hero-eyas')) {
    const a = document.createElement('a')
    a.className = 'btn hero-eyas'
    a.href = '#work-with-eyas'
    a.setAttribute('data-cursor', 'Say hi')
    a.textContent = 'Contact us with Eyas'
    ctas.appendChild(a)
  }
  return true
}

function mount() {
  if (!/^https:\/\/(www\.)?instagram\.com\/[A-Za-z0-9._]+\/?$/.test(INSTAGRAM_URL)) return
  if (!addHeroButton()) {
    const mo = new MutationObserver(() => addHeroButton() && mo.disconnect())
    mo.observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true })
  }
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
