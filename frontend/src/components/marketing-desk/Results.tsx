'use client'

import * as React from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Aed, Panel, Row, Stat, StatGrid } from '@/components/console/primitives'
import { ReadState } from '@/components/console/surfaces'
import { marketingApi as api, type News } from '@/services/marketingApi'
import { SendProgress } from './Progress'
import { Act, day, many, n, SELECT, useAct, useLoad } from './kit'

const pct = (a: number, b: number) => b ? `${Math.round(100 * a / b)}%` : ''

export function Results() {
  const [days, setDays] = React.useState(90)
  const [open, setOpen] = React.useState('')
  const { data: d, failed, reload } = useLoad(() => api.results(days), [days])
  const bars = d ? ([['Sent', d.total.sent], ['Opened', d.total.opened], ['Clicked', d.total.clicked], ['Bought', d.sales.from_email]] as const) : []
  return (
    <ReadState failed={failed} loading={!d && !failed} empty={false} what="the results" onRetry={reload} skeleton={<Skeleton className="h-72 w-full rounded-ds-xl" />}>
      {d && <div className="space-y-ds-5">
        <select aria-label="Period" className={`${SELECT} w-auto`} value={days} onChange={(e) => setDays(Number(e.target.value))}>{[30, 90, 365].map((x) => <option key={x} value={x}>Last {x} days</option>)}</select>
        <StatGrid>
          <Stat label="Sold from emails" value={<Aed>{n(d.sales.email_aed)}</Aed>} hint={many(d.sales.from_email, 'purchase', 'purchases')} tone={d.sales.email_aed ? 'good' : 'neutral'} />
          <Stat label="All self-serve sales" value={<Aed>{n(d.sales.all_aed)}</Aed>} hint={many(d.sales.brands, 'brand', 'brands')} />
          <Stat label="Bounced" value={n(d.total.bounced)} hint="Sending stops by itself above 2%" tone={d.total.bounced ? 'warn' : 'neutral'} />
          <Stat label="Reported as spam" value={n(d.total.spam)} hint="Sending stops by itself above 0.1%" tone={d.total.spam ? 'bad' : 'neutral'} />
        </StatGrid>
        {d.total.sent > 0 && <Panel title="From sent to bought"><div className="grid gap-4">{bars.map(([l, v]) => <div key={l} className="grid gap-1.5"><div className="flex justify-between text-sm"><span>{l}</span><b className="tabular-nums">{n(v)} <span className="font-normal text-muted-foreground">{l !== 'Sent' && pct(v, d.total.sent)}</span></b></div>
          <div className="h-2.5 rounded-full bg-muted"><div className="h-full rounded-full bg-[#1D3E1F] dark:bg-[#8fce7e]" style={{ width: `${v ? Math.max(1, 100 * v / d.total.sent) : 0}%` }} /></div></div>)}</div></Panel>}
        {d.emails.length > 0 && <Panel title="By email" flush>{d.emails.map((e) => <React.Fragment key={e.id}><Row title={e.title} meta={`${day(e.at)}. ${n(e.sent)} sent, ${pct(e.opened, e.sent) || '0%'} opened, ${pct(e.clicked, e.sent) || '0%'} clicked`} right={<span className="text-sm tabular-nums">{e.bought ? <Aed>{n(e.aed)}</Aed> : ''}</span>}
          actions={<Button size="sm" variant="ghost" aria-expanded={open === e.id} onClick={() => setOpen(open === e.id ? '' : e.id)}>{open === e.id ? 'Close' : 'Who got it'}</Button>} />{open === e.id && <div className="border-t p-5"><SendProgress id={e.id} /></div>}</React.Fragment>)}</Panel>}
        {d.industries.length > 0 && <Panel title="By industry" flush>{d.industries.map((x) => <Row key={x.key} title={x.label} meta={`${n(x.sent)} sent, ${pct(x.opened, x.sent)} opened, ${pct(x.clicked, x.sent)} clicked`} right={x.bought ? <span className="text-sm tabular-nums">{x.bought} bought</span> : undefined} />)}</Panel>}
        {d.sources.length > 0 && <Panel title="Where people came from" flush>{d.sources.map((s) => <Row key={s.label} title={s.label} meta={`${many(s.people, 'person', 'people')}, ${n(s.yes)} marked Yes`} right={s.bought ? <span className="text-sm tabular-nums">{s.bought} bought, <Aed>{n(s.aed)}</Aed></span> : undefined} />)}</Panel>}
        {d.pages.length > 0 && <Panel title="Pages that brought enquiries" flush>{d.pages.map((p) => <Row key={p.page} title={p.page} right={<b className="text-sm tabular-nums">{p.n}</b>} />)}</Panel>}
        <Stories />
      </div>}
    </ReadState>
  )
}

/** The world stories waiting for the next newsletters. Hide one and it is never used. */
function Stories() {
  const { data, failed, reload } = useLoad(api.news)
  const { busy, act } = useAct()
  return (
    <ReadState failed={failed} empty={!data?.length} what="the stories" onRetry={reload}>
      <Panel title="Stories for the next newsletter" description="Each one was opened at its source before we used it." flush>
        {data?.filter((x: News) => !x.hidden).map((x) => <Row key={x.id} title={x.title} meta={`${x.who}. ${x.source}, ${day(x.published_on)}`} actions={<>
          <a href={x.url} target="_blank" rel="noreferrer" className="px-2 text-sm font-medium underline underline-offset-2">Read</a>
          <Act size="sm" variant="ghost" busy={busy === x.id} onClick={async () => { await act(x.id, () => api.hideNews(x.id)); await reload() }}>Hide</Act></>} />)}
      </Panel>
    </ReadState>
  )
}
