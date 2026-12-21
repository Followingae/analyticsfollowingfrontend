'use client'

/**
 * Billing: one screen, numbers first, almost no sentences (benchmark: a fintech overview bento).
 * Row 1: credits balance (white, huge number, Top up + Change plan, round arrow) and the plan card
 *        (MetalForge lime ridge: next payment or the agreement, two small tiles).
 * Row 2: credits spent (ring), modules (on, or their price), invoices (a short list).
 * Top up opens the shared top-up panel; Change plan opens the plans panel. Managed: no plan switching.
 */
import { BARTER_COUNT, PAID_FEE } from '@/services/pricesApi'
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, ArrowUpRight, Check, CreditCard, ExternalLink, Lock, Pause, Play, Receipt, Download, Eye, EyeOff, FileText, Plus, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CodeBox } from '@/components/credits/CodeBox'
import { ssApi, type ModuleKey, type SsBilling } from '@/services/ssApi'
import { useViewOnly } from '@/lib/viewOnly'
import { moduleInfo } from '@/components/ss/catalogue'
import { AuroraBorder, RidgeCard, Segmented, ssToast } from '@/components/ss/mf'
import { ICON, NEEDS, OffPeek, PEEK_LINE, PRICE, TopUpPanel, useIntel } from '@/components/brand/HomeIntel'
import { ssFont } from '@/components/ss/ui'
import '@/components/ss/ss.css'

const KEYS: ModuleKey[] = ['account', 'mentions', 'competitors', 'planner', 'match', 'briefs']
const MONTHLY = new Set<ModuleKey>(['account', 'mentions', 'competitors'])
const TONES: Record<string, string> = { account: '#3e63dd', mentions: '#e0559c', competitors: '#12a594', planner: '#f76b15', match: '#8e4ec6', briefs: '#ffb224', other: '#a3a3a3' }
const aed = (cents: number) => `⃃ ${Math.round(cents / 100).toLocaleString()}`
const day = (iso?: string | null, y = true) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(y ? { year: 'numeric' as const } : {}) }) : '')
const CARD = 'rounded-[28px] border border-[var(--line)] bg-[var(--bg)]'

export interface HubInvoice { key: string; what: string; dateIso: string; gross: number | null; currency: string; status: string; fileUrl: string | null; viewUrl: string | null }

export function BillingHub({ managed, invoices = [], invoicesLoading, hideTitle }: { managed: boolean; invoices?: HubInvoice[]; invoicesLoading?: boolean; hideTitle?: boolean }) {
  const q = useQuery({ queryKey: ['ss', 'billing'], queryFn: ssApi.billing.get, staleTime: 60_000 })
  const intel = useIntel()
  const [topup, setTopup] = React.useState(false)
  const [plans, setPlans] = React.useState(false)
  const b = q.data
  const more = () => (b?.needs_plan ? setPlans(true) : setTopup(true))
  return (
    <div className={cn(ssFont, 'ss mx-auto grid w-full max-w-[1240px] gap-4 p-4 sm:p-6')}>
      {!hideTitle && <h1 className="disp m-0 mb-1 text-[32px] font-bold tracking-[-.03em]">Billing</h1>}
      {!b ? <Skeletons /> : (
        <>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <Balance b={b} managed={managed} onTopup={more} onPlans={() => setPlans(true)} />
            <PlanCard b={b} managed={managed} />
          </div>
          {!managed && b.plans.length > 0 && <PlansRow b={b} />}
          {!b.needs_plan && <Upsell b={b} modules={intel.ov?.modules || []} />}
          <section className={cn(CARD, 'p-6 sm:p-7')}><CodeBox onCredits={() => window.location.reload()} /></section>
          <div className="grid gap-4 md:grid-cols-2">
            <Spent b={b} onTopup={more} />
            <Invoices list={invoices} loading={invoicesLoading} />
          </div>
          <Payment b={b} managed={managed} refetch={() => q.refetch()} onTopup={more} onPlans={() => setPlans(true)} />
          <p className="m-0 px-1 text-[12.5px] text-[var(--mute)]">{!managed && 'Plan credits carry over for one month. '}Top-up credits last 12 months from the day you buy them.</p>
        </>
      )}
      {topup && <TopUpPanel i={intel} onClose={() => setTopup(false)} />}
      {plans && !managed && b && <PlansPanel b={b} onClose={() => setPlans(false)} />}
    </div>
  )
}

function Balance({ b, managed, onTopup, onPlans }: { b: SsBilling; managed: boolean; onTopup: () => void; onPlans: () => void }) {
  const { view_only } = useViewOnly()
  const [hide, setHide] = React.useState(false)
  return (
    <section className={cn(CARD, 'relative grid min-h-[270px] content-between gap-6 p-6 sm:p-7')}>
      <div className="flex items-start justify-between gap-4">
        <span className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--stage)] pl-1.5 pr-4 text-[13px] font-semibold">
          <span className="grid size-6 place-items-center rounded-full bg-[var(--lime)] text-[#111]"><Sparkles className="size-3.5" strokeWidth={2} /></span>Credits
        </span>
        <span className="text-right"><span className="block text-[12px] font-medium text-[var(--mute)]">Plan</span><b className="text-[15px]">{managed ? 'Managed' : b.plan.label}</b></span>
      </div>
      <div>
        <span className="text-[13px] font-medium text-[var(--mute)]">Balance</span>
        <div className="flex items-center gap-3">
          <span className="disp text-[68px] font-semibold leading-none tracking-[-.05em] tabular-nums">{hide ? '••••' : b.credits.balance.toLocaleString()}</span>
          <button type="button" onClick={() => setHide((h) => !h)} aria-label={hide ? 'Show balance' : 'Hide balance'} className="grid size-9 place-items-center rounded-full bg-[var(--stage)] text-[var(--ink2)] hover:text-[var(--ink)]">
            {hide ? <EyeOff className="size-4" strokeWidth={1.75} /> : <Eye className="size-4" strokeWidth={1.75} />}
          </button>
        </div>
      </div>
      {!view_only && (
        <div className="flex flex-wrap items-center gap-2 pr-20">
          <button type="button" onClick={onTopup} style={{ background: '#1f3a0e', color: '#e9f9a6' }} className="inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold transition-transform hover:scale-[1.02]">
            <Plus className="size-4" strokeWidth={2.2} />{b.needs_plan ? 'Choose a plan' : 'Top up'}
          </button>
          {!managed && !b.needs_plan && (
            <button type="button" onClick={onPlans} className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--ink)] px-5 text-[14px] font-semibold transition-colors hover:bg-[var(--stage)]">Change plan</button>
          )}
        </div>
      )}
      {!view_only && (
        <div className="absolute bottom-6 right-6">
          <AuroraBorder strong className="rounded-full">
            <button type="button" onClick={onTopup} aria-label={b.needs_plan ? 'Choose a plan' : 'Top up'} className="group grid size-16 place-items-center rounded-full bg-[var(--lime)] text-[#111]">
              <ArrowUpRight className="size-7 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.75} />
            </button>
          </AuroraBorder>
        </div>
      )}
    </section>
  )
}

function PlanCard({ b, managed }: { b: SsBilling; managed: boolean }) {
  const p = b.plan
  return (
    <RidgeCard lime className="h-full min-h-[270px]">
      <div className="relative grid h-full content-between gap-5 overflow-hidden p-6 sm:p-7">
        <svg viewBox="0 0 24 24" className="pointer-events-none absolute -right-6 -top-6 size-44 text-white/40 dark:text-white/10" aria-hidden><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" fill="currentColor" /></svg>
        <span className="relative inline-flex h-10 w-fit items-center gap-2 rounded-full bg-[#1f3a0e] pl-4 pr-1.5 text-[13px] font-bold uppercase tracking-[.08em] text-[#e9f9a6]">
          {managed ? 'Managed' : p.label}
          <span className="grid size-7 place-items-center rounded-full bg-[#e9f9a6] text-[#1f3a0e]"><Sparkles className="size-3.5" strokeWidth={2.2} /></span>
        </span>
        <div className="relative">
          <span className="text-[13px] font-medium text-[#1f3a0e]/70 dark:text-[var(--ink2)]">{managed ? (p.renews_at ? 'Agreement until' : 'Looked after by our team') : p.status === 'free' ? 'Plans from' : p.cancel_at_period_end ? 'Ends on' : 'Next payment'}</span>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <span className="disp text-[28px] font-semibold leading-none tracking-[-.03em] tabular-nums">{managed ? (p.renews_at ? day(p.renews_at) : '') : p.price_cents ? aed(p.price_cents) : b.plans[0] ? aed(b.plans[0].monthly_cents) : ''}</span>
            {!managed && p.renews_at && <span className="rounded-full bg-white/70 px-3 py-1 text-[12px] font-bold dark:bg-white/10">{day(p.renews_at, false)}</span>}
          </div>
        </div>
        <div className="relative grid grid-cols-2 gap-3">
          {managed ? (<>
            <Mini icon={<Check className="size-4" strokeWidth={2.4} />} k="Campaigns" v="Included" />
            <Mini icon={<Check className="size-4" strokeWidth={2.4} />} k="Payouts" v="Included" />
          </>) : (<>
            <Mini icon={<Sparkles className="size-4" strokeWidth={2} />} k="Credits a month" v={b.credits.included_month.toLocaleString()} />
            <Mini icon={<CreditCard className="size-4" strokeWidth={2} />} k="Card" v={b.payment_method ? `•••• ${b.payment_method.last4}` : 'None'} />
          </>)}
        </div>
      </div>
    </RidgeCard>
  )
}

function Mini({ icon, k, v }: { icon: React.ReactNode; k: string; v: string }) {
  return (
    <div className="rounded-[18px] bg-white/55 p-3.5 backdrop-blur-sm dark:bg-white/5">
      <span className="text-[12px] font-medium text-[#1f3a0e]/70 dark:text-[var(--mute)]">{k}</span>
      <div className="mt-1 flex items-center gap-2 text-[17px] font-semibold tabular-nums">{icon}{v}</div>
    </div>
  )
}

function Spent({ b, onTopup }: { b: SsBilling; onTopup: () => void }) {
  const rows = b.usage.filter((u) => u.credits > 0).sort((x, y) => y.credits - x.credits)
  const total = rows.reduce((s, r) => s + r.credits, 0)
  const R = 62, C = 2 * Math.PI * R
  let at = 0
  const [shown, setShown] = React.useState(false)
  React.useEffect(() => { const t = setTimeout(() => setShown(true), 80); return () => clearTimeout(t) }, [])
  return (
    <section className={cn(CARD, 'grid content-between gap-4 p-6')}>
      <Head icon={<Sparkles className="size-4" strokeWidth={1.75} />} title="Spent" chip={new Date().toLocaleDateString('en-GB', { month: 'long' })} />
      <div className="relative mx-auto grid size-[168px] place-items-center">
        <svg viewBox="0 0 160 160" className="absolute inset-0 -rotate-90">
          <circle cx="80" cy="80" r={R} fill="none" stroke="var(--stage)" strokeWidth="14" />
          {rows.map((r) => {
            const len = total ? (r.credits / total) * C : 0
            const el = <circle key={r.module} cx="80" cy="80" r={R} fill="none" stroke={TONES[r.module] || TONES.other} strokeWidth="14" strokeLinecap="round"
              strokeDasharray={`${shown ? Math.max(len - 6, 0) : 0} ${C}`} strokeDashoffset={-at} style={{ transition: 'stroke-dasharray 900ms cubic-bezier(.2,.8,.2,1)' }} />
            at += len
            return el
          })}
        </svg>
        <span className="text-center"><b className="disp block text-[30px] leading-none tracking-[-.03em] tabular-nums">{total.toLocaleString()}</b><span className="text-[12px] font-medium text-[var(--mute)]">credits</span></span>
      </div>
      {rows.length ? (
        <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-1.5 p-0">
          {rows.slice(0, 6).map((r) => (
            <li key={r.module} className="flex min-w-0 items-center gap-2 text-[12px] font-medium">
              <span className="size-2 shrink-0 rounded-full" style={{ background: TONES[r.module] || TONES.other }} /><span className="truncate">{r.label}</span><b className="ml-auto tabular-nums">{r.credits}</b>
            </li>
          ))}
        </ul>
      ) : (
        <button type="button" onClick={onTopup} className="mx-auto inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--line)] px-4 text-[13px] font-semibold hover:border-[var(--ink)]"><Plus className="size-3.5" strokeWidth={2.2} />{b.needs_plan ? 'Choose a plan' : 'Top up to start'}</button>
      )}
    </section>
  )
}

function Modules({ modules }: { modules: { key: string; status: string; free?: boolean }[] }) {
  const st = (k: ModuleKey) => modules.find((m) => m.key === k)?.status
  return (
    <section className={cn(CARD, 'grid content-start gap-3 p-6')}>
      <Head icon={<Sparkles className="size-4" strokeWidth={1.75} />} title="Modules" />
      <ul className="m-0 grid list-none gap-1 p-0">
        {KEYS.map((k) => {
          const Icon = ICON[k]
          const on = MONTHLY.has(k) && st(k) === 'on'
          return (
            <li key={k}>
              <a href={moduleInfo(k).href || '#'} className="group flex items-center gap-3 rounded-[16px] px-2 py-2 transition-colors hover:bg-[var(--stage)]">
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[var(--line)] transition-transform duration-300 group-hover:-rotate-12" style={on ? { background: TONES[k], borderColor: TONES[k], color: '#fff' } : undefined}><Icon className="size-4" strokeWidth={1.75} /></span>
                <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{moduleInfo(k).title}</span>
                {on ? <span className="rounded-full bg-[var(--lime)] px-2.5 py-0.5 text-[11px] font-bold text-[#111]">On</span>
                  : <span className="inline-flex items-center gap-1 text-[13px] font-semibold tabular-nums text-[var(--mute)]"><Sparkles className="size-3" strokeWidth={2} />{PRICE[k].first}</span>}
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function Invoices({ list, loading }: { list: HubInvoice[]; loading?: boolean }) {
  return (
    <section className={cn(CARD, 'grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3 overflow-hidden p-6')}>
      <Head icon={<FileText className="size-4" strokeWidth={1.75} />} title="Invoices" />
      {loading ? <div className="grid gap-2">{[0, 1, 2].map((i) => <div key={i} className="h-14 animate-pulse rounded-[16px] bg-[var(--stage)]" />)}</div>
        : !list.length ? <div className="grid h-[180px] place-items-center rounded-[20px] bg-[var(--stage)]"><span className="text-[14px] text-[var(--mute)]">Your invoices appear here after your first payment</span></div> : (
          <ul className="m-0 grid min-w-0 grid-cols-[minmax(0,1fr)] list-none gap-1 p-0">
            {list.slice(0, 5).map((v, i) => (
              <li key={v.key} className={cn('flex items-center gap-3 rounded-[18px] px-2 py-2.5', v.status !== 'paid' && 'bg-[#fff3ea] dark:bg-[#2a1e14]')}>
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--bg)]"><FileText className="size-4" strokeWidth={1.75} /></span>
                <span className="min-w-0 flex-1"><b className="block truncate text-[14px]">{v.what}</b>
                  <span className={cn('text-[12px]', v.status === 'paid' ? 'text-[var(--mute)]' : 'font-semibold text-[#d9480f]')}>{v.status === 'paid' ? day(v.dateIso) : v.status === 'overdue' ? 'Overdue' : 'Due'}</span></span>
                <b className="shrink-0 text-[14px] tabular-nums">{v.gross != null ? `${v.currency === 'AED' ? '⃃' : v.currency + ' '}${v.gross.toLocaleString()}` : ''}</b>
                {(v.fileUrl || v.viewUrl) && <a href={v.fileUrl || v.viewUrl!} target="_blank" rel="noreferrer" aria-label="Download" className="grid size-8 shrink-0 place-items-center rounded-full text-[var(--ink2)] hover:bg-[var(--stage)]"><Download className="size-4" strokeWidth={1.75} /></a>}
              </li>
            ))}
          </ul>
        )}
    </section>
  )
}

function Head({ icon, title, chip }: { icon: React.ReactNode; title: string; chip?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-10 place-items-center rounded-full border border-[var(--line)]">{icon}</span>
      <b className="flex-1 text-[17px]">{title}</b>
      {chip && <span className="rounded-full border border-[var(--line)] px-3.5 py-1.5 text-[13px] font-semibold">{chip}</span>}
    </div>
  )
}

function PlansPanel({ b, onClose }: { b: SsBilling; onClose: () => void }) {
  React.useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onClose])
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Plans">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/45 backdrop-blur-[3px] animate-in fade-in" />
      <div className={cn(ssFont, 'ss relative w-full max-w-[880px] rounded-[30px] border border-[var(--line)] bg-[var(--bg)] p-5 shadow-[0_40px_120px_-40px_rgba(0,0,0,.6)] animate-in fade-in zoom-in-95 duration-300 sm:p-6')}>
        <div className="mb-3 flex justify-end"><button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full text-[18px] text-[var(--mute)] transition-transform hover:rotate-90 hover:bg-[var(--stage)]">×</button></div>
        <PlanGrid b={b} title={<b className="disp text-[26px] tracking-[-.03em]">{b.needs_plan ? 'Choose a plan' : 'Change plan'}</b>} />
      </div>
    </div>
  )
}

const BARTER: Record<string, string> = { starter: 'Micro creators', growth: 'Up to mid-tier', pro: 'Every creator size' }

function PlansRow({ b }: { b: SsBilling }) {
  return (
    <section className={cn(CARD, 'p-5 sm:p-6')}>
      <PlanGrid b={b} title={<Head icon={<Sparkles className="size-4" />} title="Plans" />} />
      <a href="?view=plans" className="mt-4 inline-flex items-center gap-2 text-[14px] font-semibold underline-offset-4 hover:underline">Compare every plan in full<ArrowRight className="size-4" /></a>
    </section>
  )
}

function PlanGrid({ b, title }: { b: SsBilling; title: React.ReactNode }) {
  const [iv, setIv] = React.useState<'Monthly' | 'Annual'>(b.plan.interval === 'annual' ? 'Annual' : 'Monthly')
  const annual = iv === 'Annual'
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">{title}<Segmented options={['Monthly', 'Annual']} value={iv} onChange={(v: string) => setIv(v as 'Monthly' | 'Annual')} /></div>
      <div className="grid gap-3 md:grid-cols-3">
        {b.plans.map((p) => {
          const cur = p.key === b.plan.key
          const price = annual ? p.annual_cents / 12 : p.monthly_cents
          return (
            <div key={p.key} className={cn('grid content-between gap-5 rounded-[24px] p-5', cur ? 'bg-[var(--lime)] text-[#111]' : 'border border-[var(--line)]')}>
              <div className="flex items-center justify-between"><b className="text-[16px]">{p.label}</b>{cur ? <span className="inline-flex items-center gap-1 text-[12px] font-bold"><Check className="size-4" strokeWidth={2.6} />Current</span> : p.key === 'growth' ? <span className="rounded-full bg-[var(--stage)] px-2.5 py-1 text-[11px] font-bold">Popular</span> : null}</div>
              <div><span className="disp text-[34px] font-semibold leading-none tracking-[-.035em] tabular-nums">{aed(price)}</span><span className={cn('text-[13px] font-semibold', cur ? 'text-[#111]/60' : 'text-[var(--mute)]')}> /mo</span></div>
              <ul className="m-0 grid list-none gap-2 p-0 text-[14px] font-semibold">
                <li className="flex items-center gap-2"><Sparkles className="size-4 shrink-0" strokeWidth={2} />{p.credits_month.toLocaleString()} credits a month</li>
                <li className="flex items-center gap-2"><Check className="size-4 shrink-0" strokeWidth={2.4} />Up to {BARTER_COUNT[p.key]} barter creators a month: {BARTER[p.key].toLowerCase()}</li>
                <li className="flex items-center gap-2"><Check className="size-4 shrink-0" strokeWidth={2.4} />{PAID_FEE[p.key]} fee on paid creators</li>
                <li className="flex items-center gap-2"><Check className="size-4 shrink-0" strokeWidth={2.4} />Paid: any creator</li>
              </ul>
              {cur ? <span className="h-10" /> : (
                <button type="button" onClick={async () => { try { const r = await ssApi.billing.checkoutPlan(p.key, annual ? 'annual' : 'monthly'); if (r.url && r.url !== '#') window.location.href = r.url; else ssToast('Opens secure checkout') } catch (e) { ssToast(e instanceof Error ? e.message : 'Could not open checkout') } }}
                  className="inline-flex h-10 items-center justify-center rounded-full bg-[var(--ink)] text-[14px] font-semibold text-[var(--bg)] transition-transform hover:scale-[1.02]">{b.plan.key && b.plans.some((x) => x.key === b.plan.key) ? 'Switch' : 'Choose'}</button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Skeletons() {
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">{[0, 1].map((i) => <div key={i} className="h-[270px] animate-pulse rounded-[28px] bg-[var(--stage)]" />)}</div>
      <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-[300px] animate-pulse rounded-[28px] bg-[var(--stage)]" />)}</div>
    </div>
  )
}

/** Review samples so the invoices list is seen with rows. Never used outside the preview. */
export const SAMPLE_INVOICES = (managed: boolean): HubInvoice[] => managed ? [
  { key: 'm1', what: 'Ramadan 2027 campaign', dateIso: '2026-12-01', gross: 48300, currency: 'AED', status: 'sent', fileUrl: '#', viewUrl: null },
  { key: 'm2', what: 'National Day 2026', dateIso: '2026-11-04', gross: 31500, currency: 'AED', status: 'paid', fileUrl: '#', viewUrl: null },
  { key: 'm3', what: 'Agreement, Q4', dateIso: '2026-10-01', gross: 12600, currency: 'AED', status: 'paid', fileUrl: '#', viewUrl: null },
] : [
  { key: 's1', what: 'Growth, December', dateIso: '2026-12-10', gross: 3675, currency: 'AED', status: 'paid', fileUrl: '#', viewUrl: null },
  { key: 's2', what: '500 credits', dateIso: '2026-11-22', gross: 524, currency: 'AED', status: 'paid', fileUrl: '#', viewUrl: null },
  { key: 's3', what: 'Growth, November', dateIso: '2026-11-10', gross: 3675, currency: 'AED', status: 'paid', fileUrl: '#', viewUrl: null },
]

/* ── upsell: what credits buy + packs, bought right here ─────────────── */

function Upsell({ b, modules }: { b: SsBilling; modules: { key: string; status: string; free?: boolean }[] }) {
  const { view_only } = useViewOnly()
  const packs = b.topups
  const [pick, setPick] = React.useState(Math.max(0, packs.length - 1))
  const [k, setK] = React.useState<ModuleKey>('account')
  const pack = packs[pick]
  const st = (m: ModuleKey) => modules.find((x) => x.key === m)?.status
  const freeOf = (m: ModuleKey) => !!modules.find((x) => x.key === m)?.free
  const accountOn = st('account') === 'on'
  const buy = async () => {
    if (!pack) return
    try { const r = await ssApi.billing.topup(pack.key); if (r.url && r.url !== '#') window.location.href = r.url; else ssToast('Opens secure checkout') } catch (e) { ssToast(e instanceof Error ? e.message : 'Could not open checkout') }
  }
  const Icon = ICON[k]
  return (
    <section className={cn(CARD, 'grid gap-5 overflow-hidden p-6 sm:p-7 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]')}>
      <div className="grid min-w-0 content-start gap-4">
        <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-[var(--lime)] text-[#111]"><Sparkles className="size-4" strokeWidth={2} /></span><b className="disp text-[22px]">What credits unlock</b></div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {KEYS.map((m) => {
            const I = ICON[m]; const on = MONTHLY.has(m) && st(m) === 'on'
            return (
              <button key={m} type="button" onMouseEnter={() => setK(m)} onFocus={() => setK(m)} onClick={() => setK(m)}
                className={cn('relative grid justify-items-center gap-1.5 rounded-[18px] border p-3 transition-all duration-300', k === m ? 'border-[var(--ink)] bg-[var(--stage)] -translate-y-0.5' : 'border-[var(--line)] hover:bg-[var(--stage)]')}>
                <span className="grid size-9 place-items-center rounded-full text-white" style={{ background: TONES[m] }}><I className="size-4" strokeWidth={1.9} /></span>
                <span className="text-[12px] font-bold tabular-nums">{freeOf(m) ? 'Free' : on ? 'On' : PRICE[m].first}</span>
                {on && <span className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-[var(--lime)] text-[#111]"><Check className="size-2.5" strokeWidth={3.5} /></span>}
              </button>
            )
          })}
        </div>
        <div key={k} className="grid min-h-[150px] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-4 rounded-[22px] bg-[var(--stage)] p-4 animate-in fade-in slide-in-from-bottom-1 duration-300">
          <div className="grid min-w-0 gap-2">
            <span className="flex items-center gap-2"><Icon className="size-4" strokeWidth={1.9} style={{ color: TONES[k] }} /><b className="truncate text-[14px]">{moduleInfo(k).title}</b></span>
            <span className="text-[16px] font-semibold leading-snug">{PEEK_LINE[k]}</span>
            <span className="text-[13px] font-semibold tabular-nums text-[var(--mute)]">{freeOf(k) ? 'Free for you' : `${PRICE[k].first} credits ${PRICE[k].unit}`}</span>
            {NEEDS[k] && !accountOn && <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold"><Lock className="size-3" strokeWidth={2.2} />With Account Intelligence</span>}
          </div>
          <div className="min-w-0"><OffPeek k={k} /></div>
        </div>
      </div>
      <div className="grid min-w-0 content-between gap-4 rounded-[24px] bg-[var(--lime)] p-5 text-[#111]">
        <div className="grid grid-cols-3 gap-2">
          {packs.map((p, n) => {
            const on = n === pick
            return (
              <button key={p.key} type="button" onClick={() => setPick(n)} aria-pressed={on}
                className={cn('relative grid gap-1 rounded-[18px] p-3.5 text-left transition-all duration-300', on ? 'bg-white shadow-[0_18px_40px_-24px_rgba(0,0,0,.45)]' : 'bg-white/45 hover:bg-white/70')}>
                {n === packs.length - 1 && packs.length > 1 && <span className="absolute right-2.5 top-2.5 rounded-full bg-[#111] px-2 py-0.5 text-[10px] font-bold text-[var(--lime)]">Best value</span>}
                <span className={cn('grid size-5 place-items-center rounded-full border', on ? 'border-[#111] bg-[#111] text-[var(--lime)]' : 'border-[#111]/30')}>{on && <Check className="size-3" strokeWidth={3} />}</span>
                <b className="disp mt-2 text-[26px] leading-none tracking-[-.04em] tabular-nums">{p.credits.toLocaleString()}</b>
                <span className="text-[12px] font-semibold text-[#111]/60">credits</span>
                <span className="text-[15px] font-bold">{aed(p.price_cents)}</span>
              </button>
            )
          })}
        </div>
        {pack && <div className="flex items-center justify-between gap-2 text-[13px] font-semibold text-[#111]/70"><span>⃃{(pack.price_cents / 100 / pack.credits).toFixed(2)} a credit</span></div>}
        {!view_only && pack && (
          <button type="button" onClick={buy} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#111] px-6 text-[15px] font-semibold text-[var(--lime)] transition-transform hover:scale-[1.02] active:scale-[.98]">
            Buy {pack.credits.toLocaleString()} credits · {aed(pack.price_cents)}<ArrowRight className="size-4" strokeWidth={2} />
          </button>
        )}
      </div>
    </section>
  )
}

/* ── payment + subscription management (Stripe) ──────────────────────── */

function Payment({ b, managed, refetch, onTopup, onPlans }: { b: SsBilling; managed: boolean; refetch: () => void; onTopup: () => void; onPlans: () => void }) {
  const { view_only } = useViewOnly()
  const [busy, setBusy] = React.useState<string | null>(null)
  const [confirm, setConfirm] = React.useState(false)
  const pm = b.payment_method
  const canPortal = b.can_manage_card !== false && (!!pm || !managed)
  const portal = async () => {
    setBusy('portal')
    try { const r = await ssApi.billing.portal(); if (r.url && r.url !== '#') window.location.href = r.url; else ssToast('Opens your secure Stripe page') } catch (e) { ssToast(e instanceof Error ? e.message : 'Could not open Stripe') } finally { setBusy(null) }
  }
  const cancel = async () => {
    setBusy('cancel')
    try { await ssApi.billing.cancel(); ssToast(`Cancelled. Your plan works until ${day(b.plan.renews_at)}.`); setConfirm(false); refetch() } catch (e) { ssToast(e instanceof Error ? e.message : 'Could not cancel') } finally { setBusy(null) }
  }
  const resume = async () => {
    setBusy('resume')
    try { await ssApi.billing.resume(); ssToast('Your plan carries on.'); refetch() } catch (e) { ssToast(e instanceof Error ? e.message : 'Could not resume') } finally { setBusy(null) }
  }
  const btn = 'inline-flex h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-[14px] font-semibold transition-colors hover:border-[var(--ink)] disabled:opacity-50'
  return (
    <section className={cn('grid gap-4', !managed && b.plan.status !== 'free' && 'lg:grid-cols-2')}>
      <div className={cn(CARD, 'grid gap-5 p-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center')}>
        <div className="relative h-[150px] w-[240px] overflow-hidden rounded-[20px] bg-[#141414] p-5 text-white shadow-[0_24px_50px_-28px_rgba(0,0,0,.7)]">
          <span className="absolute -right-10 -top-10 size-36 rounded-full bg-[var(--lime)]/25 blur-2xl" />
          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-center justify-between"><span className="h-6 w-8 rounded-[5px] bg-gradient-to-br from-[#e8d38a] to-[#b89a4a]" /><b className="text-[13px] tracking-[.12em]">{pm ? pm.brand.toUpperCase() : 'CARD'}</b></div>
            <div><div className="whitespace-nowrap font-mono text-[15px] tracking-[.12em]">•••• •••• •••• {pm ? pm.last4 : '••••'}</div><div className="mt-1 text-[11px] text-white/60">{pm ? `Expires ${pm.exp}` : 'No card yet'}</div></div>
          </div>
        </div>
        <div className="grid min-w-0 gap-3">
          <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full border border-[var(--line)]"><CreditCard className="size-4" strokeWidth={1.75} /></span><b className="text-[17px]">Payment method</b></div>
          {!view_only && (
            <div className="flex flex-wrap gap-2">
              {pm ? <button type="button" disabled={busy === 'portal'} onClick={portal} className={btn}><CreditCard className="size-4" strokeWidth={1.75} />Update card</button>
                : <button type="button" onClick={canPortal ? portal : onTopup} className={btn}><CreditCard className="size-4" strokeWidth={1.75} />Add card</button>}
              {canPortal && <button type="button" disabled={busy === 'portal'} onClick={portal} className={btn}><Receipt className="size-4" strokeWidth={1.75} />Billing details</button>}
            </div>
          )}
        </div>
      </div>
      {!managed && b.plan.status !== 'free' && (
        <div className={cn(CARD, 'grid content-between gap-4 p-6')}>
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full border border-[var(--line)]"><Sparkles className="size-4" strokeWidth={1.75} /></span>
            <b className="flex-1 text-[17px]">Subscription</b>
            <span className={cn('rounded-full px-3 py-1 text-[12px] font-bold', b.plan.cancel_at_period_end ? 'bg-[#fff3ea] text-[#d9480f]' : 'bg-[var(--lime)] text-[#111]')}>{b.plan.cancel_at_period_end ? `Ends ${day(b.plan.renews_at, false)}` : `${b.plan.label} · ${b.plan.interval === 'annual' ? 'Annual' : 'Monthly'}`}</span>
          </div>
          {!view_only && (confirm ? (
            <div className="flex flex-wrap items-center gap-2 rounded-[18px] bg-[#fff3ea] p-3 dark:bg-[#2a1e14]">
              <b className="flex-1 text-[14px]">Cancel at the end of this period?</b>
              <button type="button" onClick={() => setConfirm(false)} className="h-10 rounded-full px-4 text-[14px] font-semibold">Keep plan</button>
              <button type="button" disabled={busy === 'cancel'} onClick={cancel} className="h-10 rounded-full bg-[#d9480f] px-4 text-[14px] font-semibold text-white disabled:opacity-50">Cancel plan</button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={onPlans} className={btn}><ArrowUpRight className="size-4" strokeWidth={1.75} />Change plan</button>
              <button type="button" disabled={busy === 'portal'} onClick={portal} className={btn}><ExternalLink className="size-4" strokeWidth={1.75} />Manage in Stripe</button>
              {b.plan.cancel_at_period_end
                ? <button type="button" disabled={busy === 'resume'} onClick={resume} className={btn}><Play className="size-4" strokeWidth={1.75} />Resume plan</button>
                : <button type="button" onClick={() => setConfirm(true)} className={cn(btn, 'text-[var(--mute)]')}><Pause className="size-4" strokeWidth={1.75} />Cancel plan</button>}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
