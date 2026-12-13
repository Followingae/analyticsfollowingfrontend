'use client'

/**
 * Strategist findings as compact tiles: the AI insight badge, one big figure, a short title,
 * the creators' faces where there are some, and one button. A finding with handles opens the
 * HireSheet with those creators; any other opens the shared ShortlistSheet for its need.
 */
import * as React from 'react'
import { cn } from '@/lib/utils'
import type { SelectionSource } from '@/services/ssSelection'
import { ShortlistSheet } from '../sell'
import { AiBadge } from '../mf'
import { Avatar } from '../ui'
import { HireSheet } from './HireSheet'
import type { HireCreator, IntelFinding } from './intel'

export function IntelFindings({ findings, creators, source, className }: {
  findings: IntelFinding[]; creators: HireCreator[]; source: SelectionSource; className?: string
}) {
  if (!findings.length) return null
  return (
    <div className={cn('grid gap-3 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {findings.map((f, i) => <Tile key={f.id} f={f} creators={creators} source={source} big={i === 0 && findings.length % 3 !== 0} />)}
    </div>
  )
}

function Tile({ f, creators, source, big }: { f: IntelFinding; creators: HireCreator[]; source: SelectionSource; big?: boolean }) {
  const [open, setOpen] = React.useState(false)
  const want = new Set((f.action.handles || []).map((h) => h.toLowerCase()))
  const faces = creators.filter((c) => want.has(c.username.toLowerCase()))
  const list = [...faces, ...creators.filter((c) => !want.has(c.username.toLowerCase()))]
  const fig = faces.length ? null : f.evidence[0]
  return (
    <article className={cn('group relative flex flex-col gap-4 overflow-hidden rounded-[26px] border border-[var(--line)] bg-[var(--bg)] p-5 transition-all duration-500 hover:-translate-y-0.5 hover:shadow-[0_26px_60px_-36px_rgba(0,0,0,.45)]',
      big && 'sm:col-span-2', f.severity === 'high' && 'bg-[linear-gradient(160deg,var(--lime2),var(--bg)_55%)]')}>
      <AiBadge />
      {fig && (
        <div className="grid gap-1">
          <span className={cn('disp font-extrabold leading-none tracking-[-.03em] tabular-nums', big ? 'text-[56px]' : 'text-[34px]')}>{fig.value.replace(/ engagement$/, '')}</span>
          <span className="text-[12px] font-semibold text-[var(--mute)]">{fig.label}</span>
        </div>
      )}
      <h3 className={cn('m-0 font-bold leading-snug', big ? 'text-[22px]' : 'text-[16px]')}>{f.title}</h3>
      {faces.length > 0 && (
        <div className="flex -space-x-3">{faces.slice(0, 6).map((c) => <Avatar key={c.username} src={c.avatar_url} name={c.username} size={big ? 64 : 40} className="ring-2 ring-[var(--bg)]" />)}</div>
      )}
      <button type="button" onClick={() => setOpen(true)}
        className="mt-auto inline-flex h-10 w-fit max-w-full items-center gap-2 truncate rounded-full bg-[var(--ink)] px-4 text-[13px] font-semibold text-[var(--bg)] transition-[gap,transform] duration-300 hover:gap-3 active:scale-[.98]">
        {f.action.label}<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </button>
      {f.action.handles?.length
        ? <HireSheet open={open} onOpenChange={setOpen} title={f.action.label} line={f.title} creators={list} source={source} preselect={f.action.handles} />
        : <ShortlistSheet open={open} onOpenChange={setOpen} need={{ need: f.action.need, formats: f.action.formats as never, niche: f.action.niche ?? undefined }} />}
    </article>
  )
}
