'use client'

/**
 * Plans: the full subscriptions page. Three plan cards (Monthly / Annual), what each plan's credits
 * buy in real module terms, the full comparison table, top-ups, and short answers.
 * Numbers come from /ss/billing (plans, topups) and the module credit prices in HomeIntel.
 */
import { BARTER_COUNT, PAID_FEE } from '@/services/pricesApi'
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ArrowUpRight, Check, Minus, Sparkles, Users, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CodeBox } from '@/components/credits/CodeBox'
import { ssApi, type ModuleKey, type PlanOption, type SsBilling } from '@/services/ssApi'
import { moduleInfo } from '@/components/ss/catalogue'
import { RidgeCard, Segmented, ssToast } from '@/components/ss/mf'
import { ICON, PRICE } from '@/components/brand/HomeIntel'
import { ssFont } from '@/components/ss/ui'
import '@/components/ss/ss.css'

const aed = (cents: number) => `⃃ ${Math.round(cents / 100).toLocaleString()}`
const CARD = 'rounded-[28px] border border-[var(--line)] bg-[var(--bg)]'
const KEYS: ModuleKey[] = ['account', 'mentions', 'competitors', 'planner', 'match', 'briefs']
const SEATS: Record<string, number> = { starter: 2, growth: 5, pro: 10 }
const BARTER: Record<string, string> = { starter: 'Micro creators', growth: 'Micro and mid-tier', pro: 'Every size' }
const ALWAYS_ON = PRICE.account.first + PRICE.mentions.first + 100 // Competitors after its first month

export function SubscriptionsPage({ managed, backHref }: { managed: boolean; backHref?: string }) {
  const q = useQuery({ queryKey: ['ss', 'billing'], queryFn: ssApi.billing.get, staleTime: 60_000 })
  const b = q.data
  const [iv, setIv] = React.useState<'Monthly' | 'Annual'>('Monthly')
  React.useEffect(() => { if (b?.plan.interval === 'annual') setIv('Annual') }, [b?.plan.interval])
  const annual = iv === 'Annual'
  return (
    <div className={cn(ssFont, 'ss mx-auto grid w-full max-w-[1240px] gap-5 p-4 sm:p-6')}>
      {backHref && <a href={backHref} className="inline-flex w-fit items-center gap-2 text-[14px] font-semibold text-[var(--mute)] hover:text-[var(--ink)]"><ArrowLeft className="size-4" />Billing</a>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="disp m-0 text-[36px] font-bold tracking-[-.03em]">Plans</h1>
          <p className="m-0 mt-1 text-[15px] text-[var(--mute)]">{!b ? ' ' : managed ? 'Credits every month, cheaper than top-ups.' : b.needs_plan ? 'Credits come with a plan. Change or cancel any time.' : `You are on ${b.plan.label}${b.plan.interval ? `, billed ${b.plan.interval}` : ''}.`}</p>
        </div>
        <Segmented options={['Monthly', 'Annual']} value={iv} onChange={(v: string) => setIv(v as 'Monthly' | 'Annual')} />
      </div>

      {!b ? <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-[420px] animate-pulse rounded-[28px] bg-[var(--stage)]" />)}</div> : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {b.plans.map((p) => <PlanTile key={p.key} p={p} b={b} annual={annual} />)}
          </div>
          <Buys plans={b.plans} />
          <Compare b={b} annual={annual} />
          {!b.needs_plan && <TopUps b={b} />}
          <section className={cn(CARD, 'p-6')}><CodeBox onCredits={() => window.location.reload()} /></section>
        </>
      )}
    </div>
  )
}

async function choose(p: PlanOption, annual: boolean) {
  try { const r = await ssApi.billing.checkoutPlan(p.key, annual ? 'annual' : 'monthly'); if (r.url && r.url !== '#') window.location.href = r.url; else ssToast('Opens secure checkout') }
  catch (e) { ssToast(e instanceof Error ? e.message : 'Could not open checkout') }
}

function PlanTile({ p, b, annual }: { p: PlanOption; b: SsBilling; annual: boolean }) {
  const cur = p.key === b.plan.key
  const pop = p.key === 'growth'
  const price = annual ? p.annual_cents / 12 : p.monthly_cents
  const saves = p.monthly_cents * 12 - p.annual_cents
  const rank = (k: string) => b.plans.findIndex((x) => x.key === k)
  const hasPlan = rank(b.plan.key) >= 0
  const down = hasPlan && rank(p.key) < rank(b.plan.key)
  const body = (
    <div className="grid h-full content-between gap-6 p-6">
      <div className="grid gap-4">
        <div className="flex items-center justify-between">
          <b className="text-[18px]">{p.label}</b>
          {cur ? <span className="inline-flex items-center gap-1 rounded-full bg-[#111] px-3 py-1 text-[12px] font-bold text-white"><Check className="size-3.5" strokeWidth={3} />Current</span>
            : pop ? <span className="rounded-full bg-[#111] px-3 py-1 text-[12px] font-bold text-white">Most picked</span> : null}
        </div>
        <div>
          <span className="disp text-[48px] font-semibold leading-none tracking-[-.04em] tabular-nums"><span className="mr-1 align-[.12em] text-[30px] font-medium">⃃</span>{Math.round(price / 100).toLocaleString()}</span>
          <span className="text-[14px] font-semibold opacity-60"> /mo</span>
          <div className="mt-1 h-5 text-[13px] font-semibold opacity-70">{annual ? `${aed(p.annual_cents)} a year, ${aed(saves)} saved` : 'Cancel any time'}</div>
        </div>
        <ul className="m-0 grid list-none gap-2.5 p-0 text-[14px] font-semibold">
          <Li icon={<Sparkles className="size-4" />}>{p.credits_month.toLocaleString()} credits every month</Li>
          <Li icon={<Users className="size-4" />}>{SEATS[p.key]} team seats</Li>
          <Li>Up to {BARTER_COUNT[p.key]} barter creators a month</Li>
          <Li>Barter sizes: {BARTER[p.key].toLowerCase()}</Li>
          <Li>{PAID_FEE[p.key]} fee on paid creators</Li>
        </ul>
      </div>
      {cur ? <div className="grid h-11 place-items-center rounded-full border border-current/20 text-[14px] font-semibold opacity-70">Your plan</div>
        : down ? (
          <button type="button" onClick={() => choose(p, annual)} className="inline-flex h-11 items-center justify-center rounded-full border border-current/25 text-[14px] font-semibold transition-colors hover:bg-black/5">Downgrade to {p.label}</button>
        ) : (
          <button type="button" onClick={() => choose(p, annual)} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#111] text-[14px] font-semibold text-white shadow-[0_8px_24px_-10px_rgba(0,0,0,.6)] transition-transform hover:scale-[1.02]">
            {hasPlan ? `Upgrade to ${p.label}` : `Choose ${p.label}`}<ArrowUpRight className="size-4" />
          </button>
        )}
    </div>
  )
  return pop || cur ? <RidgeCard lime className="h-full min-h-[460px] text-[#111]">{body}</RidgeCard> : <div className={CARD}>{body}</div>
}

function Li({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  return <li className="flex items-center gap-2.5"><span className="grid size-5 shrink-0 place-items-center">{icon || <Check className="size-4" strokeWidth={2.6} />}</span>{children}</li>
}

/** What each plan's monthly credits actually run, in module terms. */
function Buys({ plans }: { plans: PlanOption[] }) {
  return (
    <section className={cn(CARD, 'p-6')}>
      <h2 className="disp m-0 text-[22px] font-bold tracking-[-.02em]">Credits each month</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {plans.map((p) => {
          const left = Math.max(0, p.credits_month - ALWAYS_ON)
          return (
            <div key={p.key} className="grid gap-3 rounded-[22px] bg-[var(--stage)] p-5">
              <b className="text-[15px]">{p.label}</b>
              <div className="flex h-3 overflow-hidden rounded-full bg-[var(--bg)]">
                <i className="block h-full bg-[#3e63dd]" style={{ width: `${Math.min(100, (ALWAYS_ON / p.credits_month) * 100)}%` }} />
                <i className="block h-full bg-[var(--lime)]" style={{ width: `${(left / p.credits_month) * 100}%` }} />
              </div>
              <div className="flex justify-between text-[13px] font-semibold"><span><b className="tabular-nums">{ALWAYS_ON}</b> tracking</span><span><b className="tabular-nums">{left.toLocaleString()}</b> free to use</span></div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Compare({ b, annual }: { b: SsBilling; annual: boolean }) {
  const rows: { group: string; items: [string, (p: PlanOption) => React.ReactNode][] }[] = [
    { group: 'Price and credits', items: [
      ['Price', (p) => `${aed(annual ? p.annual_cents / 12 : p.monthly_cents)} /mo`],
      ['Credits every month', (p) => p.credits_month.toLocaleString()],
      ['Top up any time', () => true],
    ] },
    { group: 'Team', items: [['Seats', (p) => SEATS[p.key]]] },
    { group: 'Creators', items: [
      ['Barter creators a month', (p) => `Up to ${BARTER_COUNT[p.key]}`],
      ['Barter creator sizes', (p) => BARTER[p.key]],
      ['Our fee on paid creators', (p) => PAID_FEE[p.key]],
      ['Paid campaigns', () => 'Any creator'],
      ['Creator unlock', () => '25 credits'],
    ] },
    { group: 'Intelligence modules', items: KEYS.map((k) => [moduleInfo(k).title, () => `${PRICE[k].first} ${PRICE[k].unit}`] as [string, (p: PlanOption) => React.ReactNode]) },
  ]
  return (
    <section className={cn(CARD, 'overflow-x-auto p-6')}>
      <h2 className="disp m-0 mb-4 text-[22px] font-bold tracking-[-.02em]">Compare plans</h2>
      <table className="w-full min-w-[620px] border-collapse text-[14px]">
        <thead><tr><th className="w-[34%]" />{b.plans.map((p) => <th key={p.key} className={cn('rounded-t-[14px] px-3 py-3 text-left text-[15px]', p.key === b.plan.key && 'bg-[var(--lime)] text-[#111]')}>{p.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((g) => (
            <React.Fragment key={g.group}>
              <tr><td colSpan={4} className="pb-2 pt-5 text-[12px] font-bold text-[var(--mute)]">{g.group}</td></tr>
              {g.items.map(([label, f]) => (
                <tr key={label} className="border-t border-[var(--line)]">
                  <td className="py-3 pr-3 font-semibold">{label}</td>
                  {b.plans.map((p) => { const v = f(p); return <td key={p.key} className={cn('px-3 py-3 tabular-nums', p.key === b.plan.key && 'bg-[var(--lime)]/40')}>{v === true ? <Check className="size-4" strokeWidth={2.6} /> : v === false ? <Minus className="size-4 text-[var(--mute)]" /> : v}</td> })}
                </tr>
              ))}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function TopUps({ b }: { b: SsBilling }) {
  return (
    <section className={cn(CARD, 'flex flex-wrap items-center justify-between gap-4 p-6')}>
      <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-[var(--lime)] text-[#111]"><Zap className="size-5" /></span><b className="text-[16px]">Top up</b></div>
      <div className="flex flex-wrap gap-3">
        {b.topups.map((t) => (
          <button key={t.key} type="button" onClick={async () => { try { const r = await ssApi.billing.topup(t.key); if (r.url && r.url !== '#') window.location.href = r.url; else ssToast('Opens secure checkout') } catch (e) { ssToast(e instanceof Error ? e.message : 'Could not open checkout') } }}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--line)] px-5 text-[14px] font-semibold transition-colors hover:bg-[var(--stage)]">
            {t.credits.toLocaleString()} credits <span className="text-[var(--mute)]">{aed(t.price_cents)}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

const QA: [string, string][] = [
  ['What is a credit?', 'One currency for every module. Each module shows its price in credits before you turn it on.'],
  ['Barter or paid?', 'Paid campaigns can book any creator. Barter campaigns open creator sizes by plan: Starter micro, Growth up to mid-tier, Pro every size. Each month includes up to 10, 25 or 100 barter creators, and our fee on paid creators is 15%, 12.5% or 10%.'],
  ['Can I change plan?', 'Yes, from this page at any time. Checkout confirms the new price before anything changes.'],
  ['Can I cancel?', 'Yes. Your plan runs to the end of the period you paid for, then stops.'],
]

function Answers() {
  return (
    <section className="grid gap-3 md:grid-cols-2">
      {QA.map(([q, a]) => (
        <div key={q} className={cn(CARD, 'p-5')}><b className="text-[15px]">{q}</b><p className="m-0 mt-1.5 text-[14px] text-[var(--mute)]">{a}</p></div>
      ))}
    </section>
  )
}
