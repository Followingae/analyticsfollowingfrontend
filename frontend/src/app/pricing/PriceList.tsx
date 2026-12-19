'use client'

/** Public prices. Every figure is read from the server's own price list. */
import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, AtSign, BarChart3, CalendarDays, Check, FileText, Loader2, Megaphone, Search, Sparkles, Swords, Unlock } from 'lucide-react'
import { Segmented, RidgeCard } from '@/components/ss/mf'
import { ssFont } from '@/components/ss/ui'
import { ssApi } from '@/services/ssApi'
import { BARTER, fetchPrices, money, type PriceList as Prices } from '@/services/pricesApi'
import { tokenManager } from '@/utils/tokenManager'
import { cn } from '@/lib/utils'

const BTN = 'inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold transition-transform hover:scale-[1.02] active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60'

const USES: { icon: typeof Search; name: string; line: string; key: string; unit: string }[] = [
  { icon: BarChart3, name: 'Your Instagram report', line: 'What lifts your reach, your best hour and your best format', key: 'ai_monthly', unit: 'a month' },
  { icon: AtSign, name: 'Mentions', line: 'Who posts about you without being paid', key: 'mentions_monthly', unit: 'a month' },
  { icon: Swords, name: 'Competitors', line: 'Who your rivals work with, and what works for them', key: 'competitors_monthly', unit: 'a brand a month' },
  { icon: CalendarDays, name: 'Content plan', line: 'A month of posts, planned from what works for you', key: 'planner_month', unit: 'a plan' },
  { icon: Search, name: 'Creator search', line: 'Creators ranked by how well they fit your audience', key: 'match_search', unit: 'a search' },
  { icon: Unlock, name: 'Full creator analytics', line: 'Audience, reach and engagement for 30 days', key: 'profile_unlock', unit: 'a creator' },
  { icon: FileText, name: 'Campaign brief', line: 'Drafted for you, ready to send to creators', key: 'brief_draft', unit: 'a brief' },
  { icon: Sparkles, name: 'Creator prices', line: 'Ask our team for a quote on your shortlist', key: 'pricing_request', unit: 'a request' },
]

type Buy = (key: string, kind: 'plan' | 'topup') => void

export function PriceList() {
  const router = useRouter()
  const q = useQuery({ queryKey: ['prices'], queryFn: fetchPrices, staleTime: 300_000 })
  const [iv, setIv] = React.useState<'Monthly' | 'Annual'>('Monthly')
  const [signedIn, setSignedIn] = React.useState(false)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [err, setErr] = React.useState<string | null>(null)
  React.useEffect(() => {
    setSignedIn(Boolean(tokenManager.getTokenSync() || localStorage.getItem('auth_tokens')))
    if (new URLSearchParams(window.location.search).get('interval') === 'annual') setIv('Annual')
  }, [])
  const annual = iv === 'Annual'

  const buy: Buy = async (key, kind) => {
    const interval = annual ? 'annual' : 'monthly'
    if (!signedIn) return router.push(kind === 'plan' ? `/auth/register?plan=${key}&interval=${interval}` : `/auth/register?topup=${key}`)
    setBusy(key); setErr(null)
    try {
      const r = kind === 'plan' ? await ssApi.billing.checkoutPlan(key, interval) : await ssApi.billing.topup(key)
      window.location.href = r.url
    } catch (e) { setErr(e instanceof Error ? e.message : 'The payment page did not open'); setBusy(null) }
  }

  return (
    <div className={cn(ssFont.variable, 'ss !bg-transparent')}>
      <div className="mx-auto grid max-w-6xl gap-16 px-5 py-14 sm:px-6 sm:py-20">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="disp m-0 text-[40px] font-bold leading-[1.02] tracking-[-.035em] sm:text-[60px]">One price list. Every module.</h1>
            <p className="m-0 mt-4 text-[17px] leading-relaxed text-[var(--mute)]">Pay with credits and see the cost before you press. A plan gives you credits every month at a lower price each.</p>
          </div>
          <div className="flex w-[260px] justify-end"><Segmented options={['Monthly', 'Annual']} value={iv} onChange={(v: string) => setIv(v as 'Monthly' | 'Annual')} /></div>
        </header>

        {q.isError ? (
          <div className="card grid justify-items-start gap-4 p-8">
            <b className="text-[18px]">Prices did not load</b>
            <button type="button" onClick={() => void q.refetch()} className={cn(BTN, 'bg-[var(--ink)] text-[var(--bg)]')}>Try again</button>
          </div>
        ) : !q.data ? <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-[400px] animate-pulse rounded-[28px] bg-[var(--stage)]" />)}</div>
          : <Lists d={q.data} annual={annual} busy={busy} err={err} buy={buy} signedIn={signedIn} />}
      </div>
    </div>
  )
}

function Lists({ d, annual, busy, err, buy, signedIn }: { d: Prices; annual: boolean; busy: string | null; err: string | null; signedIn: boolean; buy: Buy }) {
  return (
    <>
      <section aria-label="Plans" className="-mt-6 grid gap-4">
        {err && <p role="alert" className="m-0 text-[15px] font-semibold text-[#c23b2e]">{err}</p>}
        <div className="grid gap-4 md:grid-cols-3">
          {d.plans.map((p) => {
            const main = p.key === 'growth'
            const body = (
              <div className="grid h-full content-between gap-8 p-7">
                <div className="grid gap-5">
                  <b className="text-[19px]">{p.name}</b>
                  <div>
                    <span className="disp text-[50px] font-semibold leading-none tracking-[-.045em] tabular-nums">{money(annual ? p.annual_aed / 12 : p.monthly_aed)}</span>
                    <span className="text-[14px] font-semibold opacity-60"> a month</span>
                    <p className="m-0 mt-2 text-[14px] font-medium opacity-70">{annual ? `${money(p.annual_aed)} a year. You save ${money(p.monthly_aed * 12 - p.annual_aed)}.` : 'Cancel any time'}</p>
                  </div>
                  <ul className="m-0 grid list-none gap-2.5 p-0 text-[15px] font-medium">
                    {[`${p.credits.toLocaleString('en')} credits every month`, `${p.seats} people on your team`, 'Every module', `Barter campaigns: ${BARTER[p.key].toLowerCase()}`, 'Paid campaigns: any creator'].map((x) =>
                      <li key={x} className="flex items-start gap-2.5"><Check className="mt-1 size-4 shrink-0" strokeWidth={2.6} />{x}</li>)}
                  </ul>
                </div>
                <button type="button" disabled={!!busy} onClick={() => buy(p.key, 'plan')} className={cn(BTN, main ? 'bg-[#111] text-white' : 'bg-[var(--ink)] text-[var(--bg)]')}>
                  {busy === p.key ? <Loader2 className="size-4 animate-spin" /> : <>Choose {p.name}<ArrowRight className="size-4" /></>}
                </button>
              </div>
            )
            return main ? <RidgeCard key={p.key} lime className="h-full min-h-[440px] text-[#111]">{body}</RidgeCard> : <div key={p.key} className="card h-full">{body}</div>
          })}
        </div>
        <p className="m-0 text-[14px] text-[var(--mute)]">Plan credits you do not use carry over for one month. Prices exclude {d.vat_percent}% VAT.</p>
      </section>

      <section aria-label="Top-ups" className="grid gap-6 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:items-center">
        <div>
          <h2 className="disp m-0 text-[32px] font-bold leading-tight tracking-[-.03em]">Start with {money(d.topups[0].price_aed)}</h2>
          <p className="m-0 mt-3 text-[16px] leading-relaxed text-[var(--mute)]">A one-time top-up, no plan needed. {d.topups[0].credits} credits cover the first report on your own Instagram. Top-up credits last 12 months.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {d.topups.map((t) => (
            <button key={t.key} type="button" disabled={!!busy} onClick={() => buy(t.key, 'topup')}
              className="card group grid gap-5 p-6 text-left transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60">
              <span><span className="disp block text-[36px] font-semibold leading-none tracking-[-.04em] tabular-nums">{t.credits.toLocaleString('en')}</span><span className="text-[14px] font-medium text-[var(--mute)]">credits</span></span>
              <span className="flex items-center justify-between text-[17px] font-semibold tabular-nums">{money(t.price_aed)}{busy === t.key ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />}</span>
            </button>
          ))}
        </div>
      </section>

      <section aria-label="What credits buy">
        <h2 className="disp m-0 text-[32px] font-bold tracking-[-.03em]">What credits buy</h2>
        <div className="mt-6 grid gap-x-12 sm:grid-cols-2">
          {USES.filter((u) => d.credits[u.key] != null).map((u) => (
            <div key={u.key} className="flex items-center gap-4 border-t border-[var(--line)] py-4">
              <u.icon className="size-5 shrink-0" strokeWidth={1.75} />
              <span className="min-w-0 flex-1"><b className="block text-[15px] font-semibold">{u.name}</b><span className="block text-[14px] leading-snug text-[var(--mute)]">{u.line}</span></span>
              <span className="shrink-0 text-right"><b className="block text-[20px] font-semibold leading-tight tabular-nums">{d.credits[u.key]}</b><span className="text-[12px] text-[var(--mute)]">{u.unit}</span></span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-[#111] p-8 text-white sm:p-10">
        <div className="flex max-w-xl items-start gap-5">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#d7f25c] text-[#111]"><Megaphone className="size-5" strokeWidth={1.9} /></span>
          <div><h2 className="disp m-0 text-[28px] font-bold leading-tight tracking-[-.03em]">Want us to run the campaign?</h2>
            <p className="m-0 mt-2 text-[16px] leading-relaxed text-white/70">Creators, contracts, content and results, handled by our team. Send a short brief and we reply within 1 working day.</p></div>
        </div>
        <Link href={signedIn ? '/start?need=campaign' : '/auth/register?need=campaign'} className={cn(BTN, 'bg-[#d7f25c] text-[#111]')}>Send a brief<ArrowRight className="size-4" /></Link>
      </section>
    </>
  )
}
