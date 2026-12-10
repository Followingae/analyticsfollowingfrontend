'use client'

/**
 * The MetalForge shader pieces used by the self-serve modules, as client-only React
 * components. Each has a still fallback for prefers-reduced-motion, which is also what
 * shows before the script has loaded.
 */
import * as React from 'react'
import { MfElement } from './MfElement'
import { prefersReducedMotion } from './loader'

function useReducedMotion(): boolean {
  const [r, setR] = React.useState(false)
  React.useEffect(() => {
    setR(prefersReducedMotion())
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const fn = () => setR(mq.matches)
    mq?.addEventListener?.('change', fn)
    return () => mq?.removeEventListener?.('change', fn)
  }, [])
  return r
}

/* ── aurora-border: the lime frame around the one thing to do next ───────── */

export function AuroraBorder({ children, radius = 28, className }: { children: React.ReactNode; radius?: number; className?: string }) {
  const still = useReducedMotion()
  if (still) {
    return <div className={className} style={{ borderRadius: radius, boxShadow: '0 0 0 1.5px #b9d63a' }}>{children}</div>
  }
  return (
    <MfElement tag="aurora-border" lib="aurora-border" className={className} style={{ display: 'block' }}
      attrs={{ cornerradius: radius, line: '#b9d63a', shine: '#ffffff', curtaintop: '#d7f25c', curtainmid: '#e9f7a8',
               curtainlow: '#f3fad6', glow: '#f3fad6', rest: '#d9dcd2', lineopacity: 0.7, curtainstrength: 0.28,
               outerglow: 0.12, flare: 0.25 }}>
      {children}
    </MfElement>
  )
}

/* ── ridge-card: headline insight cards ─────────────────────────────────── */

export function RidgeCard({ children, lime = false, className }: { children: React.ReactNode; lime?: boolean; className?: string }) {
  const still = useReducedMotion()
  const c = lime ? { front: '#f6fbe2', mid: '#d7f25c', base: '#eef7c4' } : { front: '#ffffff', mid: '#e6e7e1', base: '#f4f4f1' }
  if (still) {
    return <div className={className} style={{ background: c.front, borderRadius: 26, border: '1px solid #e8e8e4' }}>{children}</div>
  }
  return (
    <MfElement tag="ridge-card" lib="ridge-card" className={className}
      style={{ display: 'block', ['--r' as any]: '26px', boxShadow: '0 1px 2px rgba(13,15,18,.05)' }}
      attrs={c}>
      {children}
    </MfElement>
  )
}

/* ── darkroom-card: mention posts developing like prints ─────────────────── */

export function DarkroomCard({ images, className }: { images: string[]; className?: string }) {
  const still = useReducedMotion()
  if (!images.length) return null
  if (still) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={images[0]} alt="" className={className} style={{ borderRadius: 22, objectFit: 'cover', aspectRatio: '4/5', width: '100%' }} />
  }
  return (
    <MfElement tag="darkroom-card" lib="darkroom-card" className={className} style={{ display: 'block', maxWidth: '100%' }}
      attrs={{ transition: 'ink', images: images.filter((u) => !u.includes(',')).join(', ') }} />
  )
}

/* ── card-carousel: planner drafts ──────────────────────────────────────── */

export function CardCarousel({ images, onIndexChange, className }: {
  images: string[]; onIndexChange?: (i: number) => void; className?: string
}) {
  const still = useReducedMotion()
  if (!images.length) return null
  if (still) {
    return (
      <div className={className} style={{ display: 'flex', gap: 12, overflowX: 'auto', padding: 8 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {images.map((s, i) => <img key={i} src={s} alt="" style={{ width: 200, borderRadius: 18, flex: 'none' }} />)}
      </div>
    )
  }
  return (
    <MfElement tag="card-carousel" lib="card-carousel" className={className} style={{ display: 'block', width: '100%', height: '100%' }}
      attrs={{ bg: '#f6f6f3', images: JSON.stringify(images) }}
      on={onIndexChange ? { indexchange: (d) => onIndexChange(Number(d?.index ?? 0)) } : undefined} />
  )
}

/* ── booster-pack: the top five creator matches ─────────────────────────── */

export function BoosterPack({ cards, className }: { cards: string[]; className?: string }) {
  const still = useReducedMotion()
  if (!cards.length) return null
  if (still) {
    return (
      <div className={className} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(140px,1fr))', gap: 12, padding: 16 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {cards.map((s, i) => <img key={i} src={s} alt="" style={{ width: '100%', borderRadius: 16 }} />)}
      </div>
    )
  }
  return (
    <MfElement tag="booster-pack" lib="booster-pack" className={className} style={{ display: 'block', width: '100%', height: '100%' }}
      attrs={{ cards: JSON.stringify(cards), packs: 1, background: 'scene', autoopen: 0, rare: 'true' }} />
  )
}

/* ── paper-envelope: a pricing request on its way ────────────────────────── */

/** Plays each time `playKey` changes to a new non-zero value. */
export function PaperEnvelope({ heading, names, playKey = 0, className }: { heading: string; names: string; playKey?: number; className?: string }) {
  const still = useReducedMotion()
  const el = React.useRef<any>(null)
  React.useEffect(() => {
    if (!playKey) return
    const t = setTimeout(() => { try { el.current?.play?.() } catch { /* not ready */ } }, 200)
    return () => clearTimeout(t)
  }, [playKey])
  if (still) {
    return (
      <div className={className} style={{ display: 'grid', placeItems: 'center', background: '#efe9dc', borderRadius: 24, padding: 32, textAlign: 'center' }}>
        <div><b style={{ fontSize: 22 }}>{heading}</b><div style={{ color: '#3a3f47' }}>{names}</div></div>
      </div>
    )
  }
  return (
    <MfElement ref={el} tag="paper-envelope" lib="paper-envelope" className={className} style={{ display: 'block', width: '100%', height: '100%' }}
      attrs={{ heading, names, subheading: 'FOR THE FOLLOWING TEAM', date: 'Sent today', time: 'Our quote within 24 hours',
               venue: 'FOLLOWING', address: 'Dubai', note: 'Prices come back from our team', reply: 'No credits used',
               outside: 'Pricing request', sealtext: 'F', envelope: '#efe9dc', seal: '#0d0f12', linerbg: '#d7f25c', textsize: '1.6' }} />
  )
}

/* ── stamp-page: approve the brief ──────────────────────────────────────── */

export function StampPage({ src, onDecision, className }: {
  src: string; onDecision?: (d: 'approve' | 'reject') => void; className?: string
}) {
  const still = useReducedMotion()
  if (still) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="The brief" className={className} style={{ width: '100%', objectFit: 'contain', background: '#fff', borderRadius: 24 }} />
  }
  return (
    <MfElement tag="stamp-page" lib="stamp-page" className={className} style={{ display: 'block', width: '100%', height: '100%' }}
      attrs={{ src, approvecolor: '#0d0f12', papercolor: '#ffffff' }}
      on={onDecision ? { decision: (d) => onDecision(d?.decision === 'reject' ? 'reject' : 'approve') } : undefined} />
  )
}

/* ── agent-waypoints: the competitor build, step by step ─────────────────── */

export interface WaypointsApi {
  begin: (title: string, steps: string[]) => void
  step: (label: string) => void
  log: (text: string, meta?: string) => void
  ask: (q: string, options: string[]) => Promise<string>
  confirm: (q: string, opts?: { meta?: string }) => Promise<boolean>
  done: () => void
}

export function AgentWaypoints({ onReady, className, width }: { onReady: (api: WaypointsApi) => void; className?: string; width?: number }) {
  return (
    <MfElement tag="agent-waypoints" lib="agent-waypoints" className={className} style={{ maxWidth: '100%' }}
      attrs={{ width }} onReady={(el) => onReady(el as unknown as WaypointsApi)} />
  )
}
