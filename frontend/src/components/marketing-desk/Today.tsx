'use client'

import * as React from 'react'
import { Check, ChevronDown, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { Aed, Panel, Row, Stat, StatGrid } from '@/components/console/primitives'
import { ReadState } from '@/components/console/surfaces'
import { useConfirm } from '@/components/console/confirm'
import { marketingApi as api, type Domain, type Enquiry } from '@/services/marketingApi'
import { Act, Chip, day, many, n, time, useAct, useLoad, type Go } from './kit'

export function Today({ go }: { go: Go }) {
  const { data: d, failed, reload } = useLoad(api.today)
  const { busy, act } = useAct()
  const offer = d?.offers[0]
  return (
    <ReadState failed={failed} loading={!d && !failed} empty={false} what="today" onRetry={reload} skeleton={<Skeleton className="h-72 w-full rounded-ds-xl" />}>
      {d && <div className="space-y-ds-5">
        {d.paused && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-ds-2xl bg-[#fbeed3] p-5 text-[#4a3508]">
            <p className="text-sm font-medium">Nothing is sending. {d.paused}.</p>
            <Act size="sm" busy={busy === 'go'} onClick={async () => { await act('go', () => api.pause(false), 'Sending is on again'); await reload() }}>Start again</Act>
          </div>
        )}
        <StatGrid>
          <Stat label="People to approve" value={n(d.people)} hint={d.people_by.slice(0, 2).map((x) => `${n(x.n)} ${x.label.toLowerCase()}`).join(', ') || 'All done'} onClick={() => go('people')} />
          <Stat label="Emails to check" value={n(d.emails + d.enquiry_emails)} hint="Written for you, nothing sent" onClick={() => go('upcoming')} />
          <Stat label="On the mailing list" value={n(d.list)} hint={`${many(d.sent_week, 'email', 'emails')} sent this week`} onClick={() => go('results')} />
          {offer
            ? <Stat label={`${offer.name} left`} value={n(offer.cap - offer.used)} hint={<><Aed>{n(offer.sales_aed)}</Aed> sold</>} onClick={() => go('offers')} />
            : <Stat label="Website enquiries" value={n(d.enquiries_week)} hint="In the last 7 days" />}
        </StatGrid>

        {(d.people > 0 || d.emails + d.enquiry_emails > 0 || d.held > 0 || d.next) && (
          <Panel title="Next" flush>
            {d.people > 0 && <Row title={many(d.people, 'person to approve', 'people to approve')} meta="Nobody gets an email until you say Yes" onClick={() => go('people')} right={<span className="text-sm">Review</span>} />}
            {d.emails + d.enquiry_emails > 0 && <Row title={many(d.emails + d.enquiry_emails, 'email ready to check', 'emails ready to check')} meta="Open one to read it, change it or approve it" onClick={() => go('upcoming')} right={<span className="text-sm">Open</span>} />}
            {d.held > 0 && <Row tone="warn" title={`${many(d.held, 'person', 'people')} held from a funnel`} meta="They may belong to business development" onClick={() => go('funnels')} right={<span className="text-sm">Check</span>} />}
            {d.next && <Row tone="good" title={d.next.title} meta={`${d.next.status === 'sending' ? 'Sending now' : `Goes ${day(d.next.send_at)}, ${time(d.next.send_at)}`}`} onClick={() => go('upcoming', { email: d.next!.id })} right={<Chip tone="good">Approved</Chip>} />}
          </Panel>
        )}

        {d.enquiries.length > 0 && <Panel title="Website enquiries" flush>{d.enquiries.map((e) => <EnquiryRow key={e.id} e={e} reload={reload} />)}</Panel>}

        <Sending domain={d.domain} first={d.first_contact_ready} reload={reload} />
        <Hold names={d.hold_companies} reload={reload} />
        {!d.paused && <div><Act variant="ghost" size="sm" busy={busy === 'stop'} onClick={async () => { await act('stop', () => api.pause(true), 'Nothing will send until you start it again'); await reload() }}>Stop all marketing emails</Act></div>}
      </div>}
    </ReadState>
  )
}

function EnquiryRow({ e, reload }: { e: Enquiry; reload: () => void }) {
  const [open, setOpen] = React.useState(false)
  const { busy, act } = useAct()
  const facts = ([['Wants', e.offering], ['Budget', e.budget], ['When', e.timing], ['Phone', e.phone], ['Website', e.website], ['Page', e.page]] as const).filter(([, v]) => v)
  return (
    <div>
      <Row title={e.company || e.name || e.email} meta={`${e.name ? `${e.name}, ` : ''}${day(e.created_at)}`} onClick={() => setOpen(!open)}
        right={<>{e.deal_id && <Chip tone="good">With biz dev</Chip>}<ChevronDown className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} /></>} />
      {open && <div className="mx-6 mb-4 grid gap-4 rounded-2xl bg-muted/50 p-5">
        {e.message && <p className="max-w-[70ch] whitespace-pre-wrap text-sm leading-relaxed">{e.message}</p>}
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[max-content_1fr]">{facts.map(([k, v]) => <React.Fragment key={k}><dt className="text-muted-foreground">{k}</dt><dd className="break-words">{v}</dd></React.Fragment>)}</dl>
        <div className="flex flex-wrap gap-2">
          {!e.deal_id && <Act size="sm" busy={busy === 'd'} onClick={async () => { await act('d', () => api.toBizDev(e.id), 'It is on the Sales board'); reload() }}>Give to biz dev</Act>}
          <Button size="sm" variant="outline" asChild><a href={`mailto:${e.email}`}>Write to them</a></Button>
        </div>
      </div>}
    </div>
  )
}

/** The sending address. One set of records to add once, then this panel shrinks to a line. */
function Sending({ domain, first, reload }: { domain: Domain; first: boolean; reload: () => void }) {
  const [d, setD] = React.useState(domain)
  const { busy, act } = useAct()
  const ok = d.status === 'verified'
  const check = async () => { const x = await act('c', api.domain); if (x) { setD(x); if (x.status === 'verified') reload() } }
  return (
    <Panel title="Sending address" description={ok ? `${d.name} is ready.` : `Marketing emails go from ${d.name}, so your main email stays safe. It needs these records at Cloudflare once.`}
      action={ok ? <Chip tone="good">Ready</Chip> : <Act size="sm" busy={busy === 'c'} onClick={check}>{d.records.length ? 'Check again' : 'Get the records'}</Act>}>
      <div className="grid gap-4">
        {d.error && <p className="text-sm font-medium">Our email provider said: {d.error}</p>}
        {!ok && d.records.length > 0 && <div className="grid gap-2">
          {d.records.map((x, i) => (
            <div key={i} className="grid items-center gap-x-4 gap-y-1 rounded-xl bg-muted/50 p-4 text-sm md:grid-cols-[64px_minmax(0,200px)_minmax(0,1fr)_auto]">
              <b>{x.type}</b><CopyText v={x.name} /><CopyText v={x.value} />
              <span className="text-xs text-muted-foreground">{x.status === 'verified' ? 'Found' : x.priority != null ? `Priority ${x.priority}` : 'Waiting'}</span>
            </div>
          ))}
        </div>}
        <p className="flex items-center gap-2.5 text-sm text-muted-foreground"><span className={`size-2 rounded-full ${first ? 'bg-[#4c9a3f]' : 'bg-[#d08a14]'}`} />
          {first ? 'First emails to people who do not know us are ready to send.' : 'People from Lusha wait for a separate sending service. Everyone else can be emailed without it.'}</p>
      </div>
    </Panel>
  )
}

function CopyText({ v }: { v: string }) {
  const [done, setDone] = React.useState(false)
  return (
    <button type="button" aria-label={`Copy ${v.slice(0, 40)}`} onClick={async () => { await navigator.clipboard.writeText(v); setDone(true); setTimeout(() => setDone(false), 1500) }}
      className="flex min-w-0 items-center gap-2 rounded-md text-left font-mono text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <span className="truncate">{v}</span>{done ? <Check className="size-3.5 shrink-0" /> : <Copy className="size-3.5 shrink-0 text-muted-foreground" />}
    </button>
  )
}

function Hold({ names, reload }: { names: string[]; reload: () => void }) {
  const [v, setV] = React.useState('')
  const { busy, act } = useAct()
  const confirm = useConfirm()
  const save = async (next: string[]) => { await act('h', () => api.hold(next)); setV(''); reload() }
  return (
    <Panel title="Companies on hold" description="They never get a marketing email, whatever list they are on.">
      <div className="flex flex-wrap items-center gap-2">
        {names.map((x) => <button key={x} type="button" aria-label={`Take ${x} off hold`} className="rounded-full bg-muted px-3 py-1.5 text-sm hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={async () => { if (await confirm({ kind: 'routine', title: `Take ${x} off hold?`, body: 'They can get marketing emails again.', confirmLabel: 'Take off hold' })) void save(names.filter((y) => y !== x)) }}>{x} ×</button>)}
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (v.trim()) void save([...names, v.trim()]) }}>
          <Input value={v} onChange={(e) => setV(e.target.value)} placeholder="Company name" aria-label="Company to hold" className="h-9 w-44" />
          <Act size="sm" type="submit" variant="outline" className="h-9" busy={busy === 'h'} disabled={!v.trim()}>Add</Act>
        </form>
      </div>
    </Panel>
  )
}
