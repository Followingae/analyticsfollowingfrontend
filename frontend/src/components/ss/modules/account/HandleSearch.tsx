'use client'

/**
 * The Instagram handle field: MetalForge Expanding Search (interactions/search, public/mfc/ix).
 * As the brand types, accounts we already hold rise under the field (GET /ss/account/lookup);
 * the typed handle itself is always the first row, so a handle we do not know still works.
 */
import * as React from 'react'
import { fixturesOn, ssRaw, compactNum } from '@/services/ssApi'
import { MfElement } from '../../mf/MfElement'

export interface HandleMatch { handle: string; name?: string | null; followers?: number | null; avatar_url?: string | null }

const FX: HandleMatch[] = [{ handle: 'pizzahutuae', name: 'Pizza Hut UAE', followers: 214000, avatar_url: null }]

export function useHandleLookup(q: string): HandleMatch[] {
  const [m, setM] = React.useState<HandleMatch[]>([])
  React.useEffect(() => {
    const h = q.trim().toLowerCase().replace(/^@/, '')
    if (h.length < 2) { setM([]); return }
    let live = true
    const t = setTimeout(async () => {
      try {
        const r = fixturesOn() ? { matches: FX.filter((x) => x.handle.startsWith(h)) } : await ssRaw(`/ss/account/lookup?q=${encodeURIComponent(h)}`)
        if (live) setM(r.matches || [])
      } catch { if (live) setM([]) }
    }, 350)
    return () => { live = false; clearTimeout(t) }
  }, [q])
  return m
}

export function HandleSearch({ value, onChange, onPick, matches, placeholder = 'Your Instagram handle', width = 440 }: {
  value: string
  onChange: (v: string) => void
  onPick: (handle: string) => void
  matches: HandleMatch[]
  placeholder?: string
  width?: number
}) {
  const el = React.useRef<HTMLElement & { open?: () => void; items?: unknown }>(null)
  const h = value.trim().toLowerCase().replace(/^@/, '')
  const items = React.useMemo(() => {
    const rows = matches.map((m) => ({ title: m.handle, subtitle: [m.name, m.followers != null ? `${compactNum(m.followers)} followers` : null].filter(Boolean).join(' · ') }))
    if (h && !rows.some((r) => r.title === h)) rows.unshift({ title: h, subtitle: 'Read this account' })
    return rows.length ? rows : [{ title: 'yourbrand', subtitle: 'Type your handle; accounts we know appear here' }]
  }, [matches, h])
  React.useEffect(() => { if (el.current) el.current.items = items }, [items])

  return (
    <MfElement ref={el} tag="expanding-search" lib="ix"
      attrs={{ appearance: 'light', placeholder, size: 60, width, 'max-results': 5, 'none-label': 'Type your handle',
        ink: '#0d0f12', 'ink2': '#5b5f57', focus: '#0d0f12', fill: '#f2f3ee', 'fill-hover': '#e9eae4', surface: '#ffffff', highlight: '#e9f7b0' }}
      props={{ items }}
      on={{
        query: (d: { query: string }) => onChange(String(d.query || '').replace(/^@/, '').trim().toLowerCase()),
        select: (d: { item: string }) => { if (h) onPick(String(d.item)) },
      }}
      onReady={(e) => { const x = e as HTMLElement & { open?: () => void }; x.open?.() }} />
  )
}
