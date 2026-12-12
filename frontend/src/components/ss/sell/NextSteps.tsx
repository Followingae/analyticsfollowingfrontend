'use client'

/**
 * NextSteps: the one place a module says what to do. Up to four findings in a MetalForge accordion
 * (the number in the title, one line under it); beside it, the open finding's evidence and its single
 * creator action. Every module uses this instead of stacks of finding cards.
 */
import * as React from 'react'
import type { Finding } from '@/services/ssSell'
import { Accordion, ActionButton } from '../mf'
import { EvidenceView } from './FindingCard'
import { ShortlistSheet } from './ShortlistSheet'

const short = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}.`)

export function NextSteps({ findings, title = 'What to do next', line }: { findings: Finding[]; title?: string; line?: string }) {
  const list = findings.slice(0, 4)
  const [at, setAt] = React.useState(0)
  const [sheet, setSheet] = React.useState(false)
  if (!list.length) return null
  const f = list[Math.max(0, Math.min(at, list.length - 1))]
  return (
    <section className="grid gap-5" aria-label={title}>
      <header>
        <h2 className="disp text-[26px] font-extrabold leading-tight">{title}</h2>
        {line && <p className="mt-1 text-[15px] text-[var(--ink2)]">{line}</p>}
      </header>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)]">
        <Accordion items={list.map((x) => ({ q: short(x.title, 60), a: short(x.body, 200) }))} open={0}
          onToggle={(i: number) => { if (i >= 0) setAt(i) }} />
        <div className="grid gap-5 rounded-[28px] border border-[var(--line)] bg-white p-6 sm:p-7">
          <EvidenceView ev={f.evidence} />
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-5">
            <span className="text-[14px] font-semibold text-[var(--ink2)]">Creators who can act on this</span>
            <div className="w-fit min-w-[200px] whitespace-nowrap">
              <ActionButton className="block w-full" label={f.action.label} busyLabel="Finding creators" doneLabel="Creators ready"
                resetAfter={1.5} onAction={() => setSheet(true)} />
            </div>
          </div>
        </div>
      </div>
      <ShortlistSheet open={sheet} onOpenChange={setSheet} findingId={f.id}
        need={{ need: f.action.need, niche: f.action.niche, country: f.action.country, formats: f.action.formats }} />
    </section>
  )
}
