'use client'

/**
 * A grid of strategist findings. A finding with handles (hire their creators, pay your best fans)
 * opens the HireSheet with those creators; any other opens the shared ShortlistSheet for its need.
 */
import * as React from 'react'
import { cn } from '@/lib/utils'
import type { SelectionSource } from '@/services/ssSelection'
import { EvidenceView, FindingCard } from '../sell'
import { HireButton, HireSheet } from './HireSheet'
import { toFinding, type HireCreator, type IntelFinding } from './intel'

export function IntelFindings({ findings, creators, source, className }: {
  findings: IntelFinding[]; creators: HireCreator[]; source: SelectionSource; className?: string
}) {
  if (!findings.length) return null
  return (
    <div className={cn('grid gap-4 md:grid-cols-2', className)}>
      {findings.map((f, i) => f.action.handles?.length
        ? <HireFinding key={f.id} f={f} creators={creators} source={source} featured={i === 0} />
        : <FindingCard key={f.id} finding={toFinding(f)} featured={i === 0 && findings.length > 1} />)}
    </div>
  )
}

function HireFinding({ f, creators, source, featured }: { f: IntelFinding; creators: HireCreator[]; source: SelectionSource; featured?: boolean }) {
  const [open, setOpen] = React.useState(false)
  const want = new Set((f.action.handles || []).map((h) => h.toLowerCase()))
  const list = [...creators.filter((c) => want.has(c.username.toLowerCase())), ...creators.filter((c) => !want.has(c.username.toLowerCase()))]
  const fd = toFinding(f)
  return (
    <article className={cn('flex flex-col gap-4 rounded-[26px] border border-[var(--line)] bg-[var(--bg)] p-6', featured && 'md:col-span-2 md:grid md:grid-cols-[1.3fr_1fr] md:items-center md:gap-8')}>
      <div className="grid gap-3">
        <span className={cn('w-fit rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[.08em]',
          f.severity === 'high' ? 'bg-[var(--lime)] text-[var(--ink)]' : 'bg-[var(--stage)] text-[var(--ink2)]')}>{f.severity === 'high' ? 'Act on this' : 'Good to know'}</span>
        <h3 className={cn('disp font-bold leading-[1.15]', featured ? 'text-[26px]' : 'text-[20px]')}>{f.title}</h3>
        <p className="text-[14px] leading-relaxed text-[var(--ink2)]">{f.body}</p>
        <HireButton label={f.action.label} onClick={() => setOpen(true)} />
      </div>
      <EvidenceView ev={fd.evidence} />
      <HireSheet open={open} onOpenChange={setOpen} title={f.action.label} line={f.title} creators={list} source={source} preselect={f.action.handles} />
    </article>
  )
}
