'use client'

/**
 * The self-serve modules folded into the brand home (founder, 11 Dec 2026: one home, not a
 * block stamped on top). Everything here speaks BrandHome's language:
 *
 * - cloud-card candidates (new mentions, a plan ready, a fresh report), ranked AFTER the
 *   home's own order (proposal or quote > content to approve > results > campaign live);
 * - module doors in the same Fact tile style;
 * - the next planned posts and the latest mentions as compact rows;
 * - one quiet strip for the managed upsell, in the Inflink strip's style.
 *
 * A number that did not load is a dash, never 0. View-only logins see everything but the
 * strip (it raises a lead, which is a write).
 */
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, AtSign, BarChart3, CalendarDays, FileText, Sparkles, Target, UserSearch, Headset } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LIME } from '@/components/merchant/bits'
import { ssApi, type Mention, type PlanItem, type SsOverview } from '@/services/ssApi'
import { useViewOnly } from '@/lib/viewOnly'
import { useState } from 'react'

export type IntelHero = { icon: typeof Sparkles; title: string; line: string; cta: string; href: string
                          stats?: { value: string; label: string }[] }

const DASH = '–'
const DAY = 86_400_000
const compact = (n?: number | null) =>
  n == null ? DASH : Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
const monthName = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { month: 'long' })
const shortDate = (d: string) => new Date(d.length === 10 ? `${d}T00:00:00` : d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

/** Overview plus the three reads the home needs, each only when its module is on. */
export function useIntel() {
  const ov = useQuery({ queryKey: ['ss', 'overview'], queryFn: ssApi.overview, staleTime: 30_000, retry: 1 })
  const on = (k: string) => ov.data?.modules.find((m) => m.key === k)?.status === 'on'
  const today = new Date().toISOString().slice(0, 10)
  const status = useQuery({ queryKey: ['ss', 'account', 'status'], queryFn: ssApi.account.status, enabled: on('account'), staleTime: 60_000 })
  const mentions = useQuery({ queryKey: ['ss', 'mentions'], queryFn: ssApi.mentions.list, enabled: on('mentions'), staleTime: 60_000 })
  const plan = useQuery({ queryKey: ['ss', 'planner', 'items', today], queryFn: () => ssApi.planner.items(today), enabled: !!ov.data, staleTime: 60_000 })
  const upcoming: PlanItem[] = (plan.data?.items || []).filter((p) => p.date >= today).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')))
  return { ov: ov.data ?? null, ovLoading: ov.isLoading, status: status.data ?? null, mentions: mentions.data ?? null, upcoming, planLoaded: plan.isSuccess }
}

/** Cloud candidates from the modules, most urgent first. */
export function intelHeroes(i: ReturnType<typeof useIntel>): IntelHero[] {
  const out: IntelHero[] = []
  if (!i.ov) return out
  const newMentions = i.ov.modules.find((m) => m.key === 'mentions')?.badge || 0
  if (newMentions > 0) out.push({
    icon: AtSign, title: `${newMentions} new mention${newMentions === 1 ? '' : 's'}`, line: 'Creators posted about you, unpaid.',
    cta: 'See them', href: '/mentions',
    stats: i.mentions ? [{ value: String(i.mentions.summary.count_month), label: 'this month' },
                        { value: i.mentions.summary.creators == null ? DASH : String(i.mentions.summary.creators), label: 'creators' }] : undefined })
  const drafts = i.upcoming.filter((p) => p.status === 'draft')
  if (drafts.length) out.push({
    icon: CalendarDays, title: `Your ${monthName(drafts[0].date)} plan is ready`, line: `${drafts.length} posts drafted from what works for you.`,
    cta: 'Open the plan', href: '/planner' })
  const st = i.status
  if (st?.state === 'reading') out.push({ icon: BarChart3, title: 'Reading your posts', line: st.username ? `@${st.username}` : 'Your first report is on its way.', cta: 'Open', href: '/intelligence' })
  else if (st?.state === 'ready' && st.last_report_at && Date.now() - new Date(st.last_report_at).getTime() < 7 * DAY) out.push({
    icon: BarChart3, title: 'Your report is ready', line: st.username ? `What lifts reach for @${st.username}` : 'What lifts your reach.',
    cta: 'Open report', href: '/intelligence' })
  return out
}

/** Review-only samples for ?scene=mentions|plan|insight. */
export const INTEL_SAMPLE: Record<'mentions' | 'plan' | 'insight', IntelHero> = {
  mentions: { icon: AtSign, title: '3 new mentions', line: 'Creators posted about you, unpaid.', cta: 'See them', href: '/mentions',
              stats: [{ value: '14', label: 'this month' }, { value: '12', label: 'creators' }] },
  plan: { icon: CalendarDays, title: 'Your January plan is ready', line: '30 posts drafted from what works for you.', cta: 'Open the plan', href: '/planner' },
  insight: { icon: BarChart3, title: 'Your report is ready', line: 'What lifts reach for @yourbrand', cta: 'Open report', href: '/intelligence' },
}

/* ── module doors, in the Fact tile style ─────────────────────────────── */

const DOORS = [
  { key: 'account', label: 'Account report', icon: BarChart3, href: '/intelligence' },
  { key: 'mentions', label: 'new mentions', icon: AtSign, href: '/mentions' },
  { key: 'competitors', label: 'Competitors', icon: Target, href: '/competitors' },
  { key: 'planner', label: 'posts planned', icon: CalendarDays, href: '/planner' },
  { key: 'match', label: 'Creator Match', icon: UserSearch, href: '/match' },
  { key: 'briefs', label: 'Briefs', icon: FileText, href: '/briefs' },
] as const

function doorValue(key: string, ov: SsOverview, upcoming: number | null, stateWord: string | null): string {
  const m = ov.modules.find((x) => x.key === key)
  if (m?.status === 'off') return 'Off'
  if (m?.status === 'paused') return 'Paused'
  if (key === 'mentions') return String(m?.badge ?? 0)
  if (key === 'planner') return upcoming == null ? DASH : String(upcoming)
  if (key === 'account') return stateWord ?? 'On'
  if (key === 'briefs') return m?.badge ? `${m.badge} draft${m.badge === 1 ? '' : 's'}` : 'New'
  if (key === 'match') return 'Search'
  return 'On'
}

export function IntelDoors({ i }: { i: ReturnType<typeof useIntel> }) {
  if (!i.ov) {
    if (!i.ovLoading) return null
    return <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">{DOORS.map((d) => <div key={d.key} className="h-[128px] animate-pulse rounded-[20px] bg-muted/60" />)}</div>
  }
  const ov = i.ov
  const word = ({ ready: 'Ready', reading: 'Reading', failed: 'Retry', none: 'Connect' } as Record<string, string>)[i.status?.state || ''] ?? null
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {DOORS.map((d) => {
        const v = doorValue(d.key, ov, i.planLoaded ? i.upcoming.length : null, word)
        const quiet = v === 'Off'
        return (
          <Link key={d.key} href={d.href} className="group rounded-[20px] outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <div className={cn('flex h-full min-h-[128px] flex-col justify-between gap-4 rounded-[20px] border bg-card p-5 transition-transform group-hover:-translate-y-0.5',
                               quiet && 'bg-transparent')}>
              <div className="flex items-center justify-between">
                <span className={cn('inline-flex size-10 items-center justify-center rounded-full', quiet ? 'bg-muted' : LIME)}>
                  <d.icon className="size-[18px]" strokeWidth={1.75} />
                </span>
                <ArrowRight className="size-4 opacity-0 transition-opacity group-hover:opacity-60" strokeWidth={2} />
              </div>
              <div className="flex flex-col gap-1">
                <span className={cn('font-medium leading-none tracking-[-0.03em] tabular-nums', /^\d+$|^–$/.test(v) ? 'text-[36px]' : 'text-[22px]', quiet && 'text-muted-foreground')}>{v}</span>
                <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{d.label}</span>
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

/* ── compact rows: next planned posts, latest mentions ────────────────── */

const TYPE_DOT: Record<string, string> = { Reel: 'bg-[#3e63dd]', Carousel: 'bg-[#12a594]', Story: 'bg-[#d6409f]', Post: 'bg-[#e5701a]' }

function RowCard({ title, href, cta, children }: { title: string; href: string; cta: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-[20px] border bg-card p-4 pr-5">
      <div className="mb-1 flex items-center justify-between gap-3">
        <span className="text-[15px] font-semibold tracking-[-0.01em]">{title}</span>
        <Link href={href} className="inline-flex items-center gap-1 text-[13px] text-muted-foreground transition-colors hover:text-foreground">{cta}<ArrowRight className="size-3.5" strokeWidth={2} /></Link>
      </div>
      {children}
    </div>
  )
}

export function IntelRows({ i }: { i: ReturnType<typeof useIntel> }) {
  const posts = i.upcoming.slice(0, 3)
  const men: Mention[] = (i.mentions?.items || []).slice(0, 3)
  if (!posts.length && !men.length) return null
  return (
    <div className={cn('grid gap-4', posts.length && men.length && 'md:grid-cols-2')}>
      {posts.length > 0 && (
        <RowCard title="Next posts" href="/planner" cta="Planner">
          {posts.map((p) => (
            <Link key={p.id} href="/planner" className="flex items-center gap-3 rounded-xl px-1 py-2 transition-colors hover:bg-muted/50">
              <span className={cn('size-2 shrink-0 rounded-full', TYPE_DOT[p.type])} aria-label={p.type} />
              <span className="min-w-0 flex-1 truncate text-[14px]">{p.title}</span>
              <span className="shrink-0 text-[13px] tabular-nums text-muted-foreground">{shortDate(p.date)}</span>
            </Link>
          ))}
        </RowCard>
      )}
      {men.length > 0 && (
        <RowCard title="Mentions" href="/mentions" cta="All">
          {men.map((m) => (
            <Link key={m.id} href="/mentions" className="flex items-center gap-3 rounded-xl px-1 py-1.5 transition-colors hover:bg-muted/50">
              {m.avatar
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={m.avatar} alt="" className="size-7 shrink-0 rounded-full object-cover" />
                : <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-[12px] font-semibold">{m.username.slice(0, 1).toUpperCase()}</span>}
              <span className="min-w-0 flex-1 truncate text-[14px]">@{m.username} <span className="text-muted-foreground">{compact(m.followers)}</span></span>
              <span className="shrink-0 text-[13px] tabular-nums text-muted-foreground">{shortDate(m.posted_at)}</span>
            </Link>
          ))}
        </RowCard>
      )}
    </div>
  )
}

/* ── the one quiet strip (managed upsell), Inflink strip style ────────── */

const UPSELL_MOMENT: Record<string, Parameters<typeof ssApi.upsell>[0]> = {
  pricing_request: 'pricing_request', competitor_gap: 'competitor_gap', planner_produce: 'planner', mentions_repay: 'mentions',
  credits_low: 'credits', submit_brief: 'sidebar_brief',
}

export function IntelStrip({ i }: { i: ReturnType<typeof useIntel> }) {
  const { view_only } = useViewOnly()
  const [sent, setSent] = useState(false)
  const card = i.ov?.upsell
  if (!card || view_only) return null
  const moment = UPSELL_MOMENT[card.moment]
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-[20px] border bg-card p-4 pr-5">
      <span className={cn('inline-flex size-12 shrink-0 items-center justify-center rounded-full', LIME)}>
        <Headset className="size-5" strokeWidth={1.75} />
      </span>
      <span className="flex min-w-[12rem] flex-1 basis-[14rem] flex-col">
        <span className="text-[15px] font-semibold tracking-[-0.01em]">{card.title} <span className="font-normal text-muted-foreground">{card.eyebrow}</span></span>
        <span className="text-[13px] text-muted-foreground">{sent ? 'Sent. Our team will be in touch within a day.' : card.line}</span>
      </span>
      {!sent && moment && (
        <button type="button"
          onClick={() => { setSent(true); ssApi.upsell(moment, { from: 'home' }).catch(() => setSent(false)) }}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90">
          {card.cta}<ArrowRight className="size-4" strokeWidth={2} />
        </button>
      )}
    </div>
  )
}
