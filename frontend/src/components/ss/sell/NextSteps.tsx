'use client'

/**
 * NextSteps: the one place a module says what to do. Up to four findings in a MetalForge accordion
 * (the number in the title, one line under it); beside it, the open finding's evidence and its single
 * creator action. Every module uses this instead of stacks of finding cards.
 */
import * as React from 'react'
import { createPortal } from 'react-dom'
import type { Finding } from '@/services/ssSell'
import { ShortlistSheet } from './ShortlistSheet'

const short = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}.`)

const bigNum = (t: string) => t.match(/[+-]?\d+(?:\.\d+)?%/)?.[0] ?? null
const tag = (t: string) => t.split(/\s(?:earn|earns|is|are|beats|get|gets)\s|:/i)[0].replace(/^Posts with an? /i, 'With a ').replace(/^Engagement$/i, 'Recent posts')
const label = (t: string) => t.replace(/:\s*[+-]?\d+(?:\.\d+)?%\s*engagement/i, '').replace(/,.*$/, '')

/** Shortlist panels open full width under the page's bento (the #ss-panel slot), not inside a small card. */
export function PanelSlot({ children }: { children: React.ReactNode }) {
  const [el, setEl] = React.useState<HTMLElement | null>(null)
  React.useEffect(() => { setEl(document.getElementById('ss-panel')) }, [])
  React.useEffect(() => { if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80) }, [el])
  return el ? createPortal(children, el) : <div className="mt-3">{children}</div>
}

export function NextSteps({ findings, title = 'What to do next' }: { findings: Finding[]; title?: string; line?: string }) {
  const list = findings.slice(0, 3)
  const [open, setOpen] = React.useState<Finding | null>(null)
  if (!list.length) return null
  return (
    <section className="card grid h-full content-start gap-1 p-5" aria-label={title}>
      <h3 className="mb-2 text-[19px] font-bold leading-tight">{title}</h3>
      <div className="grid gap-2 sm:grid-cols-3">
      {list.map((f) => {
        const n = bigNum(f.title)
        const down = n?.startsWith('-')
        const on = open?.id === f.id
        return (
          <button key={f.id} type="button" onClick={() => setOpen(on ? null : f)} aria-expanded={on} title={f.title}
            className={'group grid min-w-0 gap-1 rounded-2xl p-3 text-left transition-colors hover:bg-[var(--stage)]' + (on ? ' bg-[var(--stage)]' : '')}>
            <b className={'disp text-[28px] font-extrabold leading-none tabular-nums' + (down ? ' text-[#b42318] dark:text-[#ff8a80]' : '')}>{n ? (down || n.startsWith('+') ? n : `+${n}`) : ''}</b>
            <span className="flex min-w-0 items-center justify-between gap-2 text-[13px] font-semibold text-[var(--ink2)]">
              <span className="truncate">{tag(f.title)}</span>
              <span aria-hidden className="shrink-0 text-[var(--mute)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--ink)]">{on ? '×' : '→'}</span>
            </span>
          </button>
        )
      })}
      </div>
      {open && <PanelSlot><ShortlistSheet open onOpenChange={(v: boolean) => { if (!v) setOpen(null) }} findingId={open.id}
        need={{ need: open.action.need, niche: open.action.niche, country: open.action.country, formats: open.action.formats }} /></PanelSlot>}
    </section>
  )
}
