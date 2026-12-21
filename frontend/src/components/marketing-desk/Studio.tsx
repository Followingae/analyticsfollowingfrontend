'use client'

/**
 * New email: say what it should do or start from a design, then change anything.
 * The email on the right is the real one, drawn by the same code that sends it. Its words are
 * edited by clicking them.
 */

import * as React from 'react'
import { toast } from 'sonner'
import { ArrowDown, ArrowUp, Monitor, Plus, Smartphone, Sparkles, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { Checkbox } from '@/components/ui/checkbox'
import { ReadState } from '@/components/console/surfaces'
import { marketingApi as api, type Content, type Creator, type Drawn, type Pick1, type Studio as Kit } from '@/services/marketingApi'
import { cn } from '@/lib/utils'
import { useConfirm } from '@/components/console/confirm'
import { Articles } from './Articles'
import { canGet, OneOff } from './OneOff'
import { INDUSTRY, Versions } from './Versions'
import { Act, changeIn, Checks, EmailFrame, forIndustry, Field, fromBox, many, n, SELECT, sky, toBox, useAct, useFit, useLoad, type Go } from './kit'

const TONES = [['shorter', 'Shorter'], ['warmer', 'Warmer'], ['bolder', 'Bolder'], ['formal', 'More formal'], ['simpler', 'Simpler words'], ['clearer', 'Check it is clear'], ['arabic', 'Arabic']] as const
const ALSO = [['linkedin', 'LinkedIn post'], ['caption', 'Instagram caption'], ['whatsapp', 'WhatsApp message'], ['blog', 'Blog article plan'], ['followups', '3 follow-up emails']] as const
const BRANDS = ['Sample Café', 'Sample Skincare', '']

export function Studio({ go, emailId, offerCode }: { go: Go; emailId?: string; offerCode?: string }) {
  const { data: kit, failed, reload } = useLoad(api.studio)
  const [c, setC] = React.useState<Content | null>(null)
  const [meta, setMeta] = React.useState<{ id?: string; kind?: string; audience: string; send_at: string; ab: boolean }>({ audience: 'yes', send_at: '', ab: false })
  const [people, setPeople] = React.useState<Pick1[]>([])
  const once = meta.audience === 'people'
  const { busy, act } = useAct()
  const top = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!emailId) return
    void act('open', () => api.email(emailId)).then((e) => { if (e) { setC(e.content); setMeta({ id: e.id, kind: e.kind, audience: e.audience, send_at: e.audience === 'people' && e.send_at && new Date(e.send_at) < new Date() ? '' : toBox(e.send_at), ab: !!e.ab?.on }); if (e.audience === 'people') void act('who', () => api.oneOffPeople(emailId)).then((p) => p && setPeople(p)) } })
  }, [emailId, act])
  React.useEffect(() => {
    if (!offerCode || !kit || emailId) return
    const t = kit.templates.find((x) => x.key === 'offer')
    if (t) setC({ ...t.content, offer_code: offerCode })
  }, [offerCode, kit, emailId])

  const start = (x: Content) => { setC(x); requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })) }
  return (
    <ReadState failed={failed} loading={(!kit && !failed) || busy === 'open'} empty={false} what="the email studio" onRetry={reload} skeleton={<Skeleton className="h-96 w-full rounded-ds-xl" />}>
      {kit && <div className="space-y-ds-5">
        {(!meta.id || once) && <div role="radiogroup" aria-label="Who is this email for" className="grid gap-3 sm:grid-cols-2">
          {([['yes', 'Marketing email', 'Goes to the people you marked Yes, by group and industry.'], ['people', 'One-off email', 'Goes only to people you pick: a client, a contact, or addresses you type.']] as const).map(([k, l, s]) => { const on = k === 'people' ? once : !once
            return <button key={k} type="button" role="radio" aria-checked={on} onClick={() => { if (!on) setMeta({ ...meta, audience: k, ab: false }) }} className={cn('rounded-ds-2xl border bg-card p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', on ? 'border-foreground ring-1 ring-foreground' : 'hover:bg-muted/40')}><b className="block text-[15px] font-semibold">{l}</b><span className="mt-0.5 block text-sm text-muted-foreground">{s}</span></button> })}
        </div>}
        {once && <OneOff people={people} setPeople={setPeople} />}
        {!meta.id && <>
          <Ask ai={kit.ai} use={start} />
          <section className="grid gap-3"><h2 className="text-base font-semibold">Or start from a design</h2>
            <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-3">
              {kit.templates.map((t) => (
                <button key={t.key} type="button" aria-pressed={c?.template === t.key} onClick={() => start(t.content)} className="group w-44 shrink-0 text-left focus-visible:outline-none">
                  <span className={cn('relative block aspect-[4/3] overflow-hidden rounded-2xl bg-muted ring-offset-2 ring-offset-background group-focus-visible:ring-2 group-focus-visible:ring-ring', c?.template === t.key && 'ring-2 ring-foreground')}>
                    {t.img ? <img src={sky(t.img)} alt="" loading="lazy" className="size-full object-cover" /> : <span className="grid size-full place-items-center bg-[#F6F5F1] p-3 text-center text-sm font-semibold text-[#1D3E1F]">{t.content.headline}</span>}
                  </span>
                  <b className="mt-2 block text-sm font-semibold">{t.name}</b><span className="block text-xs leading-snug text-muted-foreground">{t.line}</span>
                </button>
              ))}
            </div>
          </section>
        </>}
        <div ref={top} className="scroll-mt-24">{c && <Editor key={meta.id || 'new'} kit={kit} c={c} setC={setC} meta={meta} setMeta={setMeta} people={people} go={go} />}</div>
      </div>}
    </ReadState>
  )
}

function Ask({ ai, use }: { ai: boolean; use: (c: Content) => void }) {
  const [v, setV] = React.useState('')
  const [list, setList] = React.useState<string[]>([])
  const [on, setOn] = React.useState<'write' | 'ideas' | null>(null)
  const stop = React.useRef<AbortController | null>(null)
  const write = async () => {
    stop.current = new AbortController(); setOn('write')
    try { const r = await api.write(v, stop.current.signal); use(r.content); r.flags.forEach((f) => toast.message(f)) }
    catch (e) { if (!stop.current.signal.aborted) toast.error(e instanceof Error ? e.message : 'The AI could not finish that. Try again.') }
    finally { setOn(null) }
  }
  const ideas = async () => { setOn('ideas'); try { setList(await api.ideas()) } catch (e) { toast.error(e instanceof Error ? e.message : 'No ideas came back. Try again.') } finally { setOn(null) } }
  return (
    <section className="grid gap-4 rounded-ds-2xl border bg-card p-5 md:p-7">
      <label className="grid gap-3 text-lg font-semibold">What should this email do?
        <Textarea value={v} onChange={(e) => setV(e.target.value)} rows={3} maxLength={1500} placeholder="Tell food brands why breakfast videos work, and invite them to plan their month with us." className="text-base font-normal" /></label>
      <div className="flex flex-wrap gap-2">
        <Act busy={on === 'write'} disabled={!ai || !v.trim() || !!on} onClick={write}>{on !== 'write' && <Sparkles className="size-4" />}Write it for me</Act>
        <Act variant="outline" busy={on === 'ideas'} disabled={!ai || !!on} onClick={ideas}>Give me ideas</Act>
        {on === 'write' && <Button variant="ghost" onClick={() => stop.current?.abort()}>Stop</Button>}
      </div>
      {!ai && <p className="text-sm text-muted-foreground">The AI writer is not connected here. You can still start from a design.</p>}
      {list.length > 0 && <div className="grid gap-2 sm:grid-cols-2">{list.map((x) => <button key={x} type="button" onClick={() => { setV(x); setList([]) }} className="rounded-xl border p-4 text-left text-sm leading-relaxed hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{x}</button>)}</div>}
    </section>
  )
}

type Meta = { id?: string; kind?: string; audience: string; send_at: string; ab: boolean }
function Editor({ kit, c, setC, meta, setMeta, people, go }: { kit: Kit; people: Pick1[]; c: Content; setC: (c: Content) => void; meta: Meta; setMeta: (m: Meta) => void; go: Go }) {
  const [view, setView] = React.useState<'computer' | 'phone' | 'inbox'>('computer')
  const [brand, setBrand] = React.useState(BRANDS[0])
  const [d, setD] = React.useState<Drawn | null>(null)
  const [bad, setBad] = React.useState(false)
  const [own, setOwn] = React.useState('')
  const [seg, setSeg] = React.useState('')
  const [turn, setTurn] = React.useState(0)
  const [past, setPast] = React.useState<Content[]>([])
  const { busy, act } = useAct()
  const confirm = useConfirm()
  const once = meta.audience === 'people', get = canGet(people)
  const wide = view === 'phone' ? 390 : 600
  const { ref, scale } = useFit(wide)
  const shown = forIndustry(c, seg)
  const change = (x: Partial<Content>) => { setPast((p) => [...p.slice(-19), c]); setC(changeIn(c, seg, x)) }
  const [group, segs] = [meta.audience.split('@')[0], (meta.audience.split('@')[1] || '').split(',').filter(Boolean)]
  const aim = (g: string, s: string[]) => setMeta({ ...meta, audience: s.length && s.length < Object.keys(INDUSTRY).length ? `${g}@${s.join(',')}` : g })

  React.useEffect(() => {
    const stop = new AbortController()
    const t = setTimeout(() => { setBad(false); api.render(c, brand, true, seg, meta.id, stop.signal).then(setD).catch(() => { if (!stop.signal.aborted) setBad(true) }) }, 250)
    return () => { clearTimeout(t); stop.abort() }
  }, [c, brand, seg, meta.id, turn])

  const rewrite = async (how: string) => {
    const r = await act(how, () => api.rewrite(c, how))
    if (r) { setPast((p) => [...p.slice(-19), c]); setC(r.content); if (!r.content.by[seg]) setSeg(''); r.flags.forEach((f) => toast.message(f)); setOwn('') }
  }
  const save = () => {
    const body = { content: c, audience: meta.audience, send_at: fromBox(meta.send_at), ab: meta.ab, ...(once ? { people: get } : {}) }
    return meta.id ? api.save(meta.id, body) : api.create(body)
  }
  const keep = async (approve: boolean) => {
    if (once && !get.length) { toast.error('Pick at least one person at the top first'); return }
    if (once && approve && !(await confirm({ kind: 'routine', title: `Send to ${many(get.length, 'person', 'people')}${meta.send_at ? '' : ' now'}?`, body: get.slice(0, 6).map((x) => x.company || x.name || x.email).join(', ') + (get.length > 6 ? ` and ${n(get.length - 6)} more` : ''), confirmLabel: meta.send_at ? 'Approve it' : 'Send it' }))) return
    const r = await act(approve ? 'send' : 'save', async () => { const x = await save(); setMeta({ ...meta, id: x.id }); if (approve) await api.act(x.id, 'approve'); return x },
      approve ? (once && !meta.send_at ? 'On its way' : 'Approved') : 'Saved as a draft')
    if (r) go(meta.kind === 'funnel' ? 'funnels' : 'upcoming', { email: r.id })
  }
  const move = (i: number, by: number) => { const s = [...c.sec]; [s[i], s[i + by]] = [s[i + by], s[i]]; change({ sec: s }) }
  const free = Object.keys(kit.sections).filter((s) => !c.sec.includes(s))
  const chosen = kit.groups.find((g) => g.key === group)
  const reach = chosen ? (segs.length ? segs.reduce((a, s) => a + (chosen.by[s] || 0), 0) : chosen.n) : 0
  const makeVersions = async () => {
    const r = await act('versions', () => api.versions(c, kit.industries.map((x) => x.key)), 'Every industry has its own version')
    if (r) { setPast((p) => [...p.slice(-19), c]); setC(r.content); r.flags.forEach((f) => toast.message(f)) }
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[330px_minmax(0,1fr)]">
      <div className="order-2 grid content-start gap-1 xl:order-1">
        <Part title="Subject line" open>
          <div role="radiogroup" aria-label="Subject line" className="grid gap-2">
            {shown.subjects.map((s, i) => <div key={i} className="flex items-center gap-2"><input type="radio" name="subject" aria-label={`Use subject ${i + 1}`} checked={c.subject_i === i} onChange={() => change({ subject_i: i })} className="size-4 accent-foreground" />
              <Input value={s} aria-label={`Subject ${i + 1}`} maxLength={120} onChange={(e) => setC(changeIn(c, seg, { subjects: shown.subjects.map((x, j) => j === i ? e.target.value : x) }))} /></div>)}
          </div>
          <Field label="Preview text"><Input value={shown.preview} maxLength={150} onChange={(e) => setC(changeIn(c, seg, { preview: e.target.value }))} /></Field>
        </Part>
        <Part title="Change the writing" open>
          <div className="flex flex-wrap gap-2">{TONES.map(([k, l]) => <Act key={k} size="sm" variant="outline" busy={busy === k} disabled={!kit.ai || !!busy} onClick={() => rewrite(c.lang === 'ar' && k === 'arabic' ? 'english' : k)}>{c.lang === 'ar' && k === 'arabic' ? 'English' : l}</Act>)}</div>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (own.trim()) void rewrite(own) }}><Input value={own} onChange={(e) => setOwn(e.target.value)} aria-label="Your own change" placeholder="Or say what to change" /><Act type="submit" variant="outline" busy={busy === own} disabled={!kit.ai || !own.trim() || !!busy}>Go</Act></form>
          {past.length > 0 && <div><Button size="sm" variant="ghost" onClick={() => { setC(past[past.length - 1]); setPast(past.slice(0, -1)) }}>Undo</Button></div>}
        </Part>
        <Part title="A version for each industry" open>
          {Object.keys(c.by || {}).length > 0
            ? <p className="text-sm text-muted-foreground">{Object.keys(c.by).length} industries get their own words and pictures. Choose one above the email to see or change it.</p>
            : <p className="text-sm text-muted-foreground">A salon reads about appointments, a hotel about guests. The offer and the button stay the same.</p>}
          <div className="flex flex-wrap gap-2"><Act size="sm" variant="outline" busy={busy === 'versions'} disabled={!kit.ai || !!busy || c.lang === 'ar'} onClick={makeVersions}>{busy === 'versions' ? 'Writing them' : Object.keys(c.by || {}).length ? 'Write them again' : 'Write a version for each'}</Act>
            {seg && c.by[seg] && <Button size="sm" variant="ghost" onClick={() => { const by = { ...c.by }; delete by[seg]; setPast((p) => [...p.slice(-19), c]); setC({ ...c, by }); setSeg('') }}>Remove this one</Button>}</div>
        </Part>
        <Part title="Stories and articles" open={c.sec.includes('reads')}><Articles kit={kit} c={c} drawn={d} emailId={meta.id} change={change} refresh={() => setTurn((x) => x + 1)} /></Part>
        <Part title="Main picture"><Pictures kit={kit} c={shown} change={change} /></Part>
        {c.sec.includes('cards') && <Part title="Pictures inside"><div className="grid gap-2">{shown.cards.map((x, i) => <label key={i} className="flex items-center gap-3 text-sm"><img src={sky(x[0])} alt="" className="h-10 w-14 shrink-0 rounded-md object-cover" /><select className={SELECT} aria-label={`Picture for ${x[1]}`} value={x[0]} onChange={(e) => change({ cards: shown.cards.map((q, j) => j === i ? [e.target.value, ...q.slice(1)] : q) })}>{kit.pictures.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}</select></label>)}</div></Part>}
        <Part title="Look"><div className="grid gap-3"><Field label="Top of the email"><select className={SELECT} value={c.layout} onChange={(e) => change({ layout: e.target.value })}>{Object.entries(kit.layouts).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field></div></Part>
        {c.sec.includes('creators') && <Part title="Creators" open><Creators use={(points) => change({ points })} /></Part>}
        {c.sec.includes('offer') && <Part title="Offer" open>
          {kit.offers.length ? <select className={SELECT} aria-label="Offer" value={c.offer_code} onChange={(e) => change({ offer_code: e.target.value })}><option value="">Pick an offer</option>{kit.offers.map((o) => <option key={o.id} value={o.code}>{o.name}, {o.code}</option>)}</select>
            : <Button size="sm" variant="outline" onClick={() => go('offers')}>Make an offer first</Button>}
        </Part>}
        {(c.sec.includes('points') || c.sec.includes('stat')) && <Part title="Icons"><div className="grid gap-2">{shown.points.map((p, i) => <label key={i} className="flex items-center gap-3 text-sm"><img src={`/email-icons/${p[0]}-green.png`} alt="" className="size-6" /><select className={SELECT} value={p[0]} onChange={(e) => change({ points: shown.points.map((q, j) => j === i ? [e.target.value, q[1], q[2], q[3]] : q) })}>{kit.icons.map((k) => <option key={k} value={k}>{k.replace(/-/g, ' ')}</option>)}</select></label>)}</div></Part>}
        <Part title="Sections">
          <ul className="grid gap-1.5">{c.sec.map((s, i) => <li key={s} className="flex items-center gap-1 rounded-xl bg-muted/60 py-1 pl-3 pr-1 text-sm"><span className="flex-1">{kit.sections[s]}</span>
            <IconBtn label={`Move ${kit.sections[s]} up`} disabled={!i} onClick={() => move(i, -1)}><ArrowUp /></IconBtn><IconBtn label={`Move ${kit.sections[s]} down`} disabled={i === c.sec.length - 1} onClick={() => move(i, 1)}><ArrowDown /></IconBtn>
            <IconBtn label={`Remove ${kit.sections[s]}`} onClick={() => change({ sec: c.sec.filter((x) => x !== s) })}><X /></IconBtn></li>)}</ul>
          <div className="flex flex-wrap gap-1.5">{free.map((s) => <Button key={s} size="sm" variant="ghost" className="h-8 px-2 text-[13px]" onClick={() => change({ sec: [...c.sec, s], ...(s === 'quote' && !c.quote ? { quote: 'Add the quote here' } : {}) })}><Plus className="size-3.5" />{kit.sections[s]}</Button>)}</div>
        </Part>
        <Part title="Button link"><select className={SELECT} aria-label="Button goes to" value={c.url} onChange={(e) => change({ url: e.target.value })}>{!kit.links.some((l) => l.url === c.url) && <option value={c.url}>{c.url}</option>}{kit.links.map((l) => <option key={l.label} value={l.url}>{l.label}</option>)}</select>
          <select className={cn(SELECT, 'mt-2')} aria-label="Second link under the button" value={c.alt?.[1] || ''} onChange={(e) => { const l = kit.links.find((x) => x.url === e.target.value); change({ alt: l ? [c.alt?.[0] || l.label, l.url] : [] }) }}><option value="">No second link</option>{!!c.alt?.[1] && !kit.links.some((l) => l.url === c.alt[1]) && <option value={c.alt[1]}>{c.alt[1]}</option>}{kit.links.map((l) => <option key={l.label} value={l.url}>{l.label}</option>)}</select>
          {!!c.alt?.length && <Input className="mt-2" aria-label="Words of the second link" maxLength={70} value={c.alt[0]} onChange={(e) => change({ alt: [e.target.value, c.alt[1]] })} />}</Part>
        <Part title="Use the same idea elsewhere"><Also c={c} ai={kit.ai} /></Part>
      </div>

      <div className="order-1 min-w-0 xl:order-2">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Preview" className="flex rounded-full bg-muted p-1">{([['computer', 'Computer', Monitor], ['phone', 'Phone', Smartphone], ['inbox', 'Inbox', null]] as const).map(([k, l, I]) => <button key={k} type="button" aria-pressed={view === k} onClick={() => setView(k)} className={cn('flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', view === k && 'bg-background shadow-sm')}>{I && <I className="size-4" />}{l}</button>)}</div>
          <label className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">See it as<select className={cn(SELECT, 'h-9 w-auto text-foreground')} value={brand} onChange={(e) => setBrand(e.target.value)}>{BRANDS.map((b) => <option key={b} value={b}>{b || 'No brand name'}</option>)}</select></label>
        </div>
        {Object.keys(c.by || {}).length > 0 && <div className="mb-3"><Versions has={Object.keys(c.by)} on={seg} pick={setSeg} /></div>}
        <div ref={ref} className="min-h-96 overflow-hidden rounded-ds-2xl border bg-[#ECEDE7]">
          {bad && <p className="p-6 text-sm text-[#12171C]">The preview did not load. Your email is safe. Change anything to try again.</p>}
          {!d && !bad && <Skeleton className="h-[600px] w-full" />}
          {d && view !== 'inbox' && <EmailFrame html={d.html} width={wide} scale={scale} content={shown} onWords={change} brand={brand} title="Your email. Click any words to change them" />}
          {d && view === 'inbox' && <div className="p-5 text-[#12171C]"><div className="rounded-2xl bg-white p-5"><div className="flex items-center gap-4"><span className="grid size-11 place-items-center rounded-full bg-[#1D3E1F] font-semibold text-white">F</span><div className="min-w-0"><div className="flex items-baseline gap-3"><b>Following</b><span className="text-xs text-[#5C636B]">10:00</span></div><b className="block truncate text-[15px]">{d.subject}</b><span className="block truncate text-sm text-[#5C636B]">{d.preview}</span></div></div></div></div>}
        </div>
        {view !== 'inbox' && <p className="mt-2 text-sm text-muted-foreground">Click any words in the email to change them.</p>}

        <section className="mt-ds-4 grid gap-6 rounded-ds-2xl border bg-card p-5 md:p-7">
          <h2 className="text-lg font-semibold">Check and send</h2>
          {d && <Checks rows={d.checks} />}
          {meta.kind === 'funnel' || meta.kind === 'client' ? null : once ? <div className="grid gap-4 sm:grid-cols-2">
            <div className="text-sm"><b className="block font-medium">Goes to</b><span className="mt-1.5 block text-muted-foreground">{get.length ? `${many(get.length, 'person', 'people')}: ${get.slice(0, 3).map((x) => x.company || x.name || x.email).join(', ')}${get.length > 3 ? ` and ${n(get.length - 3)} more` : ''}` : 'Nobody yet. Pick people at the top'}</span></div>
            <Field label="When" hint="Leave empty to send now. Dubai time"><Input type="datetime-local" value={meta.send_at} onChange={(e) => setMeta({ ...meta, send_at: e.target.value })} /></Field>
          </div> : <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Send to" hint={chosen ? `${n(reach)} marked Yes` : undefined}><select className={SELECT} value={group} onChange={(e) => aim(e.target.value, segs)}>{!chosen && <option value={group}>Opened the last one, did not click</option>}{kit.groups.map((g) => <option key={g.key} value={g.key}>{g.label} ({n(g.n)})</option>)}</select></Field>
            <Field label="When" hint="Dubai time"><Input type="datetime-local" value={meta.send_at} onChange={(e) => setMeta({ ...meta, send_at: e.target.value })} /></Field>
            {chosen && <fieldset className="grid gap-2 sm:col-span-2"><legend className="mb-2 text-sm font-medium">Industries</legend>
              <div className="flex flex-wrap gap-1.5">{['', ...Object.keys(INDUSTRY)].map((k) => { const on = k ? segs.includes(k) : !segs.length; return <button key={k || 'all'} type="button" aria-pressed={on} onClick={() => aim(group, k ? (on ? segs.filter((s) => s !== k) : [...segs, k]) : [])}
                className={cn('h-9 rounded-full border px-3.5 text-[13px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', on ? 'border-foreground bg-foreground text-background' : 'hover:bg-muted')}>{k ? `${INDUSTRY[k]} ${n(chosen.by[k] || 0)}` : 'All industries'}</button> })}</div></fieldset>}
            <label className="flex items-start gap-3 text-sm sm:col-span-2"><Checkbox checked={meta.ab} disabled={c.subjects.length < 2} onCheckedChange={(v: boolean | "indeterminate") => setMeta({ ...meta, ab: v === true })} className="mt-0.5" /><span><b className="font-medium">Test two subject lines</b><span className="block text-muted-foreground">20 people get each one. Everyone else gets the better one, four hours later.</span></span></label>
          </div>}
          <div className="flex flex-wrap gap-2">
            <Act busy={busy === 'send'} disabled={!!busy || (once && !get.length)} onClick={() => keep(true)}>{once && !meta.send_at ? (get.length ? `Send to ${many(get.length, 'person', 'people')}` : 'Send') : meta.kind === 'funnel' ? 'Approve' : 'Approve and send'}</Act>
            <Act variant="outline" busy={busy === 'save'} disabled={!!busy} onClick={() => keep(false)}>Save for later</Act>
            <Act variant="outline" busy={busy === 'test'} disabled={!!busy} onClick={async () => { const r = await act('test', () => api.test(c, brand, seg)); if (r) toast.success(`Test sent to ${r.to}`) }}>Send me a test</Act>
          </div>
          <p className="text-sm text-muted-foreground">{meta.kind === 'funnel' ? 'It goes only when its funnel is on.' : once ? 'It comes from partners@following.ae, where their answers arrive. You get a copy.' : 'You can take it back until it starts. With no time chosen, it waits until 10:00 tomorrow.'}</p>
        </section>
      </div>
    </div>
  )
}

function Part({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return <details open={open} className="border-t py-1 first:border-0"><summary className="flex min-h-11 cursor-pointer items-center text-[15px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{title}</summary><div className="grid gap-3 pb-4 pt-1">{children}</div></details>
}
function IconBtn({ label, children, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button type="button" aria-label={label} {...p} className="grid size-9 place-items-center rounded-lg hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-30 [&_svg]:size-4">{children}</button>
}

function Pictures({ kit, c, change }: { kit: Kit; c: Content; change: (x: Partial<Content>) => void }) {
  const [more, setMore] = React.useState<Kit['pictures']>([])
  const { busy, act } = useAct()
  const all = [...more, ...kit.pictures]
  return <>
    <div className="grid max-h-72 grid-cols-3 gap-2 overflow-y-auto p-1">
      {all.map((p) => <button key={p.key} type="button" aria-label={p.label} aria-pressed={c.img === p.key} onClick={() => change({ img: p.key })} className={cn('aspect-[3/2] overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', c.img === p.key && 'ring-2 ring-foreground ring-offset-2 ring-offset-background')}><img src={p.url} alt="" loading="lazy" className="size-full object-cover" /></button>)}
    </div>
    <div className="flex flex-wrap gap-2">
      <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm font-medium focus-within:ring-2 focus-within:ring-ring hover:bg-muted"><Upload className="size-4" />{busy ? 'Adding it' : 'Add my own'}
        <input type="file" accept="image/*" className="sr-only" disabled={!!busy} onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; const r = await act('p', () => api.addPicture(f)); if (r) { setMore([r, ...more]); change({ img: r.key }) } }} /></label>
      <Button size="sm" variant="ghost" onClick={() => change({ img: '' })}>No picture</Button>
    </div>
  </>
}

function Creators({ use }: { use: (p: Content['points']) => void }) {
  const [q, setQ] = React.useState('')
  const [found, setFound] = React.useState<Creator[]>([])
  const [sel, setSel] = React.useState<Creator[]>([])
  const { busy, act } = useAct()
  React.useEffect(() => { let live = true; const t = setTimeout(() => { void act('s', () => api.creators(q)).then((r) => { if (live && r) setFound(r) }) }, 300); return () => { live = false; clearTimeout(t) } }, [q, act])
  const toggle = (x: Creator) => setSel(sel.some((s) => s.username === x.username) ? sel.filter((s) => s.username !== x.username) : sel.length < 3 ? [...sel, x] : sel)
  return <>
    <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Food, beauty, or a name" aria-label="Find creators" />
    <ul className="grid max-h-72 gap-1 overflow-y-auto">{found.map((x) => { const on = sel.some((s) => s.username === x.username); return <li key={x.username}><button type="button" aria-pressed={on} onClick={() => toggle(x)} className={cn('flex w-full items-center gap-3 rounded-xl p-2 text-left text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring', on && 'bg-muted')}><img src={x.avatar} alt="" className="size-9 rounded-full object-cover" /><span className="min-w-0 flex-1"><b className="block truncate font-medium">{x.name}</b><span className="block truncate text-xs text-muted-foreground">{x.why}</span></span>{on && <b className="pr-1">{sel.findIndex((s) => s.username === x.username) + 1}</b>}</button></li> })}</ul>
    <div><Act size="sm" busy={busy === 'f'} disabled={sel.length !== 3} onClick={async () => { const r = await act('f', () => api.faces(sel)); if (r?.length === 3) use(r); else if (r) toast.error('One of their pictures cannot be used in email. Choose another.') }}>{sel.length === 3 ? 'Use these three' : `Choose ${3 - sel.length} more`}</Act></div>
  </>
}

function Also({ c, ai }: { c: Content; ai: boolean }) {
  const [out, setOut] = React.useState('')
  const { busy, act } = useAct()
  return <>
    <div className="flex flex-wrap gap-2">{ALSO.map(([k, l]) => <Act key={k} size="sm" variant="outline" busy={busy === k} disabled={!ai || !!busy} onClick={async () => { const r = await act(k, () => api.also(c, k)); if (r) setOut(r.text) }}>{l}</Act>)}</div>
    {out && <><Textarea value={out} onChange={(e) => setOut(e.target.value)} rows={9} aria-label="The result" /><div><Button size="sm" onClick={async () => { await navigator.clipboard.writeText(out); toast.success('Copied') }}>Copy</Button></div></>}
  </>
}
