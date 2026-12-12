/**
 * Loads the MetalForge web components from /public/mfc once per page.
 *
 * Each file registers its custom element(s) when it runs, so loading is a plain <script>
 * tag with a cached promise. Nothing here runs on the server.
 */

export const MF_SRC = {
  ix: '/mfc/ix/interactions.js',
  'aurora-border': '/mfc/aurora-border.js',
  'ridge-card': '/mfc/ridge-card.js',
  'darkroom-card': '/mfc/darkroom-card.js',
  'agent-waypoints': '/mfc/agent-waypoints.js',
  'card-carousel': '/mfc/card-carousel.js',
  'booster-pack': '/mfc/booster-pack.js',
  'paper-envelope': '/mfc/paper-envelope.js',
  'stamp-page': '/mfc/stamp-page.js',
  'learning-capsule': '/mfc/learning-capsule.js',
} as const

export type MfKey = keyof typeof MF_SRC

const loading = new Map<string, Promise<void>>()

export function loadMf(key: MfKey): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  const src = MF_SRC[key]
  const hit = loading.get(src)
  if (hit) return hit
  const p = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[data-mf="${src}"]`)
    if (existing) {
      if (existing.dataset.loaded) resolve()
      else existing.addEventListener('load', () => resolve(), { once: true })
      return
    }
    const s = document.createElement('script')
    s.src = src
    s.async = true
    s.dataset.mf = src
    s.onload = () => { s.dataset.loaded = '1'; resolve() }
    s.onerror = () => { loading.delete(src); reject(new Error(`Could not load ${src}`)) }
    document.head.appendChild(s)
  })
  loading.set(src, p)
  return p
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
