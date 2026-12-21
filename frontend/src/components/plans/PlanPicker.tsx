'use client'

/** The three plans, wherever somebody without one needs credits. One tap opens the payment page. */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Check, Loader2 } from 'lucide-react'
import { Segmented } from '@/components/ss/mf'
import { BARTER, BARTER_COUNT, PAID_FEE, fetchPrices, money } from '@/services/pricesApi'
import { ssApi } from '@/services/ssApi'
import { cn } from '@/lib/utils'

export function PlanPicker({ title, pick = 'growth', interval = 'monthly', done, back }: { title: React.ReactNode; pick?: string | null; interval?: 'monthly' | 'annual'; done?: string; back?: string }) {
  const px = useQuery({ queryKey: ['prices'], queryFn: fetchPrices, staleTime: 300_000 })
  const [iv, setIv] = React.useState<'Monthly' | 'Annual'>(interval === 'annual' ? 'Annual' : 'Monthly')
  const [busy, setBusy] = React.useState<string | null>(null)
  const [err, setErr] = React.useState<string | null>(null)
  React.useEffect(() => setIv(interval === 'annual' ? 'Annual' : 'Monthly'), [interval])
  const annual = iv === 'Annual'
  const main = px.data?.plans.some((p) => p.key === pick) ? pick : 'growth'

  const buy = async (key: string) => {
    setBusy(key); setErr(null)
    try { window.location.href = (await ssApi.billing.checkoutPlan(key, annual ? 'annual' : 'monthly', done, back)).url }
    catch (e) { setErr(e instanceof Error && e.message ? e.message : 'The payment page did not open. Please try again.'); setBusy(null) }
  }
  return (
    <section className="ss grid gap-6 !bg-transparent">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="min-w-0">{title}</div>
        <Segmented options={['Monthly', 'Annual']} value={iv} onChange={(v: string) => setIv(v as 'Monthly' | 'Annual')} />
      </div>
      {err && <p role="alert" className="m-0 text-[14px] font-semibold text-[#c23b2e]">{err}</p>}
      {px.isError ? <button type="button" onClick={() => void px.refetch()} className="h-12 justify-self-start rounded-full bg-[var(--ink)] px-6 text-[15px] font-semibold text-[var(--bg)]">Prices did not load. Try again</button>
        : !px.data ? <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-[330px] animate-pulse rounded-[28px] bg-[var(--stage)]" />)}</div> : (
        <div className="grid gap-4 md:grid-cols-3">
          {px.data.plans.map((p) => {
            const on = p.key === main
            return (
              <button key={p.key} type="button" disabled={!!busy} onClick={() => void buy(p.key)}
                className={cn('group grid content-between gap-8 rounded-[28px] p-6 text-left transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60', on ? 'bg-[#d7f25c] text-[#111]' : 'border border-[var(--line)] bg-[var(--bg)]')}>
                <span className="grid gap-5">
                  <b className="text-[17px]">{p.name}</b>
                  <span><span className="disp text-[38px] font-semibold leading-none tracking-[-.04em] tabular-nums">{money(annual ? p.annual_aed / 12 : p.monthly_aed)}</span><span className="text-[13px] font-semibold opacity-60"> a month</span>
                    <span className="mt-1.5 block text-[13px] font-medium opacity-65">{annual ? `${money(p.annual_aed)} a year, plus VAT` : 'Plus VAT. Cancel any time'}</span></span>
                  <span className="grid gap-2 text-[14px] font-medium">
                    {[`Up to ${BARTER_COUNT[p.key]} barter creators a month`, `Barter sizes: ${BARTER[p.key].toLowerCase()}`, `${PAID_FEE[p.key]} fee on paid creators`, `${p.credits.toLocaleString('en')} credits a month`, `${p.seats} people`].map((x) => <span key={x} className="flex items-center gap-2"><Check className="size-4 shrink-0" strokeWidth={2.4} />{x}</span>)}
                  </span>
                </span>
                <span className="flex items-center justify-between text-[15px] font-semibold">Choose {p.name}
                  <span className={cn('grid size-10 place-items-center rounded-full transition-transform duration-300 group-hover:translate-x-0.5', on ? 'bg-[#111] text-[#d7f25c]' : 'bg-[var(--ink)] text-[var(--bg)]')}>{busy === p.key ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}</span></span>
              </button>)
          })}
        </div>)}
    </section>
  )
}
