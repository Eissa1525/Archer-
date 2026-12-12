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

/* ------------------------------------------------------------------------------------------------ */
/* Reliable jump to the band                                                                         */
/* ------------------------------------------------------------------------------------------------ */
type LenisLike = { scrollTo: (y: number, o?: Record<string, unknown>) => void; stop: () => void; start: () => void }
const BAND = 'work-with-eyas'
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Scroll position that shows the heading and both contact buttons. */
function bandTarget(band: HTMLElement) {
  const y = scrollY
  const top = band.getBoundingClientRect().top + y
  const acts = band.querySelector('.seller__actions')?.getBoundingClientRect()
  const actsBottom = acts ? acts.bottom + y : top + band.offsetHeight
  const max = document.documentElement.scrollHeight - innerHeight
  // band top just under the screen edge; if the buttons would end below the screen, show them instead
  const want = actsBottom - (top - 8) <= innerHeight - 16 ? top - 8 : actsBottom - innerHeight + 16
  return Math.max(0, Math.min(max, Math.round(want)))
}

function optionsOnScreen(band: HTMLElement) {
  const acts = [...band.querySelectorAll('.seller__cta')].map((a) => a.getBoundingClientRect())
  return acts.length > 0 && acts.every((r) => r.top >= 0 && r.bottom <= innerHeight)
}

/** resolves once the page has stopped moving (or after ~2.5 s) */
async function settled() {
  let last = scrollY, still = 0
  for (let i = 0; i < 50 && still < 4; i++) {
    await wait(50)
    still = Math.abs(scrollY - last) < 1 ? still + 1 : 0
    last = scrollY
  }
}

let jumping = false
/** One tap must bring the options on screen, even if the page is still gliding from a swipe or the
 *  wheel (the smooth scroller would otherwise carry on and override a plain #anchor jump), or the
 *  URL already ends in #work-with-eyas. */
async function goToBand() {
  const band = document.getElementById(BAND)
  if (!band || jumping) return
  jumping = true
  if (location.hash !== '#' + BAND) history.pushState(null, '', '#' + BAND)
  const { scroller } = await import('../src/lib/anim')
  const lenis = scroller.lenis as unknown as LenisLike | null
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      const y = bandTarget(band)
      if (lenis) {
        // force: also while stopped; lock: the running glide and new input can't take over
        lenis.scrollTo(y, { duration: attempt ? 0.4 : 1.1, force: true, lock: true, immediate: attempt > 1 })
      } else {
        window.scrollTo({ top: y, behavior: attempt > 1 ? 'auto' : 'smooth' })
      }
      await wait(attempt ? 450 : 1150)
      await settled()
      if (optionsOnScreen(band)) break
    }
  } finally {
    jumping = false
  }
  band.querySelector<HTMLElement>('#seller-title')?.focus({ preventScroll: true })
}

/* ------------------------------------------------------------------------------------------------ */
/* Floating button                                                                                   */
/* ------------------------------------------------------------------------------------------------ */
/** Small "Connect with Eyas" button fixed bottom right. Dark with light text and a message icon, so it
 *  never reads as the restaurant's orange "Contact Us". */
function EyasBadge() {
  return (
    <a
      className="eyas-fab"
      href={'#' + BAND}
      data-cursor="Say hi"
      onClick={(e) => {
        e.preventDefault()
        void goToBand()
      }}
    >
      <Icon name="mail" size={18} />
      <span>Connect with Eyas</span>
    </a>
  )
}

const TAPPABLE = 'a[href], button, input, select, textarea, [role="button"], [role="tab"]'

/** Keeps the button off every other control: when its resting spot (bottom right) would cover one, it
 *  lifts above it; if no free spot is left close to the bottom, it fades out until there is. */
function avoidOtherControls(host: HTMLElement) {
  const fab = () => host.querySelector<HTMLElement>('.eyas-fab')
  let queued = false
  const check = () => {
    queued = false
    const el = fab()
    if (!el) return
    const w = el.offsetWidth, h = el.offsetHeight
    const right = parseFloat(getComputedStyle(el).right) || 16
    const bottom = parseFloat(getComputedStyle(el).bottom) || 16
    const left = innerWidth - right - w
    const rest = innerHeight - bottom - h // resting top edge
    const visibleControl = (c: Element) => {
      const r = c.getBoundingClientRect()
      if (r.width < 2 || r.height < 2) return null
      const hit = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).find((x) => !el.contains(x))
      return hit && (hit === c || c.contains(hit)) ? r : null
    }
    const controls = [...document.querySelectorAll(TAPPABLE)].filter((c) => !el.contains(c))
    let top = rest
    for (let guard = 0; guard < 8; guard++) {
      const pad = 8
      const blockers = controls
        .map((c) => {
          const r = c.getBoundingClientRect()
          const overlaps = r.left < left + w + pad && r.right > left - pad && r.top < top + h + pad && r.bottom > top - pad
          return overlaps ? visibleControl(c) : null
        })
        .filter((r): r is DOMRect => !!r)
      if (!blockers.length) break
      top = Math.min(...blockers.map((r) => r.top)) - h - 10
    }
    // lift at most ~180 px (enough to clear the hero arrows and buttons on small phones, or the cart
    // button); beyond that it would float mid-screen, so it steps aside until there is room again
    const free = top >= rest - 180 && top >= innerHeight * 0.45
    el.style.setProperty('--eyas-lift', `${free ? Math.round(top - rest) : 0}px`)
    el.classList.toggle('is-blocked', !free)
  }
  const queue = () => {
    if (!queued) {
      queued = true
      requestAnimationFrame(check)
    }
  }
  addEventListener('scroll', queue, { passive: true })
  addEventListener('resize', queue)
  setInterval(queue, 300) // things also move without scrolling (carousel, cart button, animations)
  queue()
}

function addBadge() {
  const host = document.createElement('div')
  host.setAttribute('translate', 'no')
  document.body.appendChild(host)
  createRoot(host).render(<EyasBadge />)
  requestAnimationFrame(() => avoidOtherControls(host))
  // step aside while the band itself is on screen: the badge would only repeat it there
  const watch = () => {
    const band = document.getElementById(BAND)
    if (!band) return requestAnimationFrame(watch)
    new IntersectionObserver(([e]) => document.documentElement.classList.toggle('eyas-band-visible', e.isIntersecting), {
      threshold: 0.25,
    }).observe(band)
    // opened from a shared link ending in #work-with-eyas: the band did not exist yet when the browser
    // tried to jump, so go there once the page has loaded
    if (location.hash === '#' + BAND) {
      const go = () => setTimeout(() => void goToBand(), 400)
      if (document.readyState === 'complete') go()
      else addEventListener('load', go, { once: true })
    }
  }
  watch()
}

function mount() {
  if (!/^https:\/\/(www\.)?instagram\.com\/[A-Za-z0-9._]+\/?$/.test(INSTAGRAM_URL)) return
  addBadge()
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
