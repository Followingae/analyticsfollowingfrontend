'use client'

/**
 * NextSteps: the one place a module says what to do. Up to four findings in a MetalForge accordion
 * (the number in the title, one line under it); beside it, the open finding's evidence and its single
 * creator action. Every module uses this instead of stacks of finding cards.
 */
import * as React from 'react'
import type { Finding } from '@/services/ssSell'
import { ActionButton, RidgeCard } from '../mf'
import { ShortlistSheet } from './ShortlistSheet'

const short = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}.`)

const bigNum = (t: string) => t.match(/[+-]?\d+(?:\.\d+)?%/)?.[0] ?? null
const label = (t: string) => t.replace(/:\s*[+-]?\d+(?:\.\d+)?%\s*engagement/i, '').replace(/,.*$/, '')

export function NextSteps({ findings, title = 'What to do next' }: { findings: Finding[]; title?: string; line?: string }) {
  const list = findings.slice(0, 3)
  const [open, setOpen] = React.useState<Finding | null>(null)
  if (!list.length) return null
  return (
    <section className="grid gap-4" aria-label={title}>
      <h2 className="disp text-[26px] font-extrabold leading-tight">{title}</h2>
      <div className="grid gap-3 md:grid-cols-3">
        {list.map((f) => {
          const n = bigNum(f.title)
          const down = n?.startsWith('-')
          return (
            <RidgeCard key={f.id} className="h-[150px]">
              <div className="flex h-full flex-col p-5">
                <p className="m-0 truncate text-[14px] font-semibold text-[var(--ink2)]" title={f.title}>{label(f.title)}</p>
                <div className="mt-auto flex items-end justify-between gap-3">
                  {n && <b className={'disp text-[40px] font-extrabold leading-none tabular-nums' + (down ? ' text-[#b42318] dark:text-[#ff8a80]' : '')}>{down || n.startsWith('+') ? n : `+${n}`}</b>}
                  <div className="w-fit shrink-0 whitespace-nowrap">
                    <ActionButton label={f.action.label} busyLabel="Finding" doneLabel="Ready" resetAfter={1} onAction={() => setOpen(f)} />
                  </div>
                </div>
              </div>
            </RidgeCard>
          )
        })}
      </div>
      {open && <ShortlistSheet open onOpenChange={(v: boolean) => { if (!v) setOpen(null) }} findingId={open.id}
        need={{ need: open.action.need, niche: open.action.niche, country: open.action.country, formats: open.action.formats }} />}
    </section>
  )
}
