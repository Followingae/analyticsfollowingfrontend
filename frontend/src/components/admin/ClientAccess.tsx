'use client'

/**
 * Who has what, and the only place free credits and free modules are given.
 * A client opens under its own row. Every change asks for a reason and lands in the record.
 */
import * as React from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, Gift, Loader2, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Empty, StatusChip, type Tone } from '@/components/console/primitives'
import { clientAccessApi as api, type AccessClient, type AccessDetail, type AccessModule } from '@/services/clientAccessApi'
import { cn } from '@/lib/utils'

const n = (v: number) => v.toLocaleString('en')
const day = (iso: string | null) => iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : null
const plan = (c: { plan: string | null; managed: boolean }) => c.managed ? 'Managed' : c.plan || 'No plan'
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const COLS = 'sm:grid-cols-[minmax(0,1.7fr)_110px_96px_96px_96px_minmax(0,1fr)_20px]'

const STATE: Record<AccessModule['state'], { label: string; tone: Tone }> = {
  free: { label: 'Free', tone: 'good' }, on: { label: 'On, paid', tone: 'info' }, paused: { label: 'Paused', tone: 'warn' },
  off: { label: 'Off', tone: 'neutral' }, per_use: { label: 'Paid per use', tone: 'neutral' },
}

export function ClientAccess() {
  const q = useQuery({ queryKey: ['client-access'], queryFn: api.list, staleTime: 30_000 })
  const [find, setFind] = React.useState('')
  const [only, setOnly] = React.useState<'all' | 'self' | 'managed' | 'gifted'>('all')
  const [open, setOpen] = React.useState<string | null>(null)
  const rows = (q.data || []).filter((c) => `${c.name} ${c.email || ''}`.toLowerCase().includes(find.trim().toLowerCase())
    && (only === 'all' || (only === 'managed' ? c.managed : only === 'self' ? !c.managed : c.given > 0 || c.free_modules.length > 0)))

  if (q.isError) return (
    <div className="space-y-3 py-6">
      <p className="text-sm">The client list did not load.</p>
      <Button variant="outline" size="sm" onClick={() => void q.refetch()}>Try again</Button>
    </div>
  )
  return (
    <div className="space-y-ds-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Find a client" placeholder="Find a client" value={find} onChange={(e) => setFind(e.target.value)} className="pl-9" />
        </div>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Show">
          {([['all', 'All'], ['self', 'Self-serve'], ['managed', 'Managed'], ['gifted', 'Given something']] as const).map(([k, l]) => (
            <Button key={k} size="sm" variant={only === k ? 'default' : 'ghost'} aria-pressed={only === k} onClick={() => setOnly(k)}>{l}</Button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border bg-card">
        <div className={cn('hidden gap-4 border-b px-5 py-3 text-xs font-medium text-muted-foreground sm:grid', COLS)}>
          <span>Client</span><span>Plan</span><span className="text-right">Balance</span><span className="text-right">Bought</span>
          <span className="text-right">Given</span><span>Modules</span><span />
        </div>
        {q.isLoading ? <div className="space-y-3 p-5">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-9" />)}</div>
          : !rows.length ? <Empty>No client matches.</Empty>
          : rows.map((c) => <ClientRow key={c.team_id} c={c} open={open === c.team_id} onToggle={() => setOpen(open === c.team_id ? null : c.team_id)} />)}
      </div>
    </div>
  )
}

function ClientRow({ c, open, onToggle }: { c: AccessClient; open: boolean; onToggle: () => void }) {
  const mods = c.free_modules.length + c.modules_on.filter((m) => !c.free_modules.includes(m)).length
  return (
    <div className="border-b last:border-b-0">
      <button type="button" onClick={onToggle} aria-expanded={open}
        className={cn('grid w-full grid-cols-[minmax(0,1fr)_auto_20px] items-center gap-4 px-5 py-3.5 text-left text-sm transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring', COLS, open && 'bg-muted/50')}>
        <span className="min-w-0"><span className="block truncate font-medium">{c.name}</span><span className="block truncate text-xs text-muted-foreground">{c.email}</span></span>
        <span className="hidden sm:block">{plan(c)}</span>
        <span className="text-right font-medium tabular-nums">{n(c.balance)}</span>
        <span className="hidden text-right tabular-nums text-muted-foreground sm:block">{n(c.bought)}</span>
        <span className="hidden text-right tabular-nums text-muted-foreground sm:block">{n(c.given)}</span>
        <span className="hidden truncate text-muted-foreground sm:block">{mods ? `${mods} on${c.free_modules.length ? `, ${c.free_modules.length} free` : ''}` : 'None'}</span>
        <ChevronDown className={cn('size-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
      {open && <ClientPanel team={c.team_id} />}
    </div>
  )
}

const ENDS = [['30', '30 days'], ['90', '3 months'], ['', 'No end date']] as const

/** Reason, and when it ends. Shared by credits and modules so both ask the same thing. */
function Ask({ amount, label, ends, busy, onCancel, onGo }: {
  amount?: boolean; label: string; ends?: boolean; busy: boolean; onCancel?: () => void
  onGo: (v: { amount: number; reason: string; ends_on: string | null }) => void
}) {
  const [a, setA] = React.useState('')
  const [why, setWhy] = React.useState('')
  const [end, setEnd] = React.useState('')
  const ok = why.trim().length > 2 && (!amount || Number(a) > 0)
  const min = new Date(); min.setDate(min.getDate() + 1)
  return (
    <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); if (ok) onGo({ amount: Number(a), reason: why.trim(), ends_on: end || null }) }}>
      <div className="flex flex-wrap gap-2">
        {amount && <Input aria-label="Credits" inputMode="numeric" placeholder="Credits" value={a} onChange={(e) => setA(e.target.value.replace(/\D/g, '').slice(0, 6))} className="w-28 tabular-nums" />}
        <Input aria-label="Reason" autoFocus={!amount} placeholder="Reason" value={why} maxLength={300} onChange={(e) => setWhy(e.target.value)} className="min-w-[180px] flex-1" />
      </div>
      {ends && (
        <div className="flex flex-wrap items-center gap-1.5 text-sm">
          <span className="mr-1 text-muted-foreground">Ends</span>
          {ENDS.map(([d, l]) => {
            const t = new Date(); t.setDate(t.getDate() + Number(d)); const v = d ? iso(t) : ''
            return <Button key={l} type="button" size="sm" variant={end === v ? 'secondary' : 'ghost'} aria-pressed={end === v} onClick={() => setEnd(v)}>{l}</Button>
          })}
          <Input type="date" aria-label="End date" min={iso(min)} value={end} onChange={(e) => setEnd(e.target.value)} className="h-8 w-[150px]" />
        </div>
      )}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={!ok || busy}>{busy && <Loader2 className="mr-1.5 size-3.5 animate-spin" />}{label}</Button>
        {onCancel && <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  )
}

function ClientPanel({ team }: { team: string }) {
  const qc = useQueryClient()
  const q = useQuery({ queryKey: ['client-access', team], queryFn: () => api.detail(team) })
  const [act, setAct] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [err, setErr] = React.useState<string | null>(null)
  const [given, setGiven] = React.useState(0)
  const d = q.data
  const run = async (f: () => Promise<AccessDetail>) => {
    setBusy(true); setErr(null)
    try {
      qc.setQueryData(['client-access', team], await f())
      setAct(null); setGiven((x) => x + 1)
      void qc.invalidateQueries({ queryKey: ['client-access'], exact: true })
    } catch (e) { setErr(e instanceof Error ? e.message : 'That did not save') } finally { setBusy(false) }
  }
  if (q.isError) return <div className="px-5 pb-5 text-sm">This client did not load. <button type="button" className="underline" onClick={() => void q.refetch()}>Try again</button></div>
  if (!d) return <div className="px-5 pb-5"><Skeleton className="h-40" /></div>
  const gifts = d.gifts.filter((g) => g.open)
  return (
    <div className="grid gap-8 bg-muted/50 px-5 pb-7 pt-3 lg:grid-cols-2">
      {err && <p role="alert" className="text-sm text-destructive lg:col-span-2">{err}</p>}
      <section className="space-y-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold"><Gift className="size-4" />Give free credits</h3>
        <Ask key={given} amount ends label="Give credits" busy={busy && !act} onGo={(v) => void run(() => api.give(team, v.amount, v.reason, v.ends_on))} />
        {gifts.length > 0 && (
          <ul className="divide-y border-t">
            {gifts.map((g) => (
              <li key={g.id} className="space-y-3 py-3 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <span><b className="font-medium tabular-nums">{n(g.amount)} credits</b>, {n(g.unspent)} left
                    <span className="block text-xs text-muted-foreground">{g.reason}. {g.ends_on ? `Ends ${day(g.ends_on)}` : 'No end date'}</span></span>
                  {g.unspent > 0 && act !== g.id && <Button size="sm" variant="outline" onClick={() => setAct(g.id)}>Take back</Button>}
                </div>
                {act === g.id && <Ask label={`Take back ${n(g.unspent)}`} busy={busy} onCancel={() => setAct(null)} onGo={(v) => void run(() => api.takeBack(team, g.id, v.reason))} />}
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-muted-foreground">Credits they bought are never taken back.</p>
      </section>

      <section>
        <h3 className="text-sm font-semibold">Modules</h3>
        <ul className="mt-2 divide-y">
          {d.modules.map((m) => {
            const st = STATE[m.state]
            return (
              <li key={m.key} className="space-y-3 py-2.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="min-w-0"><span className="block truncate">{m.label}</span>
                    {m.state === 'free' && <span className="block text-xs text-muted-foreground">{m.ends_on ? `Until ${day(m.ends_on)}` : 'No end date'}</span>}</span>
                  <span className="flex items-center gap-2"><StatusChip tone={st.tone}>{st.label}</StatusChip>
                    {act !== m.key && (m.state === 'free'
                      ? <Button size="sm" variant="outline" onClick={() => setAct(m.key)}>Stop free</Button>
                      : <Button size="sm" variant="outline" onClick={() => setAct(m.key)}>Open free</Button>)}</span>
                </div>
                {act === m.key && <Ask ends={m.state !== 'free'} label={m.state === 'free' ? 'Stop free access' : 'Open free'} busy={busy} onCancel={() => setAct(null)}
                  onGo={(v) => void run(() => m.state === 'free' ? api.stopModule(team, m.key, v.reason) : api.openModule(team, m.key, v.reason, v.ends_on))} />}
              </li>
            )
          })}
        </ul>
      </section>

      <Record title="Your changes" empty="Nothing given yet." rows={d.log.map((l) => ({ id: l.id, what: l.what, sub: [l.reason, l.who].filter(Boolean).join(', '), at: l.at }))} />
      <Record title="Credits in and out" empty="No credits have moved." rows={d.movements.map((m) => ({ id: m.id, what: m.what, at: m.at, right: `${m.change > 0 ? '+' : ''}${n(m.change)}` }))} />
    </div>
  )
}

function Record({ title, rows, empty }: { title: string; empty: string; rows: { id: string; what: string; sub?: string; at: string; right?: string }[] }) {
  const [all, setAll] = React.useState(false)
  return (
    <section>
      <h3 className="text-sm font-semibold">{title}</h3>
      {!rows.length ? <p className="mt-2 text-sm text-muted-foreground">{empty}</p> : (
        <ul className="mt-2 divide-y">
          {(all ? rows : rows.slice(0, 4)).map((r) => (
            <li key={r.id} className="flex items-start justify-between gap-4 py-2 text-sm">
              <span className="min-w-0">{r.what}<span className="block text-xs text-muted-foreground">{day(r.at)}{r.sub ? `. ${r.sub}` : ''}</span></span>
              {r.right && <span className="shrink-0 tabular-nums">{r.right}</span>}
            </li>
          ))}
        </ul>
      )}
      {rows.length > 4 && <Button variant="ghost" size="sm" className="mt-1 -ml-3" onClick={() => setAll(!all)}>{all ? 'Show less' : `Show all ${rows.length}`}</Button>}
    </section>
  )
}
