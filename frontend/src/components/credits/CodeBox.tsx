'use client'

/**
 * One box for every code. A discount or bonus is kept for this visit and goes with the next
 * matching purchase; a pack is bought from here; a credit code adds its credits straight away.
 */
import * as React from 'react'
import { Loader2 } from 'lucide-react'
import { offerStore, ssApi, type CheckoutOffer } from '@/services/ssApi'

export function CodeBox({ onCredits, done, back }: { onCredits?: () => void; done?: string; back?: string }) {
  const [code, setCode] = React.useState('')
  const [offer, setOffer] = React.useState<CheckoutOffer | null>(null)
  const [msg, setMsg] = React.useState<{ bad: boolean; text: string } | null>(null)
  const [busy, setBusy] = React.useState(false)
  React.useEffect(() => {
    const kept = offerStore.get()
    if (!kept) return
    setOffer(kept)
    // It may have been used or ended since it was typed.
    ssApi.billing.offer(kept.code).then(setOffer).catch(() => { offerStore.set(null); setOffer(null) })
  }, [])

  const use = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setMsg(null)
    const text = (x: unknown) => x instanceof Error && x.message ? x.message : 'That code did not work.'
    try {
      const o = await ssApi.billing.offer(code)
      offerStore.set(o); setOffer(o); setCode('')
    } catch (first) {
      try {
        const r = await ssApi.billing.code(code)
        setMsg({ bad: false, text: `${r.credits_added.toLocaleString('en')} credits added.` }); setCode(''); onCredits?.()
      } catch (second) { setMsg({ bad: true, text: /not valid/i.test(text(first)) ? text(second) : text(first) }) }
    } finally { setBusy(false) }
  }
  const buyPack = async () => {
    setBusy(true); setMsg(null)
    try { window.location.href = (await ssApi.billing.topup('pack', 1, done, back)).url }
    catch (x) { setMsg({ bad: true, text: x instanceof Error && x.message ? x.message : 'The payment page did not open. Please try again.' }); setBusy(false) }
  }
  return (
    <div className="grid justify-items-start gap-3">
      {offer ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[20px] bg-[var(--stage)] px-5 py-4 text-[15px]">
          <span><b className="font-semibold">{offer.code}</b><span className="block text-[14px] text-[var(--mute)]">{offer.line}</span></span>
          {offer.kind === 'pack' && <button type="button" disabled={busy} onClick={buyPack} className="h-11 rounded-full bg-[var(--ink)] px-5 text-[15px] font-semibold text-[var(--bg)] disabled:opacity-50">Buy it</button>}
          <button type="button" onClick={() => { offerStore.set(null); setOffer(null) }} className="h-11 text-[14px] font-semibold underline underline-offset-4">Remove</button>
        </div>
      ) : (
        <form onSubmit={use} className="flex flex-wrap items-end gap-3">
          <label className="grid gap-2 text-[15px] font-semibold">Have a code?
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/\s/g, ''))} autoCapitalize="characters" spellCheck={false} maxLength={40}
              className="h-12 w-[220px] rounded-[16px] border border-[var(--line)] bg-[var(--bg)] px-4 text-[16px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" /></label>
          <button type="submit" disabled={!code || busy} className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--ink)] px-5 text-[15px] font-semibold disabled:opacity-40">{busy && <Loader2 className="size-4 animate-spin" />}Use code</button>
        </form>
      )}
      {msg && <p role={msg.bad ? 'alert' : 'status'} className={`m-0 text-[14px] font-semibold ${msg.bad ? 'text-[#c23b2e]' : ''}`}>{msg.text}</p>}
    </div>
  )
}
