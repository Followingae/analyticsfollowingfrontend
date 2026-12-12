'use client'

/**
 * NextSteps: the one place a module says what to do. Up to four findings in a MetalForge accordion
 * (the number in the title, one line under it); beside it, the open finding's evidence and its single
 * creator action. Every module uses this instead of stacks of finding cards.
 */
import * as React from 'react'
import type { Finding } from '@/services/ssSell'
import { ShortlistSheet } from './ShortlistSheet'

const short = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}.`)

const bigNum = (t: string) => t.match(/[+-]?\d+(?:\.\d+)?%/)?.[0] ?? null
const label = (t: string) => t.replace(/:\s*[+-]?\d+(?:\.\d+)?%\s*engagement/i, '').replace(/,.*$/, '')

export function NextSteps({ findings, title = 'What to do next' }: { findings: Finding[]; title?: string; line?: string }) {
  const list = findings.slice(0, 3)
  const [open, setOpen] = React.useState<Finding | null>(null)
  if (!list.length) return null
  return (
    <section className="card grid h-full content-start gap-1 p-5" aria-label={title}>
      <h3 className="mb-2 text-[19px] font-bold leading-tight">{title}</h3>
      {list.map((f) => {
        const n = bigNum(f.title)
        const down = n?.startsWith('-')
        const on = open?.id === f.id
        return (
          <button key={f.id} type="button" onClick={() => setOpen(on ? null : f)} aria-expanded={on}
            className={'group flex min-w-0 items-center gap-4 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-[var(--stage)]' + (on ? ' bg-[var(--stage)]' : '')}>
            <b className={'disp w-[78px] shrink-0 text-[24px] font-extrabold tabular-nums' + (down ? ' text-[#b42318] dark:text-[#ff8a80]' : '')}>{n ? (down || n.startsWith('+') ? n : `+${n}`) : ''}</b>
            <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{label(f.title)}</span>
            <span className="shrink-0 text-[13px] font-semibold text-[var(--mute)] group-hover:text-[var(--ink)]">{on ? 'Hide' : 'See creators →'}</span>
          </button>
        )
      })}
      {open && <div className="mt-3"><ShortlistSheet open onOpenChange={(v: boolean) => { if (!v) setOpen(null) }} findingId={open.id}
        need={{ need: open.action.need, niche: open.action.niche, country: open.action.country, formats: open.action.formats }} /></div>}
    </section>
  )
}
