'use client'

/** Who gets a one-off email: search, a list, or typed addresses. Each person shows whether they already get marketing. */

import * as React from 'react'
import { toast } from 'sonner'
import { Plus, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useConfirm } from '@/components/console/confirm'
import { marketingApi as api, type OneOff as Data, type Pick1 } from '@/services/marketingApi'
import { Act, Chip, day, many, n, useAct, useLoad } from './kit'

export const canGet = (p: Pick1[]) => p.filter((x) => !x.stop)

function Badges({ p }: { p: Pick1 }) {
  return <span className="flex flex-wrap items-center gap-1.5">
    {p.stop ? <Chip tone="warn">{p.stop}, will not get it</Chip> : <Chip tone={p.marketing ? 'good' : 'plain'}>{p.badge}</Chip>}
    {p.client && <Chip>Managed client</Chip>}
  </span>
}
const nameOf = (p: Pick1) => p.company || p.name || p.email
const under = (p: Pick1) => [p.company ? p.name : null, nameOf(p) === p.email ? null : p.email, p.last_sent ? `last email ${day(p.last_sent)}` : null].filter(Boolean).join(', ')

export function OneOff({ people, setPeople }: { people: Pick1[]; setPeople: (p: Pick1[]) => void }) {
  const { data: d, setData } = useLoad(api.oneOff)
  const [v, setV] = React.useState('')
  const [found, setFound] = React.useState<Pick1[]>([])
  const [none, setNone] = React.useState(false)
  const [listName, setListName] = React.useState<string | null>(null)
  const { busy, act } = useAct()
  const confirm = useConfirm()
  const typed = v.includes('@') && (/@[\w-]+\.\w{2,}/.test(v))
  const has = (email: string) => people.some((x) => x.email.toLowerCase() === email.toLowerCase())
  const add = (more: Pick1[]) => {
    const seen = new Set(people.map((x) => x.email.toLowerCase()))
    const fresh = more.filter((x) => !seen.has(x.email.toLowerCase()) && seen.add(x.email.toLowerCase()))
    const all = [...people, ...fresh]
    if (all.length > 200) toast.message('The first 200 people were kept')
    setPeople(all.slice(0, 200))
  }
  React.useEffect(() => {
    setNone(false)
    if (!v.trim() || typed || v.includes('\n')) { setFound([]); return }
    let live = true
    const t = setTimeout(() => { api.oneOffFind(v).then((r) => { if (live) { setFound(r); setNone(!r.length) } }).catch(() => { if (live) toast.error('The search did not work. Try again.') }) }, 250)
    return () => { live = false; clearTimeout(t) }
  }, [v, typed])

  const enter = async () => {
    if (!typed) { if (found.length === 1 && !found[0].stop) { add(found); setV('') } return }
    const r = await act('add', () => api.oneOffCheck(v))
    if (!r) return
    if (!r.people.length) { toast.error(r.ours ? 'That is one of our own addresses' : 'No email address in that'); return }
    add(r.people); setV('')
    if (r.ours) toast.message(`${many(r.ours, 'address of ours was', 'addresses of ours were')} left out`)
  }
  const group = async (key: string) => { const r = await act(key, () => api.oneOffFind('', key)); if (r) add(r) }
  const list = async (x: Data['lists'][number]) => { const r = await act(x.name, () => api.oneOffCheck(x.emails.join('\n'))); if (r) add(r.people) }
  const saveList = async () => {
    if (!listName?.trim()) return
    const r = await act('list', () => api.oneOffList(listName.trim(), people.map((x) => x.email)), 'List saved')
    if (r) { setData((x: Data | null) => x && ({ ...x, lists: r })); setListName(null) }
  }
  const dropList = async (name: string) => {
    if (!(await confirm({ kind: 'routine', title: `Remove the list "${name}"?`, body: 'The people stay. Only the saved list goes.', confirmLabel: 'Remove it' }))) return
    const r = await act('list', () => api.oneOffList(name, []))
    if (r) setData((x: Data | null) => x && ({ ...x, lists: r }))
  }
  const go = canGet(people), already = go.filter((x) => x.marketing).length
  const pill = 'inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60'
  return (
    <section className="grid gap-5 rounded-ds-2xl border bg-card p-5 md:p-7">
      <div><h2 className="text-lg font-semibold">Who gets it?</h2><p className="mt-1 text-sm text-muted-foreground">Each person gets their own email and nobody sees the others. Nobody is added to your marketing list.</p></div>
      <div className="flex items-start gap-2">
        <div className="relative min-w-0 flex-1"><Search className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-muted-foreground" />
          <textarea value={v} rows={v.includes('\n') ? 4 : 1} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void enter() } }}
            aria-label="Search people, or type or paste email addresses" placeholder="Search a brand or name, or paste email addresses"
            className="block min-h-11 w-full resize-none rounded-xl border border-input bg-background py-2.5 pl-10 pr-3 text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" /></div>
        <Act className="h-11" busy={busy === 'add'} disabled={!typed} onClick={enter}><Plus className="size-4" />Add</Act>
      </div>
      {none && <p className="-mt-2 text-sm text-muted-foreground">Nobody by that name. Type their email address instead.</p>}
      {found.length > 0 && <ul className="-mt-2 overflow-hidden rounded-xl border">
        {found.map((p) => <li key={p.email} className="border-b last:border-0"><button type="button" disabled={!!p.stop || has(p.email)} onClick={() => add([p])}
          className="flex w-full flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-2.5 text-left hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:opacity-60">
          <span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-semibold">{nameOf(p)}</b><span className="block truncate text-sm text-muted-foreground">{under(p)}</span></span><Badges p={p} />
          <span className="w-14 text-right text-sm font-medium">{has(p.email) ? 'Added' : p.stop ? '' : 'Add'}</span></button></li>)}
      </ul>}
      {d && <div className="flex flex-wrap items-center gap-2"><span className="mr-1 text-sm text-muted-foreground">Add a whole list</span>
        {d.groups.filter((g) => g.n > 0).map((g) => <button key={g.key} type="button" disabled={!!busy} onClick={() => group(g.key)} className={pill}>{g.label} <span className="text-muted-foreground">{n(g.n)}</span></button>)}
        {d.lists.map((x) => <span key={x.name} className="inline-flex h-9 items-center rounded-full border text-[13px] font-medium"><button type="button" disabled={!!busy} onClick={() => list(x)} className="flex h-full items-center gap-2 rounded-l-full pl-3.5 pr-2 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{x.name} <span className="text-muted-foreground">{n(x.emails.length)}</span></button>
          <button type="button" aria-label={`Remove the list ${x.name}`} onClick={() => dropList(x.name)} className="grid h-full w-8 place-items-center rounded-r-full hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X className="size-3.5" /></button></span>)}
      </div>}
      {people.length > 0 && <div className="grid gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2"><b className="text-[15px]">{many(go.length, 'person gets it', 'people get it')}</b>
          <span className="text-sm text-muted-foreground">{already ? `${n(already)} already on your marketing list` : 'None of them are on your marketing list'}</span>
          <span className="ml-auto flex gap-1">{listName === null ? <Button size="sm" variant="ghost" onClick={() => setListName('')}>Save as a list</Button>
            : <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void saveList() }}><Input autoFocus value={listName} maxLength={60} onChange={(e) => setListName(e.target.value)} aria-label="Name of the list" placeholder="Name of the list" className="h-9 w-44" /><Act size="sm" type="submit" className="h-9" busy={busy === 'list'} disabled={!listName.trim()}>Save</Act></form>}
            <Button size="sm" variant="ghost" onClick={() => setPeople([])}>Clear</Button></span></div>
        <ul className="max-h-[420px] overflow-y-auto rounded-xl border">
          {people.map((p) => <li key={p.email} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b px-4 py-2.5 last:border-0"><span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-semibold">{nameOf(p)}</b><span className="block truncate text-sm text-muted-foreground">{under(p)}</span></span><Badges p={p} />
            <button type="button" aria-label={`Remove ${nameOf(p)}`} onClick={() => setPeople(people.filter((x) => x.email !== p.email))} className="grid size-9 place-items-center rounded-lg hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X className="size-4" /></button></li>)}
        </ul>
      </div>}
      {!people.length && !!d?.sent.length && <div className="grid gap-2"><h3 className="text-sm font-semibold">Sent before</h3>
        <ul className="grid gap-1.5">{d.sent.slice(0, 5).map((x) => <li key={x.id} className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm"><span className="min-w-0 truncate font-medium">{x.title.replace('{brand}', 'your brand')}</span>
          <span className="text-muted-foreground">{x.at ? `${day(x.at)}. ` : ''}{x.status === 'approved' ? 'Waiting for its time' : x.status === 'sending' ? `Sending, ${n(x.sent)} of ${n(x.people)}` : `${n(x.sent)} of ${n(x.people)} sent, ${n(x.opened)} opened, ${n(x.clicked)} clicked`}{x.trouble?.length ? `. ${x.trouble[0]}` : ''}</span></li>)}</ul></div>}
    </section>
  )
}
