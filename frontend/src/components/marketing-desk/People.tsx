'use client'

import * as React from 'react'
import { Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ReadState } from '@/components/console/surfaces'
import { useConfirm } from '@/components/console/confirm'
import { marketingApi as api, type Person, type People as Data } from '@/services/marketingApi'
import { cn } from '@/lib/utils'
import { INDUSTRY } from './Versions'
import { Act, Chip, many, n, SELECT, useAct, useLoad } from './kit'

const VIEWS = [['pending', 'To approve'], ['yes', 'On the list'], ['once', 'One-off only'], ['no', 'No'], ['unsubscribed', 'Stopped']] as const
const REL = { client: 'Managed client', deal: 'Biz dev is talking to', unsure: 'May be the same as', account: '' }

export function People() {
  const [view, setView] = React.useState<string>('pending')
  const [src, setSrc] = React.useState('')
  const [seg, setSeg] = React.useState('')
  const [typed, setTyped] = React.useState('')
  const [q, setQ] = React.useState('')
  const [off, setOff] = React.useState(0)
  const [adding, setAdding] = React.useState(false)
  const { data: d, setData, failed, reload } = useLoad(() => api.people(view, src, q, off, seg), [view, src, q, off, seg])
  const { busy, act } = useAct()
  const confirm = useConfirm()
  React.useEffect(() => { const t = setTimeout(() => { setQ(typed); setOff(0) }, 300); return () => clearTimeout(t) }, [typed])
  const pickView = (v: string) => { setView(v); setSrc(''); setSeg(''); setOff(0) }

  const say = async (p: Person, state: 'yes' | 'no' | 'pending') => {
    // The row answers at once and goes back if the save fails.
    const mark = (s: Person['state']) => setData((x: Data | null) => x && ({ ...x, people: x.people.map((y) => y.id === p.id ? { ...y, state: s } : y) }))
    mark(state)
    if (!(await act(p.id, () => api.decide([p.id], state)))) mark(p.state)
  }
  const label = d?.sources.find((s) => s.key === src)
  const all = async (state: 'yes' | 'no') => {
    if (!label) return
    const ok = await confirm({ kind: 'routine', title: `${state === 'yes' ? 'Yes' : 'No'} to everyone in ${label.label}?`,
      body: state === 'yes' ? 'Clients, open deals and doubtful matches stay here for you to check one by one.' : 'They will not get marketing emails.', confirmLabel: state === 'yes' ? 'Yes to all' : 'No to all' })
    if (!ok) return
    const r = await act('all', () => api.decideAll(src, state))
    if (r) { setSrc(''); setOff(0); await reload() }
  }
  return (
    <div className="space-y-ds-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Show" className="flex flex-wrap gap-1.5">
          {VIEWS.map(([k, l]) => <button key={k} type="button" aria-pressed={view === k} onClick={() => pickView(k)}
            className={cn('h-9 rounded-full px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', view === k ? 'bg-foreground text-background' : 'bg-muted hover:bg-muted/70')}>{l}{d ? ` ${n(d.counts[k])}` : ''}</button>)}
        </div>
        <div className="flex gap-2"><Input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Search" aria-label="Search people" className="h-9 w-40 sm:w-56" />
          <Button variant="outline" className="h-9" aria-expanded={adding} onClick={() => setAdding(!adding)}>Add people</Button></div>
      </div>
      {adding && <Add done={() => { void reload() }} />}
      {d && d.industries.length > 0 && <div role="group" aria-label="Industry" className="flex flex-wrap items-center gap-2">
        {[{ key: '', label: 'All industries', yes: 0, pending: 0 }, ...d.industries].map((s) => <button key={s.key || 'all'} type="button" aria-pressed={seg === s.key} onClick={() => { setSeg(s.key); setOff(0) }}
          className={cn('h-8 rounded-full border px-3 text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', seg === s.key ? 'border-foreground font-semibold' : 'text-muted-foreground hover:text-foreground')}>{s.label}{s.key && (view === 'yes' || view === 'pending') ? ` ${n(view === 'yes' ? s.yes : s.pending)}` : ''}</button>)}
      </div>}
      {d && d.sources.length > 1 && <div className="flex flex-wrap items-center gap-2">
        {d.sources.map((s) => <button key={s.key} type="button" aria-pressed={src === s.key} onClick={() => { setSrc(src === s.key ? '' : s.key); setOff(0) }}
          className={cn('h-8 rounded-full border px-3 text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', src === s.key ? 'border-foreground font-semibold' : 'text-muted-foreground hover:text-foreground')}>{s.label} {n(s.n)}</button>)}
        {view === 'pending' && label && <span className="flex gap-2 sm:ml-auto"><Act size="sm" busy={busy === 'all'} onClick={() => all('yes')}>Yes to all {n(label.n)}</Act><Act size="sm" variant="outline" busy={busy === 'all'} onClick={() => all('no')}>No to all</Act></span>}
      </div>}
      <ReadState failed={failed} loading={!d && !failed} empty={!d?.people.length} what="the people" onRetry={reload}
        nothing={q ? 'Nobody matches that.' : view === 'pending' ? 'Everyone has an answer.' : 'Nobody here yet.'} skeleton={<Skeleton className="h-96 w-full rounded-ds-xl" />}>
        <ul className="overflow-hidden rounded-ds-2xl border bg-card">
          {d?.people.map((p) => <One key={p.id} p={p} busy={busy === p.id} say={say} industry={async (k) => { setData((x: Data | null) => x && ({ ...x, people: x.people.map((y) => y.id === p.id ? { ...y, segment: k } : y) })); await act(p.id, () => api.setIndustry([p.id], k)) }} match={async (o) => { await act(p.id, () => api.match(p.id, o)); await reload() }} />)}
        </ul>
        {d && d.total > 50 && <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{n(off + 1)} to {n(Math.min(off + 50, d.total))} of {n(d.total)}</span>
          <span className="flex gap-2"><Button size="sm" variant="outline" disabled={!off} onClick={() => setOff(off - 50)}>Back</Button><Button size="sm" variant="outline" disabled={off + 50 >= d.total} onClick={() => setOff(off + 50)}>Next</Button></span></div>}
      </ReadState>
    </div>
  )
}

function One({ p, busy, say, match, industry }: { p: Person; busy: boolean; industry: (k: string) => void; say: (p: Person, s: 'yes' | 'no' | 'pending') => void; match: (o: 'allow' | null) => void }) {
  const line = [p.name, p.title, p.company ? p.email : null].filter(Boolean).join(', ')
  const rel = p.relation && p.relation !== 'account' ? (p.relation === 'client' ? REL.client : `${REL[p.relation]} ${p.relation_name ?? ''}`) : null
  return (
    <li className="grid gap-3 border-b p-4 last:border-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,260px)_auto] sm:items-center">
      <div className="min-w-0"><b className="block truncate text-[15px] font-semibold">{p.company || p.name || p.email}</b><span className="block truncate text-sm text-muted-foreground">{line || p.email}</span></div>
      <div className="flex min-w-0 flex-wrap items-center gap-1.5"><select aria-label={`Industry of ${p.company || p.email}`} value={p.segment || ''} onChange={(e) => industry(e.target.value)} className="h-7 max-w-full rounded-full bg-muted px-2.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{!p.segment && <option value="">Choose industry</option>}{Object.entries(INDUSTRY).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select><Chip>{p.source_label}</Chip>
        {rel && p.override !== 'allow' && <Chip tone="warn">{rel}</Chip>}
        {p.relation === 'unsure' && p.override !== 'allow' && <button type="button" onClick={() => match('allow')} className="text-xs font-medium underline underline-offset-2">Not the same</button>}
        {p.note && <span className="w-full truncate text-xs text-muted-foreground" title={p.note}>{p.note}</span>}
        {p.sent > 0 && <span className="text-xs text-muted-foreground">{many(p.sent, 'email', 'emails')}, {many(p.clicked, 'click', 'clicks')}</span>}
      </div>
      {p.unsubscribed_at ? <span className="text-sm text-muted-foreground">{p.unsubscribed_why || 'They asked us to stop'}</span>
        : <div className="flex gap-1.5" role="group" aria-label={`Email ${p.company || p.email}?`}>
          {(['yes', 'no'] as const).map((s) => <button key={s} type="button" disabled={busy} aria-pressed={p.state === s} onClick={() => say(p, p.state === s ? 'pending' : s)}
            className={cn('h-10 min-w-16 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60', p.state === s ? 'border-foreground bg-foreground text-background' : 'hover:bg-muted')}>{s === 'yes' ? 'Yes' : 'No'}</button>)}
        </div>}
    </li>
  )
}

/** New marketing people from Lusha, inside the monthly limit. They are marked Yes unless something about them is unclear. */
function Find({ done }: { done: () => void }) {
  const { data: d, setData } = useLoad(api.lusha)
  const [kind, setKind] = React.useState('food')
  const [count, setCount] = React.useState(25)
  const [told, setTold] = React.useState('')
  const { busy, act } = useAct()
  if (!d?.ready) return null
  const left = Math.max(0, d.limit - d.used)
  const go = async () => {
    setTold('')
    const r = await act('find', () => api.findPeople(kind, count))
    if (!r) return
    setData({ ...d, used: r.used })
    setTold(`${many(r.added, 'new person', 'new people')} added to your list. ${many(r.spent, 'credit', 'credits')} used.${r.known ? ` ${r.known} we already had.` : ''}${r.note ? ` ${r.note}.` : ''}${r.end ? ' That was the end of this list.' : ''}`)
    done()
  }
  return (
    <div className="grid gap-3 border-b pb-6 md:col-span-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2"><b className="text-sm">Find marketing people in the UAE</b><span className="text-sm text-muted-foreground">{n(d.used)} of {n(d.limit)} Lusha credits used this month</span></div>
      <div className="flex flex-wrap gap-2">
        <select aria-label="Kind of brand" className={`${SELECT} w-auto`} value={kind} onChange={(e) => setKind(e.target.value)}>{d.kinds.map((k) => <option key={k.key} value={k.key}>{k.label}</option>)}</select>
        <select aria-label="How many" className={`${SELECT} w-auto`} value={count} onChange={(e) => setCount(Number(e.target.value))}>{[10, 25, 50].map((x) => <option key={x} value={x}>{x} people</option>)}</select>
        <Act busy={busy === 'find'} disabled={!left} onClick={go} className="h-10">Find people</Act>
      </div>
      <p className="text-sm text-muted-foreground">{left ? 'About one credit a person. Only one person per company, and only work emails. They are marked Yes for you.' : 'This month is used up. It starts again on the 1st.'}</p>
      {told && <p role="status" className="text-sm font-medium">{told}</p>}
    </div>
  )
}

function Add({ done }: { done: () => void }) {
  const [v, setV] = React.useState({ email: '', name: '', company: '' })
  const [told, setTold] = React.useState('')
  const { busy, act } = useAct()
  const pick = async (f: File | undefined) => {
    if (!f) return
    const r = await act('f', () => api.importPeople(f, 'lusha'))
    if (r) { setTold(Object.entries(r).filter(([, x]) => typeof x === 'number').map(([k, x]) => `${k.replace(/_/g, ' ')}: ${n(x)}`).join(', ')); done() }
  }
  return (
    <div className="grid gap-6 rounded-ds-2xl border bg-card p-5 md:grid-cols-2">
      <Find done={done} />
      <form className="grid content-start gap-2" onSubmit={async (e) => { e.preventDefault(); if (await act('a', () => api.addPerson(v), 'Added')) { setV({ email: '', name: '', company: '' }); done() } }}>
        <b className="text-sm">One person</b>
        {(['email', 'name', 'company'] as const).map((k) => <Input key={k} type={k === 'email' ? 'email' : 'text'} required={k === 'email'} aria-label={k} placeholder={{ email: 'Work email', name: 'Name', company: 'Company' }[k]} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />)}
        <div><Act type="submit" size="sm" busy={busy === 'a'}>Add</Act></div>
      </form>
      <div className="grid content-start gap-2"><b className="text-sm">A Lusha export</b>
        <p className="text-sm text-muted-foreground">Save it as CSV. Anyone we already know is matched, not added twice, and everyone waits for your Yes.</p>
        <label className="inline-flex h-10 w-fit cursor-pointer items-center gap-2 rounded-md border px-4 text-sm font-medium focus-within:ring-2 focus-within:ring-ring hover:bg-muted"><Upload className="size-4" />{busy === 'f' ? 'Reading the file' : 'Choose a file'}
          <input type="file" accept=".csv,text/csv" className="sr-only" disabled={busy === 'f'} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = '' }} /></label>
        {told && <p role="status" className="text-sm">{told}</p>}
      </div>
    </div>
  )
}
