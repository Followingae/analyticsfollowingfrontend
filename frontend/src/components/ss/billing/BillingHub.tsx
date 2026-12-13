'use client'

/**
 * The one billing place for every brand: credits first (what they buy, packs, top up), then the plan,
 * what credits turn on, plans to switch to (self-serve only), usage, invoices and the card.
 *
 * Managed clients: their agreement covers campaigns, proposals, Inflink and payouts with no credits.
 * Credits are the upsell: they add the intelligence modules. Self-serve: plan credits each month,
 * plans to switch, top-ups. Built from MetalForge parts (RidgeCard, AuroraBorder, Segmented, AiBadge).
 */
import * as React from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Check, CreditCard, Download, FileText, Lock, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ssApi, type ModuleKey, type SsBilling } from '@/services/ssApi'
import { useViewOnly } from '@/lib/viewOnly'
import { moduleInfo } from '@/components/ss/catalogue'
import { AiBadge, AuroraBorder, RidgeCard, Segmented, ssToast } from '@/components/ss/mf'
import { ICON, NEEDS, OffPeek, PEEK_LINE, PRICE } from '@/components/brand/HomeIntel'
import { ssFont } from '@/components/ss/ui'
import '@/components/ss/ss.css'

const KEYS: ModuleKey[] = ['account', 'mentions', 'competitors', 'planner', 'match', 'briefs']
const MONTHLY = new Set<ModuleKey>(['account', 'mentions', 'competitors'])
const aed = (cents: number) => `⃃${Math.round(cents / 100).toLocaleString()}`
const day = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')

/** What the agreement already covers for a managed client, with no credits. */
const COVERED = ['Campaigns and proposals', 'Creator analytics and unlocks', 'Inflink briefs', 'Creator payouts']

export interface HubInvoice { key: string; what: string; dateIso: string; gross: number | null; currency: string; status: string; fileUrl: string | null; viewUrl: string | null }

export function BillingHub({ managed, invoices = [], invoicesLoading }: { managed: boolean; invoices?: HubInvoice[]; invoicesLoading?: boolean }) {
  const q = useQuery({ queryKey: ['ss', 'billing'], queryFn: ssApi.billing.get, staleTime: 60_000 })
  const ov = useQuery({ queryKey: ['ss', 'overview'], queryFn: ssApi.overview, staleTime: 30_000 })
  const b = q.data
  return (
    <div className={cn(ssFont, 'ss mx-auto grid w-full max-w-[1240px] gap-6 p-4 sm:p-6')}>
      <h1 className="disp m-0 text-[34px] font-bold tracking-[-.03em]">Billing</h1>
      {!b ? <Skeletons /> : (
        <>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <Credits b={b} managed={managed} />
            {managed ? <Agreement b={b} /> : <Plan b={b} />}
          </div>
          <Turns b={b} modules={ov.data?.modules || []} managed={managed} />
          {!managed && b.plans.length > 0 && <Plans b={b} />}
          <div className={cn('grid gap-4', !managed && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]')}>
            {!managed && <Usage b={b} />}
            <Invoices list={invoices} loading={invoicesLoading} card={b.payment_method} />
          </div>
        </>
      )}
    </div>
  )
}

/* ── credits: the balance, the packs, one button ──────────────────────── */

function Credits({ b, managed }: { b: SsBilling; managed: boolean }) {
  const { view_only } = useViewOnly()
  const [pick, setPick] = React.useState(1)
  const packs = b.topups.slice(0, 2)
  const pack = packs[Math.min(pick, packs.length - 1)]
  const empty = b.credits.balance === 0
  return (
    <RidgeCard lime className="h-full min-h-[470px]">
      <div className="grid h-full content-between gap-6 p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <AiBadge label={managed ? 'Add intelligence' : 'Credits'} />
            <div className="mt-4 flex items-baseline gap-2">
              <span className="disp text-[72px] font-extrabold leading-none tracking-[-.05em] tabular-nums">{b.credits.balance.toLocaleString()}</span>
              <span className="text-[17px] font-semibold text-[var(--ink2)]">credits</span>
            </div>
            <p className="m-0 mt-2 max-w-[440px] text-[15px] font-medium text-[var(--ink2)]">
              {managed ? (empty ? 'Your agreement covers your campaigns. Credits add reports, rivals, mentions and plans on top.' : 'Spend them on any module below.')
                : `${b.credits.included_month.toLocaleString()} come with your plan each month.`}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {packs.map((p, n) => {
            const on = p.key === pack?.key
            return (
              <button key={p.key} type="button" onClick={() => setPick(n)} aria-pressed={on}
                className={cn('relative grid gap-1 rounded-[22px] border p-4 text-left transition-all duration-300',
                  on ? 'border-[var(--ink)] bg-[var(--bg)] shadow-[0_18px_40px_-26px_rgba(0,0,0,.5)]' : 'border-transparent bg-white/50 hover:-translate-y-0.5 hover:bg-white/80 dark:bg-white/5')}>
                <span className="flex items-center justify-between">
                  <span className={cn('grid size-6 place-items-center rounded-full border', on ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--lime)]' : 'border-[var(--line2)]')}>{on && <Check className="size-3.5" strokeWidth={3} />}</span>
                  {n === packs.length - 1 && packs.length > 1 && <span className="rounded-full bg-[var(--ink)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--lime)]">Best value</span>}
                </span>
                <span className="mt-2 flex items-baseline gap-1.5"><b className="disp text-[32px] leading-none tracking-[-.04em] tabular-nums">{p.credits.toLocaleString()}</b><span className="text-[13px] font-semibold text-[var(--mute)]">credits</span></span>
                <span className="text-[14px] font-semibold">{aed(p.price_cents)}</span>
              </button>
            )
          })}
        </div>

        {!view_only && pack && (
          <AuroraBorder strong className="w-fit rounded-full">
            <button type="button"
              onClick={async () => { try { const r = await ssApi.billing.topup(pack.key); if (r.url && r.url !== '#') window.location.href = r.url; else ssToast('Checkout opens here') } catch (e) { ssToast(e instanceof Error ? e.message : 'Could not open checkout') } }}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--ink)] px-6 text-[15px] font-semibold text-[var(--bg)] transition-transform hover:scale-[1.02] active:scale-[.98]">
              Add {pack.credits.toLocaleString()} credits · {aed(pack.price_cents)}<ArrowRight className="size-4" strokeWidth={2} />
            </button>
          </AuroraBorder>
        )}
      </div>
    </RidgeCard>
  )
}

/* ── plan (self-serve) / agreement (managed) ──────────────────────────── */

function Plan({ b }: { b: SsBilling }) {
  const p = b.plan
  return (
    <section className="grid content-between gap-5 rounded-[26px] border border-[var(--line)] bg-[var(--bg)] p-6">
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-[var(--lime)] text-[#111]"><Sparkles className="size-5" strokeWidth={1.75} /></span>
        <span className={cn('rounded-full px-3 py-1 text-[12px] font-bold', p.status === 'past_due' ? 'bg-[#ffe1e1] text-[#a1121d]' : 'bg-[var(--stage)]')}>
          {({ active: 'Active', trialing: 'Trial', past_due: 'Payment due', canceled: 'Cancelled', free: 'No plan' } as const)[p.status]}
        </span>
      </div>
      <div>
        <div className="disp text-[40px] font-bold leading-none tracking-[-.03em]">{p.label}</div>
        <div className="mt-2 text-[15px] font-semibold text-[var(--ink2)]">{p.price_cents ? `${aed(p.price_cents)} a ${p.interval === 'annual' ? 'year' : 'month'}` : ''}</div>
      </div>
      <dl className="m-0 grid grid-cols-2 gap-3">
        <Fact k="Credits a month" v={b.credits.included_month.toLocaleString()} />
        <Fact k={p.cancel_at_period_end ? 'Ends' : 'Renews'} v={day(p.renews_at)} />
      </dl>
      <div className="flex flex-wrap gap-2">
        <a href="#plans" className="inline-flex h-10 items-center rounded-full border border-[var(--line)] px-4 text-[14px] font-semibold hover:border-[var(--ink)]">Change plan</a>
        {b.can_manage_card !== false && <button type="button" onClick={async () => { const r = await ssApi.billing.portal?.().catch(() => null); if (r?.url && r.url !== '#') window.location.href = r.url }} className="inline-flex h-10 items-center rounded-full px-4 text-[14px] font-semibold text-[var(--ink2)] hover:text-[var(--ink)]">Manage in Stripe</button>}
      </div>
    </section>
  )
}

function Agreement({ b }: { b: SsBilling }) {
  return (
    <section className="grid content-between gap-5 rounded-[26px] border border-[var(--line)] bg-[var(--bg)] p-6">
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-[var(--ink)] text-[var(--lime)]"><FileText className="size-5" strokeWidth={1.75} /></span>
        <span className="rounded-full bg-[var(--stage)] px-3 py-1 text-[12px] font-bold">Active</span>
      </div>
      <div>
        <div className="disp text-[40px] font-bold leading-none tracking-[-.03em]">Managed</div>
        <div className="mt-2 text-[15px] font-semibold text-[var(--ink2)]">{b.plan.renews_at ? `Agreement to ${day(b.plan.renews_at)}` : 'Your agreement with us'}</div>
      </div>
      <ul className="m-0 grid list-none gap-2 p-0">
        {COVERED.map((c, i) => (
          <li key={c} className="flex items-center gap-2.5 text-[14px] font-semibold animate-in fade-in slide-in-from-left-1 fill-mode-both" style={{ animationDelay: `${i * 70}ms` }}>
            <span className="grid size-6 place-items-center rounded-full bg-[var(--lime)] text-[#111]"><Check className="size-3.5" strokeWidth={3} /></span>{c}
          </li>
        ))}
      </ul>
      <span className="text-[13px] font-semibold text-[var(--mute)]">Included, no credits needed</span>
    </section>
  )
}

function Fact({ k, v }: { k: string; v: string }) {
  return <div className="rounded-[16px] bg-[var(--stage)] p-3"><dt className="text-[12px] font-semibold text-[var(--mute)]">{k}</dt><dd className="m-0 mt-1 text-[17px] font-bold tabular-nums">{v || ' '}</dd></div>
}

/* ── what credits turn on: one card per module, a peek of what it gives ── */

function Turns({ b, modules, managed }: { b: SsBilling; modules: { key: string; status: string }[]; managed: boolean }) {
  const st = (k: ModuleKey) => modules.find((m) => m.key === k)?.status
  const accountOn = st('account') === 'on'
  return (
    <section className="grid gap-4">
      <div className="flex items-center gap-3"><h2 className="disp m-0 text-[24px] font-bold">What credits turn on</h2><AiBadge /></div>
      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-3">
        {KEYS.map((k, n) => {
          const Icon = ICON[k]
          const on = MONTHLY.has(k) && st(k) === 'on'
          const blocked = !on && !!NEEDS[k] && !accountOn
          const price = PRICE[k]
          const short = !on && b.credits.balance < price.first
          return (
            <li key={k} style={{ animationDelay: `${n * 60}ms` }}
              className="group relative flex min-h-[220px] flex-col gap-3 overflow-hidden rounded-[24px] border border-[var(--line)] bg-[var(--bg)] p-5 transition-all duration-500 animate-in fade-in slide-in-from-bottom-2 fill-mode-both hover:-translate-y-0.5 hover:shadow-[0_26px_60px_-36px_rgba(0,0,0,.45)]">
              <div className="flex items-center gap-3">
                <span className={cn('grid size-9 place-items-center rounded-full transition-transform duration-500 group-hover:-rotate-12', on ? 'bg-[var(--lime)] text-[#111]' : 'bg-[var(--stage)]')}><Icon className="size-[18px]" strokeWidth={1.75} /></span>
                <b className="flex-1 truncate text-[15px]">{moduleInfo(k).title}</b>
                {on ? <span className="rounded-full bg-[var(--lime)] px-2.5 py-0.5 text-[11px] font-bold text-[#111]">On</span>
                  : <span className="text-[13px] font-bold tabular-nums">{price.first}<span className="font-semibold text-[var(--mute)]"> · {price.unit}</span></span>}
              </div>
              <span className="text-[16px] font-semibold leading-snug">{PEEK_LINE[k]}</span>
              {on ? <div className="flex-1" /> : <OffPeek k={k} />}
              <Link href={blocked ? '/intelligence' : moduleInfo(k).href || '/'}
                className={cn('mt-auto inline-flex h-9 w-fit items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold transition-all duration-300 group-hover:gap-2.5',
                  on ? 'border border-[var(--line)] hover:border-[var(--ink)]' : blocked ? 'bg-[var(--ink)] text-[var(--bg)]' : short ? 'bg-[var(--stage)]' : 'bg-[var(--lime)] text-[#111]')}>
                {blocked && <Lock className="size-3.5" strokeWidth={2.2} />}
                {on ? 'Open' : blocked ? 'Needs Account Intelligence' : short ? 'Top up above to turn on' : MONTHLY.has(k) ? 'Turn on' : 'Use it'}
                <ArrowRight className="size-4" strokeWidth={2} />
              </Link>
            </li>
          )
        })}
      </ul>
      {managed && <span className="sr-only">Modules are bought with credits; your agreement is not changed.</span>}
    </section>
  )
}

/* ── plans (self-serve only) ──────────────────────────────────────────── */

function Plans({ b }: { b: SsBilling }) {
  const [iv, setIv] = React.useState<'Monthly' | 'Annual'>(b.plan.interval === 'annual' ? 'Annual' : 'Monthly')
  const annual = iv === 'Annual'
  return (
    <section id="plans" className="grid gap-4 scroll-mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="disp m-0 text-[24px] font-bold">Plans</h2>
        <div className="w-[240px]"><Segmented options={['Monthly', 'Annual']} value={iv} onChange={(v: string) => setIv(v as 'Monthly' | 'Annual')} /></div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {b.plans.map((p, n) => {
          const cur = p.key === b.plan.key
          const price = annual ? p.annual_cents / 12 : p.monthly_cents
          const card = (
            <div className={cn('grid h-full content-between gap-5 rounded-[24px] p-6', cur ? 'bg-[var(--stage)]' : 'bg-[var(--bg)]')}>
              <div className="flex items-center justify-between"><b className="text-[18px]">{p.label}</b>{cur && <span className="rounded-full bg-[var(--ink)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--bg)]">Your plan</span>}{n === 1 && !cur && <span className="rounded-full bg-[var(--lime)] px-2.5 py-0.5 text-[11px] font-bold text-[#111]">Most chosen</span>}</div>
              <div><span className="disp text-[40px] font-extrabold leading-none tracking-[-.04em] tabular-nums">{aed(price)}</span><span className="text-[14px] font-semibold text-[var(--mute)]"> a month</span>
                {annual && <div className="mt-1 text-[13px] font-semibold text-[var(--ink2)]">{aed(p.annual_cents)} a year, two months free</div>}</div>
              <div className="flex items-center gap-2 text-[15px] font-semibold"><Sparkles className="size-4" strokeWidth={2} />{p.credits_month.toLocaleString()} credits a month</div>
              {cur ? <span className="text-[13px] font-semibold text-[var(--mute)]">Renews {day(b.plan.renews_at)}</span> : (
                <button type="button" onClick={async () => { try { const r = await ssApi.billing.checkoutPlan(p.key, annual ? 'annual' : 'monthly'); if (r.url && r.url !== '#') window.location.href = r.url; else ssToast('Checkout opens here') } catch (e) { ssToast(e instanceof Error ? e.message : 'Could not open checkout') } }}
                  className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-[14px] font-semibold text-[var(--bg)] transition-transform hover:scale-[1.02]">
                  Switch to {p.label}<ArrowRight className="size-4" strokeWidth={2} /></button>
              )}
            </div>
          )
          return <div key={p.key} className={cn('rounded-[24px] border', cur ? 'border-[var(--ink)]' : 'border-[var(--line)]')}>{card}</div>
        })}
      </div>
    </section>
  )
}

/* ── usage this month ─────────────────────────────────────────────────── */

function Usage({ b }: { b: SsBilling }) {
  const rows = b.usage.filter((u) => u.credits > 0).sort((x, y) => y.credits - x.credits)
  const max = Math.max(1, ...rows.map((r) => r.credits))
  const total = rows.reduce((s, r) => s + r.credits, 0)
  return (
    <section className="grid content-start gap-4 rounded-[26px] border border-[var(--line)] bg-[var(--bg)] p-6">
      <div className="flex items-baseline justify-between"><h2 className="disp m-0 text-[22px] font-bold">This month</h2><span className="text-[14px] font-semibold tabular-nums text-[var(--mute)]">{total.toLocaleString()} credits used</span></div>
      <ul className="m-0 grid list-none gap-3 p-0">
        {rows.map((r, i) => {
          const Icon = r.module !== 'other' ? ICON[r.module] : Sparkles
          return (
            <li key={r.module} className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-3">
              <span className="grid size-7 place-items-center rounded-full bg-[var(--stage)]"><Icon className="size-3.5" strokeWidth={1.75} /></span>
              <span className="grid gap-1"><span className="truncate text-[13px] font-semibold">{r.label}</span>
                <span className="h-2 overflow-hidden rounded-full bg-[var(--stage)]"><span className="block h-full rounded-full bg-[var(--lime)] transition-[width] duration-700" style={{ width: `${(r.credits / max) * 100}%`, transitionDelay: `${i * 60}ms` }} /></span></span>
              <b className="text-[14px] tabular-nums">{r.credits}</b>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/* ── invoices + card ──────────────────────────────────────────────────── */

function Invoices({ list, loading, card }: { list: HubInvoice[]; loading?: boolean; card?: SsBilling['payment_method'] }) {
  const [n, setN] = React.useState(6)
  return (
    <section className="grid content-start gap-4 rounded-[26px] border border-[var(--line)] bg-[var(--bg)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="disp m-0 text-[22px] font-bold">Invoices</h2>
        {card && <span className="inline-flex items-center gap-2 rounded-full bg-[var(--stage)] px-3 py-1.5 text-[13px] font-semibold"><CreditCard className="size-4" strokeWidth={1.75} />{card.brand.toUpperCase()} ···· {card.last4}</span>}
      </div>
      {loading ? <div className="grid gap-2">{[0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse rounded-[14px] bg-[var(--stage)]" />)}</div>
        : !list.length ? <p className="m-0 rounded-[18px] bg-[var(--stage)] p-6 text-center text-[14px] font-semibold text-[var(--mute)]">Your invoices and receipts appear here.</p> : (
          <ul className="m-0 grid list-none gap-1 p-0">
            {list.slice(0, n).map((v) => (
              <li key={v.key} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 rounded-[14px] px-3 py-3 transition-colors hover:bg-[var(--stage)]">
                <span className="min-w-0"><b className="block truncate text-[14px]">{v.what}</b><span className="text-[12px] text-[var(--mute)]">{day(v.dateIso)}</span></span>
                <span className={cn('rounded-full px-2.5 py-0.5 text-[11px] font-bold', v.status === 'paid' ? 'bg-[var(--lime)] text-[#111]' : v.status === 'overdue' ? 'bg-[#ffe1e1] text-[#a1121d]' : 'bg-[var(--stage)]')}>{v.status[0].toUpperCase() + v.status.slice(1)}</span>
                <span className="flex items-center gap-3"><b className="text-[14px] tabular-nums">{v.gross != null ? `${v.currency === 'AED' ? '⃃' : v.currency + ' '}${v.gross.toLocaleString()}` : ''}</b>
                  {(v.fileUrl || v.viewUrl) && <a href={v.fileUrl || v.viewUrl!} target="_blank" rel="noreferrer" aria-label="Download" className="grid size-8 place-items-center rounded-full hover:bg-[var(--bg)]"><Download className="size-4" strokeWidth={1.75} /></a>}</span>
              </li>
            ))}
          </ul>
        )}
      {list.length > n && <button type="button" onClick={() => setN((x) => x + 6)} className="mx-auto h-10 rounded-full border border-[var(--line)] px-5 text-[14px] font-semibold hover:border-[var(--ink)]">Show more</button>}
    </section>
  )
}

function Skeletons() {
  return <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]"><div className="h-[380px] animate-pulse rounded-[26px] bg-[var(--stage)]" /><div className="h-[380px] animate-pulse rounded-[26px] bg-[var(--stage)]" /></div>
}

/** Review samples so the invoices list is seen with rows. Never used outside the preview. */
export const SAMPLE_INVOICES = (managed: boolean): HubInvoice[] => managed ? [
  { key: 'm1', what: 'Ramadan 2027 campaign', dateIso: '2026-12-01', gross: 48300, currency: 'AED', status: 'sent', fileUrl: '#', viewUrl: null },
  { key: 'm2', what: 'National Day 2026 campaign', dateIso: '2026-11-04', gross: 31500, currency: 'AED', status: 'paid', fileUrl: '#', viewUrl: null },
  { key: 'm3', what: 'Agreement, October to December', dateIso: '2026-10-01', gross: 12600, currency: 'AED', status: 'paid', fileUrl: '#', viewUrl: null },
] : [
  { key: 's1', what: 'Growth plan, December', dateIso: '2026-12-10', gross: 3675, currency: 'AED', status: 'paid', fileUrl: '#', viewUrl: null },
  { key: 's2', what: '500 credits', dateIso: '2026-11-22', gross: 524, currency: 'AED', status: 'paid', fileUrl: '#', viewUrl: null },
  { key: 's3', what: 'Growth plan, November', dateIso: '2026-11-10', gross: 3675, currency: 'AED', status: 'paid', fileUrl: '#', viewUrl: null },
]
