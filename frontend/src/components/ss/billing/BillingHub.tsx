'use client'

/**
 * Billing: one screen, numbers first, almost no sentences (benchmark: a fintech overview bento).
 * Row 1: credits balance (white, huge number, Top up + Change plan, round arrow) and the plan card
 *        (MetalForge lime ridge: next payment or the agreement, two small tiles).
 * Row 2: credits spent (ring), modules (on, or their price), invoices (a short list).
 * Top up opens the shared top-up panel; Change plan opens the plans panel. Managed: no plan switching.
 */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, Check, CreditCard, Download, Eye, EyeOff, FileText, Plus, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ssApi, type ModuleKey, type SsBilling } from '@/services/ssApi'
import { useViewOnly } from '@/lib/viewOnly'
import { moduleInfo } from '@/components/ss/catalogue'
import { AuroraBorder, RidgeCard, Segmented, ssToast } from '@/components/ss/mf'
import { ICON, PRICE, TopUpPanel, useIntel } from '@/components/brand/HomeIntel'
import { ssFont } from '@/components/ss/ui'
import '@/components/ss/ss.css'

const KEYS: ModuleKey[] = ['account', 'mentions', 'competitors', 'planner', 'match', 'briefs']
const MONTHLY = new Set<ModuleKey>(['account', 'mentions', 'competitors'])
const TONES: Record<string, string> = { account: '#3e63dd', mentions: '#e0559c', competitors: '#12a594', planner: '#f76b15', match: '#8e4ec6', briefs: '#ffb224', other: '#a3a3a3' }
const aed = (cents: number) => `⃃${Math.round(cents / 100).toLocaleString()}`
const day = (iso?: string | null, y = true) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(y ? { year: 'numeric' as const } : {}) }) : '')
const CARD = 'rounded-[28px] border border-[var(--line)] bg-[var(--bg)]'

export interface HubInvoice { key: string; what: string; dateIso: string; gross: number | null; currency: string; status: string; fileUrl: string | null; viewUrl: string | null }

export function BillingHub({ managed, invoices = [], invoicesLoading }: { managed: boolean; invoices?: HubInvoice[]; invoicesLoading?: boolean }) {
  const q = useQuery({ queryKey: ['ss', 'billing'], queryFn: ssApi.billing.get, staleTime: 60_000 })
  const intel = useIntel()
  const [topup, setTopup] = React.useState(false)
  const [plans, setPlans] = React.useState(false)
  const b = q.data
  return (
    <div className={cn(ssFont, 'ss mx-auto grid w-full max-w-[1240px] gap-4 p-4 sm:p-6')}>
      <h1 className="disp m-0 mb-1 text-[32px] font-bold tracking-[-.03em]">Billing</h1>
      {!b ? <Skeletons /> : (
        <>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <Balance b={b} managed={managed} onTopup={() => setTopup(true)} onPlans={() => setPlans(true)} />
            <PlanCard b={b} managed={managed} />
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Spent b={b} onTopup={() => setTopup(true)} />
            <Modules modules={intel.ov?.modules || []} />
            <Invoices list={invoices} loading={invoicesLoading} />
          </div>
        </>
      )}
      {topup && <TopUpPanel i={intel} onClose={() => setTopup(false)} />}
      {plans && b && <PlansPanel b={b} onClose={() => setPlans(false)} />}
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
            <Plus className="size-4" strokeWidth={2.2} />Top up
          </button>
          {!managed && (
            <button type="button" onClick={onPlans} className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--ink)] px-5 text-[14px] font-semibold transition-colors hover:bg-[var(--stage)]">Change plan</button>
          )}
        </div>
      )}
      {!view_only && (
        <div className="absolute bottom-6 right-6">
          <AuroraBorder strong className="rounded-full">
            <button type="button" onClick={onTopup} aria-label="Top up" className="group grid size-16 place-items-center rounded-full bg-[var(--lime)] text-[#111]">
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
          <span className="text-[13px] font-medium text-[#1f3a0e]/70 dark:text-[var(--ink2)]">{managed ? 'Agreement until' : p.cancel_at_period_end ? 'Ends on' : 'Next payment'}</span>
          <div className="flex flex-wrap items-center gap-3">
            <span className="disp text-[44px] font-semibold leading-none tracking-[-.04em] tabular-nums">{managed ? day(p.renews_at) : p.price_cents ? aed(p.price_cents) : '0'}</span>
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
        <button type="button" onClick={onTopup} className="mx-auto inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--line)] px-4 text-[13px] font-semibold hover:border-[var(--ink)]"><Plus className="size-3.5" strokeWidth={2.2} />Top up to start</button>
      )}
    </section>
  )
}

function Modules({ modules }: { modules: { key: string; status: string }[] }) {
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
    <section className={cn(CARD, 'grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3 overflow-hidden p-6 md:col-span-2 xl:col-span-1')}>
      <Head icon={<FileText className="size-4" strokeWidth={1.75} />} title="Invoices" />
      {loading ? <div className="grid gap-2">{[0, 1, 2].map((i) => <div key={i} className="h-14 animate-pulse rounded-[16px] bg-[var(--stage)]" />)}</div>
        : !list.length ? <div className="grid h-[180px] place-items-center rounded-[20px] bg-[var(--stage)]"><FileText className="size-6 text-[var(--mute)]" strokeWidth={1.5} /></div> : (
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
  const [iv, setIv] = React.useState<'Monthly' | 'Annual'>(b.plan.interval === 'annual' ? 'Annual' : 'Monthly')
  const annual = iv === 'Annual'
  React.useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onClose])
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Plans">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/45 backdrop-blur-[3px] animate-in fade-in" />
      <div className={cn(ssFont, 'ss relative w-full max-w-[880px] rounded-[30px] border border-[var(--line)] bg-[var(--bg)] p-5 shadow-[0_40px_120px_-40px_rgba(0,0,0,.6)] animate-in fade-in zoom-in-95 duration-300 sm:p-6')}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="w-[230px]"><Segmented options={['Monthly', 'Annual']} value={iv} onChange={(v: string) => setIv(v as 'Monthly' | 'Annual')} /></div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full text-[18px] text-[var(--mute)] transition-transform hover:rotate-90 hover:bg-[var(--stage)]">×</button>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {b.plans.map((p) => {
            const cur = p.key === b.plan.key
            const price = annual ? p.annual_cents / 12 : p.monthly_cents
            return (
              <div key={p.key} className={cn('grid content-between gap-6 rounded-[24px] p-5', cur ? 'bg-[var(--lime)] text-[#111]' : 'border border-[var(--line)]')}>
                <div className="flex items-center justify-between"><b className="text-[16px]">{p.label}</b>{cur && <Check className="size-5" strokeWidth={2.6} />}</div>
                <div><span className="disp text-[40px] font-semibold leading-none tracking-[-.04em] tabular-nums">{aed(price)}</span><span className={cn('text-[13px] font-semibold', cur ? 'text-[#111]/60' : 'text-[var(--mute)]')}> /mo</span></div>
                <span className="inline-flex items-center gap-2 text-[14px] font-semibold"><Sparkles className="size-4" strokeWidth={2} />{p.credits_month.toLocaleString()}</span>
                {cur ? <span className="h-10" /> : (
                  <button type="button" onClick={async () => { try { const r = await ssApi.billing.checkoutPlan(p.key, annual ? 'annual' : 'monthly'); if (r.url && r.url !== '#') window.location.href = r.url; else ssToast('Checkout opens here') } catch (e) { ssToast(e instanceof Error ? e.message : 'Could not open checkout') } }}
                    className="inline-flex h-10 items-center justify-center rounded-full bg-[var(--ink)] text-[14px] font-semibold text-[var(--bg)] transition-transform hover:scale-[1.02]">Switch</button>
                )}
              </div>
            )
          })}
        </div>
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
