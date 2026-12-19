'use client'

/** Credits for the first report: the starter top-up, a code, or the plan they picked on the price page. */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, BarChart3, Check, Loader2 } from 'lucide-react'
import { ssApi } from '@/services/ssApi'
import { fetchPrices, money } from '@/services/pricesApi'
import { cn } from '@/lib/utils'
import { BOX, BTN, Done, say, type Picked } from './Start'

export const REPORT = 150
const DONE = '/start?step=run'
const BACK = '/start?step=pay'

export function Pay({ back, pick, handle, onReady }: { back: React.ReactNode; pick: Picked; handle: string; onReady: () => void }) {
  const ov = useQuery({ queryKey: ['ss', 'overview'], queryFn: ssApi.overview })
  const px = useQuery({ queryKey: ['prices'], queryFn: fetchPrices, staleTime: 300_000 })
  const [sel, setSel] = React.useState('')
  const [code, setCode] = React.useState('')
  const [busy, setBusy] = React.useState<string | null>(null)
  const [err, setErr] = React.useState<string | null>(null)
  const packs = px.data?.topups || []
  const plan = px.data?.plans.find((p) => p.key === pick.plan)
  const on = packs.find((p) => p.key === (sel || pick.topup)) || packs[0]
  const need = ov.data?.modules.find((m) => m.key === 'account')?.monthly_credits ?? REPORT
  const enough = !!ov.data && ov.data.credits.balance >= need

  const go = async (key: string, f: () => Promise<{ url: string }>) => {
    setBusy(key); setErr(null)
    try { const r = await f(); window.location.href = r.url } catch (e) { setErr(say(e, 'The payment page did not open. Please try again.')); setBusy(null) }
  }
  const redeem = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy('code'); setErr(null)
    try { await ssApi.billing.code(code); await ov.refetch(); setCode('') }
    catch (x) { setErr(say(x, 'That code did not work.')) } finally { setBusy(null) }
  }
  if (ov.isLoading || px.isLoading) return <div className="grid gap-5">{[0, 1].map((i) => <div key={i} className="h-32 animate-pulse rounded-[28px] bg-[var(--line)]" />)}</div>
  if (ov.isError || px.isError) return (
    <div className="grid justify-items-start gap-4"><p className="m-0 text-[17px]">This did not load.</p>
      <button type="button" onClick={() => { void ov.refetch(); void px.refetch() }} className={BTN}>Try again</button></div>
  )
  if (enough) return (
    <Done icon={BarChart3} title="Your first report is ready to run" line={`It uses ${need} of your ${ov.data!.credits.balance.toLocaleString('en')} credits and reads @${handle}.`}>
      <button type="button" onClick={onReady} className={BTN}>Run my report<ArrowRight className="size-4" /></button>
    </Done>
  )
  return (
    <div className="grid gap-8">
      {back}
      <div><h1 className="disp m-0 text-[38px] font-bold leading-[1.04] tracking-[-.035em] sm:text-[48px]">Start with a report on @{handle}</h1>
        <p className="m-0 mt-4 max-w-[52ch] text-[17px] leading-relaxed text-[var(--mute)]">What lifts your reach, your best hour, the format that works, and creators who fit. It costs {need} credits and takes a few minutes.</p></div>
      {plan && (
        <section className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] bg-[var(--lime)] p-7 text-[#111]">
          <div><b className="disp text-[26px] tracking-[-.02em]">{plan.name}</b><p className="m-0 mt-1 text-[15px] font-medium text-[#111]/70">{plan.credits.toLocaleString('en')} credits every month. {pick.interval === 'annual' ? `${money(plan.annual_aed)} a year` : `${money(plan.monthly_aed)} a month`} plus VAT.</p></div>
          <button type="button" disabled={!!busy} onClick={() => void go('plan', () => ssApi.billing.checkoutPlan(plan.key, pick.interval, DONE, BACK))} className={cn(BTN, '!bg-[#111] !text-white')}>{busy === 'plan' ? <Loader2 className="size-4 animate-spin" /> : <>Start {plan.name}<ArrowRight className="size-4" /></>}</button>
        </section>
      )}
      <section className="grid gap-4">
        {plan && <h2 className="m-0 text-[16px] font-semibold">Or a one-time top-up</h2>}
        <div role="radiogroup" aria-label="Top-up" className="grid gap-3 sm:grid-cols-3">
          {packs.map((p, n) => {
            const active = p.key === on?.key
            return (
              <button key={p.key} type="button" role="radio" aria-checked={active} onClick={() => setSel(p.key)}
                className={cn('grid gap-5 rounded-[24px] border-2 bg-[var(--bg)] p-6 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', active ? 'border-[var(--ink)]' : 'border-transparent hover:border-[var(--line)]')}>
                <span className="flex items-start justify-between"><span><span className="disp block text-[36px] font-semibold leading-none tracking-[-.04em] tabular-nums">{p.credits.toLocaleString('en')}</span><span className="text-[14px] font-medium text-[var(--mute)]">credits</span></span>
                  <span className={cn('grid size-6 place-items-center rounded-full border', active ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line)]')}>{active && <Check className="size-3.5" strokeWidth={3} />}</span></span>
                <span><b className="block text-[18px] tabular-nums">{money(p.price_aed)}</b><span className="text-[13px] text-[var(--mute)]">{n === 0 ? 'Covers your first report' : `${money(p.price_aed / p.credits * 100)} per 100 credits`}</span></span>
              </button>
            )
          })}
        </div>
        {on && <div className="flex flex-wrap items-center gap-4">
          <button type="button" disabled={!!busy} onClick={() => void go('topup', () => ssApi.billing.topup(on.key, 1, DONE, BACK))} className={BTN}>{busy === 'topup' ? <Loader2 className="size-4 animate-spin" /> : <>Pay {money(on.price_aed)} and run it<ArrowRight className="size-4" /></>}</button>
          <span className="text-[14px] text-[var(--mute)]">Plus {px.data!.vat_percent}% VAT. Credits last 12 months.</span></div>}
        {err && <p role="alert" className="m-0 text-[14px] font-semibold text-[#c23b2e]">{err}</p>}
      </section>
      <form onSubmit={redeem} className="flex flex-wrap items-end gap-3 border-t border-[var(--line)] pt-6">
        <label className="grid gap-2 text-[15px] font-semibold">Have a code?
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/\s/g, ''))} autoCapitalize="characters" spellCheck={false} className={cn(BOX, 'h-12 w-[220px] font-medium')} /></label>
        <button type="submit" disabled={!code || !!busy} className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--ink)] px-5 text-[15px] font-semibold disabled:opacity-40">{busy === 'code' && <Loader2 className="size-4 animate-spin" />}Use code</button>
      </form>
    </div>
  )
}
