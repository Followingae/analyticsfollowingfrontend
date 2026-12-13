'use client'

/** Floating "Review states" panel, only with ?review=1. Lists every registered module and state. */
import * as React from 'react'
import { cn } from '@/lib/utils'
import { REVIEW_REGISTRY, reviewHref } from './registry'

export function ReviewSwitcher() {
  const [on, setOn] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const [cur, setCur] = React.useState<{ path: string; state: string | null }>({ path: '', state: null })
  React.useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    if (p.get('review') === '1') sessionStorage.setItem('ss-review', '1')
    if (p.get('review') === '0') sessionStorage.removeItem('ss-review')
    setOn(sessionStorage.getItem('ss-review') === '1' || (process.env.NODE_ENV !== 'production' && p.get('review') !== '0'))
    setCur({ path: window.location.pathname, state: p.get('state') })
  }, [])
  if (!on) return null
  const view = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('view') : null
  const key = Object.keys(REVIEW_REGISTRY).find((k) => REVIEW_REGISTRY[k].path === cur.path) ?? (cur.path === '/ss-preview' && view && REVIEW_REGISTRY[view] ? view : undefined)
  const m = key ? REVIEW_REGISTRY[key] : null
  if (!m || !key) return null
  // Local review only: every state of this module as one row of chips at the top of the page.
  return (
    <div className="sticky top-0 z-[60] -mx-4 mb-4 border-b border-[var(--line)] bg-[var(--bg)]/95 px-4 py-2 backdrop-blur sm:-mx-8 sm:px-8">
      <div className="mx-auto flex max-w-[1240px] items-center gap-2 overflow-x-auto">
        <span className="shrink-0 text-[12px] font-bold text-[var(--mute)]">States</span>
        <a href={`${m.path}?review=1`} className={cn('shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold', !cur.state ? 'bg-[var(--ink)] text-[var(--bg)]' : 'bg-[var(--stage)] hover:bg-[var(--line)]')}>Live</a>
        {m.states.map((x) => (
          <a key={x.name} href={reviewHref(key, x.name)}
            className={cn('shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-semibold', cur.state === x.name ? 'bg-[var(--ink)] text-[var(--bg)]' : 'bg-[var(--stage)] hover:bg-[var(--line)]')}>{x.label}</a>
        ))}
      </div>
    </div>
  )
}
