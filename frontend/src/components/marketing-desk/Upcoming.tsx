'use client'

/** Emails written ahead, grouped by week. A row opens under itself with the real email beside its facts. */

import * as React from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Panel, Row } from '@/components/console/primitives'
import { ReadState } from '@/components/console/surfaces'
import { useConfirm } from '@/components/console/confirm'
import { marketingApi as api, type QueueRow } from '@/services/marketingApi'
import { cn } from '@/lib/utils'
import { progressLabel, SendProgress } from './Progress'
import { Versions } from './Versions'
import { Act, Checks, Chip, day, EmailFrame, many, sky, time, useAct, useFit, useLoad, type Go } from './kit'

const KIND = { campaign: 'Email', newsletter: 'Newsletter', client: 'Client email', funnel: 'Answer to a brief' }
const gone = (s: QueueRow['status']) => s === 'sending' || s === 'sent' || s === 'stopped'
const weekOf = (v: string | null, status?: QueueRow['status']) => {
  if (status && gone(status)) return 'Sending and just sent'
  if (!v) return 'Waiting for you'
  const d = new Date(v), gap = Math.floor((d.getTime() - Date.now()) / 6048e5)
  if (gap < 0) return 'Due now'
  const mon = new Date(d); mon.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return `Week of ${mon.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`
}

export function Upcoming({ go, openId }: { go: Go; openId?: string }) {
  const { data: d, failed, reload } = useLoad(api.queue)
  const [open, setOpen] = React.useState(openId || '')
  const moving = !!d?.emails.some((e) => e.progress?.next)
  React.useEffect(() => { if (!moving) return; const t = setInterval(() => { if (!document.hidden) void reload() }, 10000); return () => clearInterval(t) }, [moving, reload])
  React.useEffect(() => { if (openId) setOpen(openId) }, [openId])
  const weeks = React.useMemo(() => {
    const m = new Map<string, QueueRow[]>()
    const late = (e: QueueRow) => gone(e.status) ? -new Date(e.send_at || 0).getTime() : 0
    ;[...(d?.emails || [])].sort((a, b) => late(a) - late(b)).forEach((e) => { const w = weekOf(e.send_at, e.status); m.set(w, [...(m.get(w) || []), e]) })
    return [...m].sort((a, b) => Number(b[0] === 'Sending and just sent') - Number(a[0] === 'Sending and just sent'))
  }, [d])
  return (
    <ReadState failed={failed} loading={!d && !failed} empty={false} what="the upcoming emails" onRetry={reload} skeleton={<Skeleton className="h-72 w-full rounded-ds-xl" />}>
      {d && <div className="space-y-ds-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[15px] text-muted-foreground">Written for you about two weeks ahead. Nothing sends until you approve it.</p>
          <Button onClick={() => go('email')}>Write my own</Button>
        </div>
        {weeks.map(([w, rows]) => (
          <section key={w} className="grid gap-3">
            <h2 className="text-base font-semibold">{w}</h2>
            {rows.map((e) => <Item key={e.id} e={e} open={open === e.id} toggle={() => setOpen(open === e.id ? '' : e.id)} reload={reload} go={go} />)}
          </section>
        ))}
        {d.coming.length > 0 && <Panel title="Coming after that" description="Each draft is written about a month before and waits here." flush>
          {d.coming.map((c) => <Row key={c.on} title={c.title} meta={day(c.on)} />)}
        </Panel>}
      </div>}
    </ReadState>
  )
}

function Item({ e, open, toggle, reload, go }: { e: QueueRow; open: boolean; toggle: () => void; reload: () => Promise<void>; go: Go }) {
  const chip = <>{e.status === 'approved' && <Chip tone="good">Approved</Chip>}{gone(e.status) && <Chip tone={e.progress?.paused || e.status === 'stopped' ? 'warn' : 'good'}>{e.status === 'stopped' ? 'Stopped, ' : ''}{progressLabel(e.progress)}</Chip>}</>
  return (
    <article className={cn('overflow-hidden rounded-ds-2xl border bg-card', open && 'shadow-[0_12px_28px_-16px_rgba(16,20,12,0.25)]')}>
      <button type="button" onClick={toggle} aria-expanded={open} className="flex w-full items-center gap-4 p-4 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
        {e.img && <img src={sky(e.img)} alt="" className="hidden h-14 w-20 shrink-0 rounded-xl object-cover sm:block" />}
        <span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-semibold">{e.subject.replace('{brand}', e.contact_id ? e.to : 'your brand')}</b>
          <span className="block truncate text-sm text-muted-foreground">{e.send_at ? `${day(e.send_at)}, ${time(e.send_at)}. ` : ''}{KIND[e.kind]} to {e.to}</span><span className="mt-1.5 block sm:hidden">{chip}</span></span>
        <span className="hidden sm:block">{chip}</span>
        <ChevronDown className={cn('size-5 shrink-0 transition-transform', open && 'rotate-180')} />
      </button>
      {open && <Detail id={e.id} reload={reload} go={go} close={toggle} />}
    </article>
  )
}

function Detail({ id, reload, go, close }: { id: string; reload: () => Promise<void>; go: Go; close: () => void }) {
  const [seg, setSeg] = React.useState('')
  const { data: e, failed, reload: again } = useLoad(() => api.email(id, seg), [id, seg])
  const { busy, act } = useAct()
  const confirm = useConfirm()
  const { ref, scale } = useFit(600)
  const who = e?.audience_preview
  const run = async (a: 'approve' | 'skip' | 'later' | 'back' | 'stop', done: string) => {
    const r = await act(a, () => api.act(id, a), done)
    if (r) { if (a === 'skip' || a === 'stop') close(); await Promise.all([reload(), again()]) }
  }
  const fact = (k: string, v: React.ReactNode) => <div><dt className="text-xs font-medium text-muted-foreground">{k}</dt><dd className="mt-0.5 text-[15px] leading-snug">{v}</dd></div>
  return (
    <div className="border-t p-5 md:p-7">
      <ReadState failed={failed} loading={!e && !failed} empty={false} what="this email" onRetry={again} skeleton={<Skeleton className="h-96 w-full rounded-ds-xl" />}>
        {e && gone(e.status) && <div className="mb-8 border-b pb-8"><SendProgress id={id} /></div>}
        {e && <div className="grid gap-8 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
          <div className="grid content-start gap-6">
            <dl className="grid gap-4">
              {e.reason && fact('Why now', e.reason)}
              {who && !gone(e.status) && fact('Goes to', who.count ? `${many(who.count, 'person', 'people')}. ${who.sample.slice(0, 3).map((x) => x.company || x.name || x.email).join(', ')}` : who.waiting_setup ? `${many(who.waiting_setup, 'person', 'people')}, once the sending address is ready` : 'Nobody yet. Say Yes to people first')}
              {who && !gone(e.status) && who.held.length > 0 && fact('Left out', <ul className="grid gap-1 text-sm">{who.held.slice(0, 5).map((h) => <li key={h.why}>{h.n} {h.why.charAt(0).toLowerCase() + h.why.slice(1)}</li>)}</ul>)}
              {who && !gone(e.status) && who.industries.length > 1 && fact('Industries', <ul className="grid gap-1 text-sm">{who.industries.map((x) => <li key={x.key} className="flex justify-between gap-4"><span>{x.label}</span><span className="tabular-nums text-muted-foreground">{x.n}</span></li>)}</ul>)}
              {fact('From', e.audience === 'people' ? 'partners@following.ae' : e.kind === 'client' ? 'hello@following.ae' : 'team@hello.following.ae')}
              {fact('Inbox shows', <><b className="block font-semibold">{e.subject}</b><span className="text-sm text-muted-foreground">{e.preview}</span></>)}
            </dl>
            {e.checks.some((c) => !c.ok) && <Checks rows={e.checks.filter((c) => !c.ok)} />}
            <div className="flex flex-wrap gap-2">
              {e.status === 'draft' && <><Act busy={busy === 'approve'} onClick={() => run('approve', e.kind === 'funnel' ? 'Approved. It goes within the hour' : 'Approved')}>Approve</Act>
                <Button variant="outline" onClick={() => go('email', { email: id })}>Edit</Button>
                {e.send_at && <Act variant="outline" busy={busy === 'later'} onClick={() => run('later', 'Moved a week later')}>Move a week</Act>}
                <Act variant="ghost" busy={busy === 'skip'} onClick={() => run('skip', 'Skipped')}>Skip</Act></>}
              {e.status === 'approved' && <><Act variant="outline" busy={busy === 'back'} onClick={() => run('back', 'Back to a draft')}>Take back</Act>
                {e.send_at && <Act variant="outline" busy={busy === 'later'} onClick={() => run('later', 'Moved a week later')}>Move a week</Act>}</>}
              {e.status === 'sending' && <Act variant="destructive" busy={busy === 'stop'} onClick={async () => { if (await confirm({ kind: 'routine', title: 'Stop this email?', body: `${e.sent} have gone. Nobody else will get it.`, confirmLabel: 'Stop it' })) void run('stop', 'Stopped') }}>Stop sending</Act>}
            </div>
          </div>
          <div className="grid min-w-0 content-start gap-3">
            <Versions has={Object.keys(e.content.by || {})} on={seg} pick={setSeg} />
            <div ref={ref} className="min-w-0 overflow-hidden rounded-2xl bg-[#ECEDE7]"><EmailFrame html={e.html} scale={scale} title={e.subject} /></div>
          </div>
        </div>}
      </ReadState>
    </div>
  )
}
