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
    setOn(sessionStorage.getItem('ss-review') === '1')
    setCur({ path: window.location.pathname, state: p.get('state') })
  }, [])
  if (!on) return null
  return (
    <div className="fixed bottom-5 left-5 z-[60] w-[290px] overflow-hidden rounded-[20px] border border-[var(--line)] bg-[var(--bg)] shadow-[0_12px_40px_rgba(0,0,0,.14)]">
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between px-4 py-3 text-[13px] font-bold">
        Review states<span className="text-[var(--mute)]">{open ? 'Hide' : 'Show'}</span>
      </button>
      {open && (
        <div className="max-h-[60vh] overflow-y-auto border-t border-[var(--line)] px-2 py-2">
          {Object.entries(REVIEW_REGISTRY).map(([key, m]) => (
            <div key={key} className="mb-2">
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-[.08em] text-[var(--mute)]">{m.label}</div>
              {m.states.map((s) => {
                const active = cur.path === m.path && cur.state === s.name
                return (
                  <a key={s.name} href={reviewHref(key, s.name)}
                    className={cn('block rounded-xl px-2 py-1.5 text-[13px]', active ? 'bg-[var(--lime)] font-semibold' : 'hover:bg-[var(--stage)]')}>{s.label}</a>
                )
              })}
            </div>
          ))}
          <a href="?review=0&fixtures=0" className="block px-2 py-1.5 text-[12px] text-[var(--mute)]">Leave review mode</a>
        </div>
      )}
    </div>
  )
}
