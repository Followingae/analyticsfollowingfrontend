'use client'

/**
 * Email for a brand: paste what they wrote, get our email with a picture of their own product, change any
 * word, and send it from here. Sending also starts three follow-ups, a Sales card and the mailing list.
 */

import * as React from 'react'
import { ChevronDown, ImagePlus, Loader2, Mail, Plus, Send } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Panel, Row } from '@/components/console/primitives'
import { useConfirm } from '@/components/console/confirm'
import { cn } from '@/lib/utils'
import { ApiError, marketingApi as api, type BrandEmail as Made, type BrandSent, type Content, type Plan } from '@/services/marketingApi'
import { Act, Chip, day, EmailFrame, Field, SELECT, useAct, useFit, useLoad } from './kit'
import { Limits, type Period } from './Offers'

const host = (u: string) => u.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]
const WHEN = ['3 days later', '8 days later', '15 days later']
const TICK = 'mt-0.5 size-4 shrink-0 accent-foreground'

export function BrandEmail() {
  const offers = useLoad(api.offers)
  const sent = useLoad(api.brandSent)
  const confirm = useConfirm()
  const { busy: rowBusy, act } = useAct()
  const [v, setV] = React.useState({ url: '', info: '', brand: '', offer_code: '', to_email: '', promised: true })
  const [making, setMaking] = React.useState(false)
  const [code, setCode] = React.useState({ code: '', value: '10', cap: '1', ends_on: '', private_to: '', plans: [] as Plan[], period: '' as Period, starts_on: '' })
  const [m, setM] = React.useState<Made | null>(null)
  const [to, setTo] = React.useState({ email: '', name: '' })
  const [pics, setPics] = React.useState<string[]>([])
  const [made, setMade] = React.useState<string[]>([])
  const [cc, setCc] = React.useState('zain@following.ae')
  const [follow, setFollow] = React.useState(true)
  const [news, setNews] = React.useState(true)
  const [busy, setBusy] = React.useState<'' | 'write' | 'code' | 'send' | 'test'>('')
  const [err, setErr] = React.useState('')
  const [painting, setPainting] = React.useState('')
  const [picErr, setPicErr] = React.useState('')
  const stop = React.useRef<AbortController | null>(null)
  const chosen = React.useRef(false)
  const set = (x: Partial<typeof v>) => setV({ ...v, ...x })
  const live = (offers.data || []).filter((o) => o.live || (o.soon && !o.closed_at))
  const change = (c: Content) => setM((was) => was && { ...was, content: c })
  const head = (img: string) => setM((was) => was && { ...was, content: { ...was.content, img } })

  const openCode = () => {
    const name = (v.brand || host(v.url).split('.')[0] || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12)
    setCode({ ...code, code: name ? `${name}${code.value}` : '', private_to: host(v.url) })
    setMaking(true)
  }
  const makeCode = async (sure = false): Promise<void> => {
    setErr(''); setBusy('code')
    try {
      const o = await api.makeOffer({
        name: `${v.brand || host(v.url) || code.code} offer`.slice(0, 60), code: code.code, kind: 'percent', value: Number(code.value), applies: 'plan',
        cap: Number(code.cap), ends_on: code.ends_on || null, starts_on: code.starts_on || null, plans: code.plans.length ? code.plans : null,
        period: code.period || null, private_to: code.private_to || null, note: 'Made in Email for a brand', sure,
      })
      toast.success(`${o.code} works at checkout now`)
      await offers.reload(); set({ offer_code: o.code }); setMaking(false)
    } catch (e) {
      if (e instanceof ApiError && e.message.startsWith('BIG:')) {
        if (await confirm({ kind: 'routine', title: `That is about ${e.message.slice(4)}% off`, body: 'It is more than the 30% you set as a limit. Make it live anyway?', confirmLabel: 'Yes, make it live' })) return makeCode(true)
      } else setErr(e instanceof Error ? e.message : 'That did not work. Try again.')
    } finally { setBusy('') }
  }

  // The email shows at once. The picture made from their own product replaces ours when it is ready, unless one was picked meanwhile.
  const paint = async (d: Made, signal: AbortSignal | undefined, use: boolean) => {
    setPicErr(''); setPainting('new'); if (use) chosen.current = false
    try {
      const { urls } = await api.brandPicture({ brand: d.brand, about: d.about, photos: d.photos }, signal)
      if (signal?.aborted) return
      setMade((p) => [...urls, ...p]); if (!chosen.current) head(urls[0])
    } catch (e) { if (!signal?.aborted) setPicErr(e instanceof ApiError ? e.message : 'The picture did not arrive. Pick another one, or press Make 3 new ones.') } finally { if (!signal?.aborted) setPainting('') }
  }
  const pick = async (u: string) => {
    chosen.current = true; setPicErr('')
    if (u.startsWith('https://cdn.following.ae/')) return head(u)
    setPainting(u)
    try { const { url } = await api.brandPhoto(u); setPics((p) => p.map((x) => x === u ? url : x)); head(url) }
    catch (e) { setPicErr(e instanceof ApiError ? e.message : 'That picture did not open. Pick another one.') } finally { setPainting('') }
  }
  const write = async () => {
    setErr(''); setPicErr(''); setPainting(''); setBusy('write'); stop.current?.abort(); stop.current = new AbortController()
    try {
      const d = await api.brandEmail(v, stop.current.signal)
      setM(d); setPics(d.photos); setMade([]); setTo({ email: d.to_email, name: d.to_name }); chosen.current = false
      if (d.picture) void paint(d, stop.current.signal, true)
    } catch (e) { if (!(e instanceof DOMException)) setErr(e instanceof ApiError ? e.message : 'That did not work. Try again.') } finally { setBusy('') }
  }
  const test = async () => {
    if (!m) return
    setBusy('test')
    try { const x = await api.test(m.content, m.brand); toast.success(`Test sent to ${x.to}`) } catch (e) { toast.error(e instanceof Error ? e.message : 'The test did not send') } finally { setBusy('') }
  }
  const sendIt = async () => {
    if (!m) return
    const n = follow ? m.follow.length : 0
    if (!await confirm({ kind: 'routine', title: `Send this to ${m.brand}?`, body: `It goes to ${to.email} now.${n ? ` ${n} follow-ups go out by themselves unless they reply or buy.` : ''}`, confirmLabel: 'Send it' })) return
    setErr(''); setBusy('send')
    try {
      const x = await api.brandSend({ email: to.email.trim(), name: to.name.trim(), brand: m.brand, website: m.website, info: v.info, barter: m.barter, content: m.content, follow: follow ? m.follow : [], cc: cc.split(/[\s,;]+/).filter(Boolean), newsletter: news })
      toast.success(`Sent to ${x.to}`); x.missed.forEach((t) => toast.error(t))
      stop.current?.abort(); setPainting(''); setM(null); setV({ url: '', info: '', brand: '', offer_code: '', to_email: '', promised: true })
      void sent.reload()
    } catch (e) { setErr(e instanceof ApiError ? e.message : 'We lost the connection. Check the list of sent emails below before you send again.'); void sent.reload() } finally { setBusy('') }
  }

  return (
    <div className="space-y-ds-5">
      <div className="grid items-start gap-ds-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <Panel title="1. What they wrote" description="Paste their email. We write the answer, you change what you like and send it from here.">
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); void write() }}>
            <Field label="Their email"><Textarea rows={8} value={v.info} maxLength={8000} onChange={(e) => set({ info: e.target.value })} placeholder="Paste the whole email, with their address and signature." /></Field>
            <Field label="Their website" hint="Leave empty if their email address already shows it."><Input value={v.url} spellCheck={false} onChange={(e) => set({ url: e.target.value })} /></Field>
            <Field label="Brand name" hint="Leave empty to take it from their website."><Input value={v.brand} maxLength={60} onChange={(e) => set({ brand: e.target.value })} /></Field>
            <label className="flex items-start gap-2.5 text-sm"><input type="checkbox" className={TICK} checked={v.promised} onChange={(e) => set({ promised: e.target.checked })} />I already told them we would come back to them</label>
            <Field label="Discount code"><select className={SELECT} value={v.offer_code} onChange={(e) => set({ offer_code: e.target.value })}>
              <option value="">No code</option>{live.map((o) => <option key={o.id} value={o.code}>{o.code}. {o.line}</option>)}</select></Field>
            {!making ? <div><Button type="button" variant="outline" size="sm" onClick={openCode}><Plus className="size-4" />Make a code for them</Button></div> : (
              <div className="grid gap-4 rounded-ds-xl border bg-muted/30 p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Code"><Input value={code.code} maxLength={18} spellCheck={false} onChange={(e) => setCode({ ...code, code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })} /></Field>
                  <Field label="Percent off the first payment"><Input type="number" min={1} max={90} value={code.value} onChange={(e) => setCode({ ...code, value: e.target.value })} /></Field>
                  <Limits plans={code.plans} period={code.period} starts_on={code.starts_on} onChange={(x) => setCode({ ...code, ...x })} />
                  <Field label="Ends"><Input type="date" value={code.ends_on} onChange={(e) => setCode({ ...code, ends_on: e.target.value })} /></Field>
                  <Field label="How many brands"><Input type="number" min={1} value={code.cap} onChange={(e) => setCode({ ...code, cap: e.target.value })} /></Field>
                  <Field label="Only for" hint="Their login email or website."><Input value={code.private_to} onChange={(e) => setCode({ ...code, private_to: e.target.value })} /></Field>
                </div>
                <div className="flex gap-2"><Act type="button" size="sm" busy={busy === 'code'} disabled={code.code.length < 4 || !(Number(code.value) > 0) || !(Number(code.cap) > 0)} onClick={() => void makeCode()}>Make it live</Act>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setMaking(false)}>Cancel</Button></div>
              </div>)}
            {err && !m && <p role="alert" className="text-sm font-medium text-destructive">{err}</p>}
            <div><Act type="submit" variant={m ? 'outline' : 'default'} busy={busy === 'write'} disabled={!!busy || (!v.url.trim() && !v.info.trim())}><Mail className="size-4" />{m ? 'Write it again' : 'Write the email'}</Act>
              {busy === 'write' && <p className="mt-2 text-sm text-muted-foreground">Reading their website and writing. About half a minute.</p>}</div>
          </form>
        </Panel>

        {m ? <div className="min-w-0 space-y-4">
          <div className="grid gap-4 rounded-ds-2xl border bg-card p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Send to"><Input type="email" value={to.email} spellCheck={false} placeholder="name@brand.com" onChange={(e) => setTo({ ...to, email: e.target.value })} /></Field>
              <Field label="Their name"><Input value={to.name} onChange={(e) => setTo({ ...to, name: e.target.value })} /></Field>
            </div>
            <Field label="CC" hint="On this email only, not on the follow-ups. Put a comma between addresses."><Input value={cc} spellCheck={false} onChange={(e) => setCc(e.target.value)} /></Field>
            <Subject c={m.content} brand={m.brand} change={change} />
            <div className="grid gap-2 text-sm">
              <label className="flex items-start gap-2.5"><input type="checkbox" className={TICK} checked={follow} onChange={(e) => setFollow(e.target.checked)} />Follow up {m.follow.length} times if they do not answer</label>
              <label className="flex items-start gap-2.5"><input type="checkbox" className={TICK} checked={news} onChange={(e) => setNews(e.target.checked)} />Add them to our newsletter and offers</label>
            </div>
            {err && <p role="alert" className="text-sm font-medium text-destructive">{err}</p>}
            <div className="flex flex-wrap items-center gap-2">
              <Act busy={busy === 'send'} disabled={!!busy || painting !== '' || !/^\S+@\S+\.\S+$/.test(to.email.trim())} onClick={() => void sendIt()}><Send className="size-4" />Send to {m.brand}</Act>
              <Act variant="outline" busy={busy === 'test'} disabled={!!busy} onClick={() => void test()}>Send me a test</Act>
              {painting && <span className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Making 3 pictures, about a minute</span>}
            </div>
          </div>
          {m.flags.length > 0 && <ul className="space-y-1 rounded-ds-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">{m.flags.map((f) => <li key={f}>{f}</li>)}</ul>}
          <div className="rounded-ds-2xl border bg-card p-5">
            <div className="flex items-center gap-3"><p className="flex-1 text-sm font-medium">Choose the header picture</p>
              {m.picture && <Button variant="outline" size="sm" disabled={!!painting} onClick={() => void paint(m, stop.current?.signal, true)}>{painting === 'new' ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}Make 3 new ones</Button>}</div>
            {(painting === 'new' || made.length > 0) && <div className="mt-3 grid grid-cols-3 gap-3">
              {painting === 'new' && [0, 1, 2].map((i) => <div key={i} className="grid aspect-[30/19] place-items-center rounded-lg bg-muted"><Loader2 className="size-5 animate-spin text-muted-foreground" /></div>)}
              {made.map((u) => <Pic key={u} u={u} on={m.content.img === u} className="aspect-[30/19] w-full" pick={() => void pick(u)} />)}
            </div>}
            {pics.length > 0 && <><p className="mb-2 mt-4 text-sm text-muted-foreground">Or one from their website</p>
              <div className="-m-1 flex gap-3 overflow-x-auto p-1 pb-2">{pics.map((u) => <Pic key={u} u={u} on={m.content.img === u} busy={painting === u} off={!!painting && painting !== 'new'} className="h-20 w-28 shrink-0" pick={() => void pick(u)} />)}</div></>}
            {picErr && <p role="status" className="mt-3 text-sm">{picErr}</p>}
          </div>
          <p className="text-sm text-muted-foreground">Click any words in the email to change them.</p>
          <Editable c={m.content} brand={m.brand} change={change} />
          {follow && m.follow.length > 0 && <div className="overflow-hidden rounded-ds-2xl border bg-card">
            <p className="p-5 pb-3 text-sm font-medium">Follow-ups, if they do not answer</p>
            {m.follow.map((f, i) => <Follow key={i} c={f} brand={m.brand} when={WHEN[i]} change={(c) => setM((was) => was && { ...was, follow: was.follow.map((x, j) => j === i ? c : x) })} />)}
          </div>}
        </div> : (
          <div className="grid min-h-[420px] place-items-center rounded-ds-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            <div className="max-w-sm space-y-2"><Mail className="mx-auto size-6" /><p className="font-medium text-foreground">The email appears here</p>
              <p>With a picture of their own product. Change any word, then send it.</p></div>
          </div>)}
      </div>
      {!!sent.data?.length && <Panel title="Sent from here" flush>{sent.data.map((x) => (
        <Row key={x.id} title={x.brand || x.email} meta={`${x.subject}. ${day(x.sent_at)}. ${state(x)}`} actions={<>
          {x.bounced_at ? <Chip tone="warn">Did not arrive</Chip> : x.clicked_at ? <Chip tone="good">Clicked</Chip> : x.opened_at ? <Chip>Opened</Chip> : null}
          {x.run_id && (x.state === 'active' || x.state === 'held') && <Act size="sm" variant="outline" busy={rowBusy === x.id} onClick={async () => { await act(x.id, () => api.brandReplied(x.run_id!), 'Follow-ups stopped'); await sent.reload() }}>They replied</Act>}</>} />))}
      </Panel>}
    </div>
  )
}

const state = (x: BrandSent) => !x.run_id ? 'No follow-ups' : x.state === 'active' && x.next_at ? `Follow-up ${x.step} goes out ${day(x.next_at)}` : x.state === 'held' ? `Held. ${x.reason ?? ''}` : x.reason || 'All follow-ups sent'

function Pic({ u, on, busy, off, className, pick }: { u: string; on: boolean; busy?: boolean; off?: boolean; className: string; pick: () => void }) {
  return (
    <button type="button" aria-label="Use this picture" aria-pressed={on} disabled={off} onClick={pick}
      className={cn('relative overflow-hidden rounded-lg border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', on && 'ring-2 ring-foreground ring-offset-2 ring-offset-card', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={u} alt="" className="size-full object-cover object-top" onError={(e) => { e.currentTarget.parentElement!.style.display = 'none' }} />
      {busy && <span className="absolute inset-0 grid place-items-center bg-background/70"><Loader2 className="size-5 animate-spin" /></span>}
    </button>
  )
}

/** The real email, drawn by the server, with every word open to typing. */
function Editable({ c, brand, change }: { c: Content; brand: string; change: (c: Content) => void }) {
  const fit = useFit(600)
  const [html, setHtml] = React.useState('')
  const [failed, setFailed] = React.useState(false)
  const key = JSON.stringify(c)
  React.useEffect(() => {
    const a = new AbortController()
    api.render(c, brand, true, '', undefined, a.signal).then((d) => { setHtml(d.html); setFailed(false) }).catch(() => { if (!a.signal.aborted) setFailed(true) })
    return () => a.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, brand])
  return (
    <div ref={fit.ref} className="min-w-0 overflow-hidden rounded-ds-2xl border">
      {failed && <p role="alert" className="p-4 text-sm">The preview did not load. Change a word or write it again.</p>}
      {html ? <EmailFrame html={html} scale={fit.scale} content={c} onWords={change} brand={brand} title={`Email for ${brand}`} /> : !failed && <div className="grid h-72 place-items-center"><Loader2 className="size-5 animate-spin" /></div>}
    </div>
  )
}

function Subject({ c, brand, change }: { c: Content; brand: string; change: (c: Content) => void }) {
  const at = c.subject_i
  return (
    <div className="grid gap-2">
      <Field label="Subject"><Input value={c.subjects[at].split('{brand}').join(brand)} maxLength={120} onChange={(e) => change({ ...c, subjects: c.subjects.map((s, i) => i === at ? e.target.value : s) })} /></Field>
      {c.subjects.length > 1 && <div className="flex flex-wrap gap-2">{c.subjects.map((s, i) => i !== at && s && <Button key={i} type="button" size="sm" variant="outline" className="h-auto whitespace-normal py-1.5 text-left font-normal" onClick={() => change({ ...c, subject_i: i })}>{s.split('{brand}').join(brand)}</Button>)}</div>}
    </div>
  )
}

function Follow({ c, brand, when, change }: { c: Content; brand: string; when: string; change: (c: Content) => void }) {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="border-t">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
        <span className="min-w-0 flex-1"><b className="block text-sm font-semibold">{c.subjects[c.subject_i].split('{brand}').join(brand)}</b><span className="text-sm text-muted-foreground">{when}</span></span>
        <ChevronDown className={cn('size-5 shrink-0 transition-transform', open && 'rotate-180')} /></button>
      {open && <div className="grid gap-4 px-5 pb-5"><Subject c={c} brand={brand} change={change} /><Editable c={c} brand={brand} change={change} /></div>}
    </div>
  )
}
