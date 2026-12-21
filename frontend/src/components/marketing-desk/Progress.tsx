'use client'

/** Where one email has got to: how many have it, what is left, and every person by name. */

import * as React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ReadState } from '@/components/console/surfaces'
import { marketingApi as api, type PersonState, type Progress as Numbers, type SentPerson } from '@/services/marketingApi'
import { cn } from '@/lib/utils'
import { Chip, day, many, n, time, useLoad } from './kit'

const LABEL: Record<PersonState, string> = { sent: 'Sent', opened: 'Opened', clicked: 'Clicked', bounced: 'Bounced', spam: 'Reported spam', failed: 'Did not send', next: 'Next', waiting: 'Waiting', left: 'Left out' }
const TONE: Partial<Record<PersonState, 'good' | 'warn'>> = { opened: 'good', clicked: 'good', bounced: 'warn', spam: 'warn', failed: 'warn', waiting: 'warn' }
const GROUPS: [string, string, PersonState[]][] = [
  ['all', 'Everyone', []], ['sent', 'Sent', ['sent', 'opened', 'clicked', 'bounced', 'spam']], ['opened', 'Opened', ['opened', 'clicked']], ['clicked', 'Clicked', ['clicked']],
  ['next', 'Still to send', ['next']], ['waiting', 'Waiting', ['waiting']], ['left', 'Left out', ['left']], ['bounced', 'Bounced', ['bounced', 'spam']], ['failed', 'Did not send', ['failed']]]
const REASON: Record<string, string> = { 'Waiting for the first-contact sending service': 'They have never written to us. The separate sending service for new contacts is not connected yet.' }

/** The few words beside the email in the list. */
export const progressLabel = (p?: Numbers | null) => !p ? 'Sending' : p.paused ? `Paused, ${n(p.sent)} sent` : p.next ? `Sending, ${n(p.sent)} of ${n(p.sent + p.next + p.waiting)}` : p.waiting ? `${n(p.sent)} sent, ${n(p.waiting)} waiting` : `${n(p.sent)} sent`

const headline = (p: Numbers) => p.paused ? 'Sending is paused' : p.next ? (p.sent ? 'Sending now' : 'About to start') : p.waiting ? `Sent to everyone we can reach. ${n(p.waiting)} waiting` : 'Finished'

export function SendProgress({ id }: { id: string }) {
  const { data: d, failed, reload } = useLoad(() => api.progress(id), [id])
  const [group, setGroup] = React.useState('all')
  const [q, setQ] = React.useState('')
  const [most, setMost] = React.useState(12)
  const live = !!d?.next
  React.useEffect(() => { const t = setInterval(() => { if (!document.hidden) void reload() }, live ? 5000 : 60000); return () => clearInterval(t) }, [reload, live])
  const pick = GROUPS.find((g) => g[0] === group)![2]
  const inGroup = (s: PersonState[]) => d ? d.people.filter((x) => !s.length || s.includes(x.state)) : []
  const rows = inGroup(pick).filter((x) => `${x.company || ''} ${x.name || ''} ${x.email}`.toLowerCase().includes(q.trim().toLowerCase()))
  const why = d ? Object.entries(d.people.reduce<Record<string, number>>((a, x) => { if ((x.state === 'left' || x.state === 'waiting') && x.why) a[x.why] = (a[x.why] || 0) + 1; return a }, {})) : []
  const goal = d ? d.sent + d.next + d.waiting + d.failed : 0
  const part = (v: number) => goal ? `${100 * v / goal}%` : '0%'

  return (
    <ReadState failed={failed && !d} loading={!d && !failed} empty={false} what="the progress" onRetry={reload} skeleton={<Skeleton className="h-52 w-full rounded-ds-xl" />}>
      {d && <section aria-label="Sending progress" className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <div className="grid gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="text-lg font-semibold">{headline(d)}</h3>
            <p className="text-sm text-muted-foreground"><b className="text-base font-semibold tabular-nums text-foreground">{n(d.sent)}</b> of {n(goal)} sent</p>
          </div>
          <div role="progressbar" aria-label="Sent" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={d.sent} className="flex h-3 overflow-hidden rounded-full bg-muted">
            <span className="bg-[#1D3E1F] transition-[width] duration-500 dark:bg-[#8fce7e]" style={{ width: part(d.sent) }} />
            <span className="bg-[#d08a14]" style={{ width: part(d.waiting + d.failed) }} />
          </div>
          <p className="text-sm text-muted-foreground">
            {d.first_at && `Started ${day(d.first_at)}, ${time(d.first_at)}. `}{d.last_at && `Last one went ${day(d.last_at)}, ${time(d.last_at)}. `}
            {d.paused ? `${d.paused}. Start it again on Today.` : d.next && d.testing && d.sent >= 40 ? 'Testing two subject lines. The rest go when the better one is known.' : d.next_at ? `Next batch at ${time(d.next_at)}${new Date(d.next_at).getTime() - Date.now() > 36e5 ? `, ${day(d.next_at)}` : ''}.` : d.waiting && d.closes_at ? `Anyone still waiting on ${day(d.closes_at)} will not get it.` : ''}
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {([['Opened', d.opened], ['Clicked', d.clicked], ['Bounced', d.bounced], ['Left out', d.left]] as const).map(([k, v]) => <div key={k} className="rounded-xl bg-muted/60 p-3.5"><dt className="text-sm text-muted-foreground">{k}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{n(v)}{k !== 'Left out' && d.sent > 0 && v > 0 && <span className="ml-2 text-sm font-normal text-muted-foreground">{Math.round(100 * v / d.sent)}%</span>}</dd></div>)}
        </dl>
        {why.length > 0 && <div className="grid gap-2"><h4 className="text-sm font-semibold">Why some did not get it</h4>
          <ul className="grid gap-1.5 text-sm">{why.sort((a, b) => b[1] - a[1]).map(([w, v]) => <li key={w} className="flex gap-3"><b className="w-6 shrink-0 text-right tabular-nums">{n(v)}</b><span className="text-muted-foreground">{REASON[w] || w}</span></li>)}</ul></div>}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <div role="group" aria-label="Show" className="flex flex-wrap gap-2">{GROUPS.filter((g) => g[0] === 'all' || inGroup(g[2]).length).map(([k, l, s]) => <button key={k} type="button" aria-pressed={group === k} onClick={() => { setGroup(k); setMost(12) }}
            className={cn('h-9 rounded-full border px-3.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', group === k ? 'border-foreground bg-foreground text-background' : 'hover:bg-muted')}>{l} <span className="tabular-nums opacity-70">{n(inGroup(s).length)}</span></button>)}</div>
          {d.people.length > 12 && <Input value={q} onChange={(x) => setQ(x.target.value)} aria-label="Find a person" placeholder="Find a brand or email" />}
          <ul className="divide-y rounded-xl border">{rows.slice(0, most).map((x) => <Person key={x.email} x={x} />)}{!rows.length && <li className="p-4 text-sm text-muted-foreground">Nobody here.</li>}</ul>
          {rows.length > most && <div><Button size="sm" variant="outline" onClick={() => setMost(most + 50)}>Show {many(Math.min(50, rows.length - most), 'more person', 'more people')}</Button></div>}
        </div>
      </section>}
    </ReadState>
  )
}

function Person({ x }: { x: SentPerson }) {
  const name = x.company || x.name || x.email
  return (
    <li className="flex items-center gap-3 px-4 py-3 text-sm">
      <span className="min-w-0 flex-1"><b className="block truncate font-medium">{name}</b><span className="block break-words text-muted-foreground">{[name === x.email ? null : x.email, x.why && !['next'].includes(x.state) ? x.why : null].filter(Boolean).join('. ')}</span></span>
      {x.at && <span className="hidden whitespace-nowrap tabular-nums text-muted-foreground sm:block">{day(x.at).replace(/^\w+,? /, '')}, {time(x.at)}</span>}
      <Chip tone={TONE[x.state] || 'plain'}>{LABEL[x.state]}</Chip>
    </li>
  )
}
