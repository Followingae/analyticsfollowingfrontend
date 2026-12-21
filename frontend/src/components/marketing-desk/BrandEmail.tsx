'use client'

/**
 * Email for a brand: paste their website and what they wrote, get our designed email to paste into Gmail.
 * Nothing is sent from here. A code can be picked or made on the spot, limited to the plans you choose.
 */

import * as React from 'react'
import { Check as Tick, Copy, ImagePlus, Loader2, Mail, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Panel } from '@/components/console/primitives'
import { useConfirm } from '@/components/console/confirm'
import { ApiError, marketingApi as api, type BrandEmail as Drawn, type Plan } from '@/services/marketingApi'
import { Act, EmailFrame, Field, SELECT, useFit, useLoad } from './kit'
import { Limits, type Period } from './Offers'

const host = (u: string) => u.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]

async function copyRich(html: string, text: string) {
  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })])
    return
  }
  // Older browsers: select a rendered copy and let the browser copy it with its formatting.
  const box = document.createElement('div')
  box.contentEditable = 'true'
  box.style.cssText = 'position:fixed;left:-9999px;top:0;'
  box.innerHTML = html
  document.body.appendChild(box)
  const range = document.createRange()
  range.selectNodeContents(box)
  const sel = window.getSelection()
  sel?.removeAllRanges(); sel?.addRange(range)
  document.execCommand('copy')
  sel?.removeAllRanges(); box.remove()
}

export function BrandEmail() {
  const offers = useLoad(api.offers)
  const confirm = useConfirm()
  const [v, setV] = React.useState({ url: '', info: '', brand: '', offer_code: '' })
  const [making, setMaking] = React.useState(false)
  const [code, setCode] = React.useState({ code: '', value: '10', cap: '1', ends_on: '', private_to: '', plans: [] as Plan[], period: '' as Period, starts_on: '' })
  const [out, setOut] = React.useState<Drawn | null>(null)
  const [busy, setBusy] = React.useState<'' | 'write' | 'code'>('')
  const [err, setErr] = React.useState('')
  const [painting, setPainting] = React.useState(false)
  const [picErr, setPicErr] = React.useState('')
  const [copied, setCopied] = React.useState('')
  const stop = React.useRef<AbortController | null>(null)
  const fit = useFit(600)
  const set = (x: Partial<typeof v>) => setV({ ...v, ...x })
  const live = (offers.data || []).filter((o) => o.live || (o.soon && !o.closed_at))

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
  // The email is ready first, with one of our photographs. A picture made for this brand replaces it.
  const paint = async (d: Drawn, signal?: AbortSignal) => {
    setPicErr(''); setPainting(true)
    try {
      const p = await api.brandPicture({ content: d.content, brand: d.brand, about: d.about }, signal)
      if (!signal?.aborted) setOut({ ...d, ...p })
    } catch (e) { if (!signal?.aborted) setPicErr(e instanceof Error ? e.message : 'The picture did not come out. The email keeps our photograph.') } finally { if (!signal?.aborted) setPainting(false) }
  }
  const write = async () => {
    setErr(''); setPicErr(''); setPainting(false); setBusy('write'); stop.current?.abort(); stop.current = new AbortController()
    try {
      const d = await api.brandEmail(v, stop.current.signal)
      setOut(d)
      if (d.picture) void paint(d, stop.current.signal)
    } catch (e) { if (!(e instanceof DOMException)) setErr(e instanceof Error ? e.message : 'That did not work. Try again.') } finally { setBusy('') }
  }
  const copy = async (what: 'email' | 'subject') => {
    if (!out) return
    try {
      if (what === 'email') await copyRich(out.paste, out.text); else await navigator.clipboard.writeText(out.subject)
      setCopied(what); setTimeout(() => setCopied(''), 2500)
      toast.success(what === 'email' ? 'Copied. Paste it into a new Gmail message.' : 'Subject copied')
    } catch { toast.error('Your browser did not allow copying. Try again.') }
  }

  return (
    <div className="grid gap-ds-5 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
      <Panel title="Email for a brand" description="Paste their website and what they wrote. We write the email; you paste it into Gmail. Nothing is sent from here.">
        <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); void write() }}>
          <Field label="Their website"><Input value={v.url} placeholder="officialcomfi.com" spellCheck={false} onChange={(e) => set({ url: e.target.value })} /></Field>
          <Field label="What they wrote, or what they want" hint="Their email, a barter ask, anything you know.">
            <Textarea rows={7} value={v.info} maxLength={6000} onChange={(e) => set({ info: e.target.value })} placeholder="We would like a barter campaign: one pajama set for 1 Reel and 3 Stories..." /></Field>
          <Field label="Brand name" hint="Leave empty to take it from their website."><Input value={v.brand} maxLength={60} onChange={(e) => set({ brand: e.target.value })} /></Field>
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
          {err && <p role="alert" className="text-sm font-medium text-destructive">{err}</p>}
          <div><Act type="submit" busy={busy === 'write'} disabled={!v.url.trim() && !v.info.trim()}><Mail className="size-4" />{out ? 'Write it again' : 'Write the email'}</Act>
            {busy === 'write' && <p className="mt-2 text-sm text-muted-foreground">Reading their website and writing. About a minute.</p>}</div>
        </form>
      </Panel>
      <div ref={fit.ref} className="min-w-0 space-y-4">
        {out ? <>
          <div className="flex flex-wrap items-center gap-3 rounded-ds-2xl border bg-card p-4">
            <div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">Subject</p><p className="truncate font-semibold">{out.subject}</p></div>
            <Button variant="outline" size="sm" onClick={() => void copy('subject')}>{copied === 'subject' ? <Tick className="size-4" /> : <Copy className="size-4" />}Copy subject</Button>
            {out.picture && <Button variant="outline" size="sm" disabled={painting} onClick={() => void paint(out, stop.current?.signal)}>{painting ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}{painting ? 'Making the picture' : 'New picture'}</Button>}
            <Button size="sm" disabled={painting} onClick={() => void copy('email')}>{copied === 'email' ? <Tick className="size-4" /> : <Copy className="size-4" />}Copy for Gmail</Button>
          </div>
          {picErr && <p role="status" className="rounded-ds-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">{picErr}</p>}
          {out.flags.length > 0 && <ul className="space-y-1 rounded-ds-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">{out.flags.map((f) => <li key={f}>{f}</li>)}</ul>}
          <div className="overflow-hidden rounded-ds-2xl border"><EmailFrame html={out.html} scale={fit.scale} title={`Email for ${out.brand}`} /></div>
        </> : (
          <div className="grid min-h-[420px] place-items-center rounded-ds-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            <div className="max-w-sm space-y-2"><Mail className="mx-auto size-6" /><p className="font-medium text-foreground">The email appears here</p>
              <p>It sends them to the plans page, then to open an account and create their campaign. Copy it, paste it into Gmail, and send it yourself.</p></div>
          </div>)}
      </div>
    </div>
  )
}
