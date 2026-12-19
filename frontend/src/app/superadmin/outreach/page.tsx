'use client'

/**
 * Outreach: business development's desk for bigger brands. Four short emails are written for one
 * person at a time and sent by hand from the seller's own inbox, so a reply comes back to them.
 */

import * as React from 'react'
import { toast } from 'sonner'
import { ChevronDown, Copy } from 'lucide-react'
import { AuthGuard } from '@/components/AuthGuard'
import { SuperadminLayout } from '@/components/layouts/SuperadminLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHead } from '@/components/console/primitives'
import { ReadState } from '@/components/console/surfaces'
import { useConfirm } from '@/components/console/confirm'
import { ApiError, outreachApi as api, type Creator, type OutreachRow } from '@/services/marketingApi'
import { Act, Chip, day, Field, useAct, useLoad } from '@/components/marketing-desk/kit'
import { cn } from '@/lib/utils'

const STATE = { ready: 'Ready', running: 'Writing to them', replied: 'Replied', done: 'No answer', stopped: 'Stopped' }

export default function OutreachPage() {
  return <AuthGuard requireAuth><SuperadminLayout><Outreach /></SuperadminLayout></AuthGuard>
}

function Outreach() {
  const { data, failed, reload } = useLoad(api.list)
  const [adding, setAdding] = React.useState(false)
  const [open, setOpen] = React.useState('')
  const today = new Date(Date.now() + 4 * 3600e3).toISOString().slice(0, 10)
  return (
    <div className="mx-auto w-full max-w-4xl space-y-ds-4 p-ds-3 md:p-ds-4">
      <PageHead title="Outreach" sub="Four short emails to one person at a bigger brand, sent from your own inbox." action={<Button aria-expanded={adding} onClick={() => setAdding(!adding)}>{adding ? 'Close' : 'New brand'}</Button>} />
      {adding && <New done={(id) => { setAdding(false); setOpen(id); void reload() }} />}
      <ReadState failed={failed} loading={!data && !failed} empty={!data?.length} what="your outreach" onRetry={reload} nothing={adding ? undefined : 'No brands yet. Add the first one.'} skeleton={<Skeleton className="h-64 w-full rounded-ds-xl" />}>
        <div className="grid gap-3">{data?.map((o) => {
          const due = (o.state === 'ready' || o.state === 'running') && !!o.next_on && o.next_on <= today
          return <article key={o.id} className="overflow-hidden rounded-ds-2xl border bg-card">
            <button type="button" aria-expanded={open === o.id} onClick={() => setOpen(open === o.id ? '' : o.id)} className="flex w-full items-center gap-4 p-5 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
              <span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-semibold">{o.company}</b><span className="block truncate text-sm text-muted-foreground">{[o.contact_name, o.title].filter(Boolean).join(', ') || o.contact_email}{!o.mine && o.owner ? `. With ${o.owner}` : ''}</span></span>
              {due ? <Chip tone="warn">Email {o.step + 1} today</Chip> : o.next_on && (o.state === 'ready' || o.state === 'running') ? <Chip>Email {o.step + 1} on {day(o.next_on)}</Chip> : <Chip tone={o.state === 'replied' ? 'good' : 'plain'}>{STATE[o.state]}</Chip>}
              <ChevronDown className={cn('size-5 shrink-0 transition-transform', open === o.id && 'rotate-180')} />
            </button>
            {open === o.id && <Detail o={o} reload={reload} />}
          </article>
        })}</div>
      </ReadState>
    </div>
  )
}

function Detail({ o, reload }: { o: OutreachRow; reload: () => Promise<void> }) {
  const live = o.state === 'ready' || o.state === 'running'
  const [at, setAt] = React.useState(Math.min(o.step, 3))
  const [mails, setMails] = React.useState(o.emails)
  const { busy, act } = useAct()
  React.useEffect(() => { setAt(Math.min(o.step, 3)); setMails(o.emails) }, [o.step, o.emails])
  const m = mails[at]
  const changed = JSON.stringify(mails) !== JSON.stringify(o.emails)
  const set = (x: Partial<typeof m>) => setMails(mails.map((y, i) => i === at ? { ...y, ...x } : y))
  const run = async (a: 'sent' | 'replied' | 'stop', done: string) => { await act(a, () => api.act(o.id, a), done); await reload() }
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(o.contact_email)}&su=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}`
  return (
    <div className="grid gap-5 border-t p-5 md:p-7">
      {o.picks.length > 0 && <ul className="flex flex-wrap gap-4">{o.picks.map((p) => <li key={p.username}><a href={`https://instagram.com/${p.username}`} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 text-sm"><img src={p.avatar} alt="" className="size-10 rounded-full object-cover" /><span><b className="block font-medium">{p.name}</b><span className="text-xs text-muted-foreground">{p.followers} followers</span></span></a></li>)}</ul>}
      <div role="group" aria-label="Emails" className="flex flex-wrap gap-1.5">{mails.map((_, i) => <button key={i} type="button" aria-pressed={at === i} onClick={() => setAt(i)} className={cn('h-9 rounded-full px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', at === i ? 'bg-foreground text-background' : 'bg-muted')}>Email {i + 1}{i < o.step ? ', sent' : ''}</button>)}</div>
      <Field label="Subject"><Input value={m.subject} onChange={(e) => set({ subject: e.target.value })} readOnly={at < o.step} /></Field>
      <Field label="Email"><Textarea rows={11} value={m.body} onChange={(e) => set({ body: e.target.value })} readOnly={at < o.step} className="leading-relaxed" /></Field>
      <div className="flex flex-wrap gap-2">
        {changed && <Act busy={busy === 'edit'} onClick={async () => { await act('edit', () => api.act(o.id, 'edit', mails), 'Saved'); await reload() }}>Save changes</Act>}
        {live && at === o.step && !changed && <><Button asChild><a href={gmail} target="_blank" rel="noreferrer">Open in Gmail</a></Button><Act variant="outline" busy={busy === 'sent'} onClick={() => run('sent', 'Marked as sent')}>I sent it</Act></>}
        <Button variant="outline" onClick={async () => { await navigator.clipboard.writeText(m.body); toast.success('Copied') }}><Copy className="size-4" />Copy</Button>
        {(live || o.state === 'done') && o.step > 0 && <Act variant="outline" busy={busy === 'replied'} onClick={() => run('replied', 'It is on the Sales board')}>They replied</Act>}
        {live && <Act variant="ghost" busy={busy === 'stop'} onClick={() => run('stop', 'Stopped')}>Stop</Act>}
        {o.deal_id && <Button variant="outline" asChild><a href="/work/sales">Open Sales</a></Button>}
      </div>
    </div>
  )
}

function New({ done }: { done: (id: string) => void }) {
  const [v, setV] = React.useState({ company: '', contact_email: '', contact_name: '', title: '', website: '', why: '' })
  const [q, setQ] = React.useState('')
  const [found, setFound] = React.useState<Creator[]>([])
  const [sel, setSel] = React.useState<Creator[]>([])
  const [busy, setBusy] = React.useState(false)
  const confirm = useConfirm()
  React.useEffect(() => { let live = true; const t = setTimeout(() => { api.creators(q).then((r) => { if (live) setFound(r) }).catch(() => { if (live) setFound([]) }) }, 300); return () => { live = false; clearTimeout(t) } }, [q])
  const make = async (anyway = false): Promise<void> => {
    setBusy(true)
    try { done((await api.create({ ...v, picks: sel, anyway })).id) }
    catch (e) {
      if (e instanceof ApiError && e.status === 409) { if (await confirm({ kind: 'routine', title: 'We may know them already', body: e.message, confirmLabel: 'Write to them anyway' })) return make(true) }
      else toast.error(e instanceof Error ? e.message : 'That did not work. Try again.')
    } finally { setBusy(false) }
  }
  const box = (k: keyof typeof v, label: string, type = 'text', required = false) => <Field label={label}><Input type={type} required={required} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></Field>
  return (
    <form className="grid gap-6 rounded-ds-2xl border bg-card p-5 md:p-7" onSubmit={(e) => { e.preventDefault(); void make() }}>
      <div className="grid gap-4 sm:grid-cols-2">{box('company', 'Brand', 'text', true)}{box('website', 'Website')}{box('contact_name', 'Person')}{box('title', 'Their job')}{box('contact_email', 'Their work email', 'email', true)}
        <Field label="Why them, in your words"><Input value={v.why} maxLength={600} placeholder="They opened two branches and work with food creators" onChange={(e) => setV({ ...v, why: e.target.value })} /></Field></div>
      <div className="grid gap-3"><Field label="Three creators to show them"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Food, beauty, or a name" /></Field>
        <ul className="grid gap-2 sm:grid-cols-3">{[...sel, ...found.filter((f) => !sel.some((s) => s.username === f.username))].slice(0, 9).map((x) => { const on = sel.some((s) => s.username === x.username); return <li key={x.username}><button type="button" aria-pressed={on} onClick={() => setSel(on ? sel.filter((s) => s.username !== x.username) : sel.length < 3 ? [...sel, x] : sel)} className={cn('flex w-full items-center gap-3 rounded-xl border p-3 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', on ? 'border-foreground' : 'hover:bg-muted/50')}><img src={x.avatar} alt="" className="size-10 rounded-full object-cover" /><span className="min-w-0"><b className="block truncate font-medium">{x.name}</b><span className="block truncate text-xs text-muted-foreground">{x.why}</span></span></button></li> })}</ul></div>
      <div><Act type="submit" busy={busy} disabled={!v.company || !v.contact_email}>{busy ? 'Writing four emails' : 'Write the emails'}</Act></div>
    </form>
  )
}
