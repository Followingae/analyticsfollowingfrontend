'use client'

/**
 * FindingCard: one strategist finding. Headline with the number, a short why, the evidence, and one
 * action that opens the ShortlistSheet with the need behind it.
 */
import * as React from 'react'
import { cn } from '@/lib/utils'
import type { Evidence, Finding } from '@/services/ssSell'
import { Icon } from '../ui'
import { ShortlistSheet } from './ShortlistSheet'

const SEV: Record<Finding['severity'], string> = { high: 'Act on this', medium: 'Worth doing', low: 'Good to know' }

export function FindingCard({ finding, featured, className }: { finding: Finding; featured?: boolean; className?: string }) {
  const [open, setOpen] = React.useState(false)
  return (
    <article className={cn('flex flex-col gap-4 rounded-[26px] border border-[var(--line)] bg-[var(--bg)] p-6', featured && 'md:col-span-2 md:grid md:grid-cols-[1.3fr_1fr] md:items-center md:gap-8', className)}>
      <div className="grid gap-3">
        <span className={cn('w-fit rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[.08em]',
          finding.severity === 'high' ? 'bg-[var(--lime)] text-[var(--ink)]' : 'bg-[var(--stage)] text-[var(--ink2)]')}>{SEV[finding.severity]}</span>
        <h3 className={cn('disp font-bold leading-[1.15]', featured ? 'text-[26px]' : 'text-[20px]')}>{finding.title}</h3>
        <p className="text-[14px] leading-relaxed text-[var(--ink2)]">{finding.body}</p>
        <button type="button" onClick={() => setOpen(true)}
          className="mt-1 inline-flex h-11 w-fit items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-[14px] font-semibold text-[var(--bg)] transition-transform active:scale-[.98]">
          {finding.action.label}<Icon name="right" className="!size-4" />
        </button>
      </div>
      <EvidenceView ev={finding.evidence} />
      <ShortlistSheet open={open} onOpenChange={setOpen} findingId={finding.id}
        need={{ need: finding.action.need, niche: finding.action.niche, country: finding.action.country, formats: finding.action.formats }} />
    </article>
  )
}

const fmt = (v: number, unit: string) => (unit === '%' ? `${v.toFixed(v < 1 ? 2 : 1)}%` : Intl.NumberFormat('en', { notation: 'compact' }).format(v))

export function EvidenceView({ ev }: { ev: Evidence }) {
  if (ev.kind === 'figures') {
    return (
      <dl className="grid grid-cols-2 gap-2">
        {ev.figures.map((f) => (
          <div key={f.label} className="rounded-2xl bg-[var(--stage)] p-4">
            <dd className="disp text-[24px] font-extrabold leading-none">{f.value}</dd>
            <dt className="mt-1.5 text-[12px] font-semibold text-[var(--mute)]">{f.label}</dt>
          </div>
        ))}
      </dl>
    )
  }
  if (ev.kind === 'bars') {
    const max = Math.max(...ev.bars.map((b) => b.value), 1e-9)
    const top = ev.bars.reduce((a, b) => (b.value > a.value ? b : a), ev.bars[0])
    return (
      <ul className="grid gap-2.5" aria-label="Evidence">
        {ev.bars.map((b) => (
          <li key={b.label} className="grid gap-1">
            <div className="flex justify-between text-[13px]"><span className="font-semibold">{b.label}{b.n != null && <span className="font-normal text-[var(--mute)]"> · {b.n} posts</span>}</span><b>{fmt(b.value, ev.unit)}</b></div>
            <div className="h-2.5 overflow-hidden rounded-full bg-[var(--stage)]">
              <div className="h-full rounded-full" style={{ width: `${Math.max(4, (b.value / max) * 100)}%`, background: b === top ? 'var(--ink)' : 'var(--line2)' }} />
            </div>
          </li>
        ))}
      </ul>
    )
  }
  const pts = ev.points
  if (pts.length < 2) return null
  const vals = pts.map((p) => p.value)
  const lo = Math.min(...vals), hi = Math.max(...vals), w = 280, h = 80
  const xy = pts.map((p, i) => [(i / (pts.length - 1)) * w, h - 6 - ((p.value - lo) / (hi - lo || 1)) * (h - 12)])
  return (
    <figure className="grid gap-1">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-[80px] w-full" preserveAspectRatio="none" aria-label="Engagement per post, oldest to newest">
        <polyline points={xy.map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--ink)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <circle cx={xy[xy.length - 1][0]} cy={xy[xy.length - 1][1]} r="4" fill="var(--ink)" />
      </svg>
      <figcaption className="flex justify-between text-[11px] text-[var(--mute)]"><span>{pts[0].label}</span><span>{pts[pts.length - 1].label}</span></figcaption>
    </figure>
  )
}
