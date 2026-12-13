'use client'

/**
 * The self-serve modules on the brand home, as bento tiles (founder, 11 Dec 2026: "its unclear
 * what these modules are ... a new bento grid style brand dashboard").
 *
 * - Cloud-card candidates (new mentions, a plan ready, a fresh report) still rank AFTER the
 *   home's own order (proposal or quote > content to approve > results > campaign live).
 * - Each module is one tile on a MetalForge card effect (CardEffect): icon, name, one plain
 *   line, one live number or state, one action. Account is 2x2 with its three insights inside,
 *   the Planner 2x1 with the next week as a strip, the managed pitch one quiet 2x1 tile.
 * - An off module says what it unlocks, and its action reads "Turn on, N credits"; the module
 *   page asks before anything is charged.
 * - At phone width the bento is one column, the modules in urgency order (news first, off last).
 *
 * A number that did not load is a dash, never 0. View-only logins see every tile with an
 * "Open" action and no pitch (the pitch raises a lead, which is a write).
 */
import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, AtSign, BarChart3, CalendarDays, Check, FileText, Headset, Lock, Sparkles, Target, UserSearch } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LIME } from '@/components/merchant/bits'
import { ssApi, type ModuleKey, type PlanItem, type SsModule } from '@/services/ssApi'
import { useViewOnly } from '@/lib/viewOnly'
import { moduleInfo, TONE, ICONS } from '@/components/ss/catalogue'
import { CardEffect } from '@/components/ss/mf/CardEffect'
import { ActionButton } from '@/components/ss/mf'
import { ConnectCard } from '@/components/ss/modules/AccountModule'
import { ssFont } from '@/components/ss/ui'
import '@/components/ss/ss.css'

export type IntelHero = { icon: typeof Sparkles; title: string; line: string; cta: string; href: string
                          stats?: { value: string; label: string }[] }

const DASH = '–'
const DAY = 86_400_000
const compact = (n?: number | null) =>
  n == null ? DASH : Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
const monthName = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { month: 'long' })
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Overview plus the reads the home needs, each only when its module can answer. */
export function useIntel() {
  const ov = useQuery({ queryKey: ['ss', 'overview'], queryFn: ssApi.overview, staleTime: 30_000, retry: 1 })
  const st = (k: string) => ov.data?.modules.find((m) => m.key === k)?.status
  const on = (k: string) => st(k) === 'on'
  const today = ymd(new Date())
  const status = useQuery({ queryKey: ['ss', 'account', 'status'], queryFn: ssApi.account.status, enabled: on('account'), staleTime: 60_000,
                            refetchInterval: (q) => (q.state.data?.state === 'reading' ? 2000 : false) })
  const report = useQuery({ queryKey: ['ss', 'account', 'report'], queryFn: ssApi.account.report,
                            enabled: on('account') && status.data?.state === 'ready', staleTime: 300_000, retry: 0 })
  const mentions = useQuery({ queryKey: ['ss', 'mentions'], queryFn: ssApi.mentions.list, enabled: on('mentions'), staleTime: 60_000 })
  const competitors = useQuery({ queryKey: ['ss', 'competitors'], queryFn: ssApi.competitors.get, enabled: on('competitors'), staleTime: 60_000, retry: 0 })
  const plan = useQuery({ queryKey: ['ss', 'planner', 'items', today], queryFn: () => ssApi.planner.items(today), enabled: !!ov.data, staleTime: 60_000 })
  const briefs = useQuery({ queryKey: ['ss', 'briefs'], queryFn: ssApi.briefs.list, enabled: !!ov.data && st('briefs') !== 'off', staleTime: 60_000, retry: 0 })
  const match = useQuery({ queryKey: ['ss', 'match', 'last'], queryFn: ssApi.match.last, enabled: !!ov.data && st('match') !== 'off', staleTime: 60_000, retry: 0 })
  const upcoming: PlanItem[] = (plan.data?.items || []).filter((p) => p.date >= today)
    .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')))
  return {
    ov: ov.data ?? null, ovLoading: ov.isLoading, status: status.data ?? null, refetchStatus: status.refetch, report: report.data ?? null,
    mentions: mentions.data ?? null, competitors: competitors.data ?? null, upcoming, planLoaded: plan.isSuccess,
    briefs: briefs.data?.items ?? null, match: match.data ?? null, today,
  }
}
type Intel = ReturnType<typeof useIntel>

/** Cloud candidates from the modules, most urgent first. */
export function intelHeroes(i: Intel): IntelHero[] {
  const out: IntelHero[] = []
  if (!i.ov || isFirstRun(i)) return out
  const newMentions = i.ov.modules.find((m) => m.key === 'mentions')?.badge || 0
  if (newMentions > 0) out.push({
    icon: AtSign, title: `${newMentions} new mention${newMentions === 1 ? '' : 's'}`, line: 'Creators posted about you, unpaid.',
    cta: 'See them', href: '/mentions',
    stats: i.mentions ? [{ value: String(i.mentions.summary.count_month), label: 'this month' },
                        ...(i.mentions.summary.creators == null ? [] : [{ value: String(i.mentions.summary.creators), label: 'creators' }])] : undefined })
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

/* ── the bento ─────────────────────────────────────────────────────────── */

const ICON: Record<ModuleKey, typeof Sparkles> = {
  account: BarChart3, mentions: AtSign, competitors: Target, planner: CalendarDays, match: UserSearch, briefs: FileText,
}
/** One plain line each: what the module is. */
const PLAIN: Record<ModuleKey, string> = {
  account: 'What lifts reach on your own Instagram',
  mentions: 'Creators who posted about you, unpaid',
  competitors: 'The brands fighting for your audience',
  planner: 'Posts drafted from what works for you',
  match: 'Creators ranked for your goal, with reasons',
  briefs: 'Briefs written from your data, quoted by our team',
}

type TileState = {
  key: ModuleKey; value: string; sub?: string; action: string; href: string
  off: boolean; urgency: number; body?: React.ReactNode
}

/** The first charge: a build price where the module has one (Competitors: 150 to build, then 100 a month). */
function turnOnLabel(m?: SsModule, k?: ModuleKey) {
  const build = k ? /to build/.test(moduleInfo(k).cost[0]) ? parseInt(moduleInfo(k).cost[0], 10) : 0 : 0
  const n = build || m?.monthly_credits || 0
  return n > 0 ? `Turn on, ${n} credits` : 'Turn on'
}

function tiles(i: Intel): TileState[] {
  const ov = i.ov!
  const mod = (k: ModuleKey) => ov.modules.find((m) => m.key === k)
  const off = (k: ModuleKey) => mod(k)?.status === 'off'
  const paused = (k: ModuleKey) => mod(k)?.status === 'paused'
  const out: TileState[] = []

  // Account Intelligence
  {
    const k = 'account'; const s = i.status?.state
    const word = off(k) ? 'Off' : paused(k) ? 'Paused'
      : s === 'ready' ? 'Report ready' : s === 'reading' ? 'Reading your posts' : s === 'failed' ? 'Read failed' : s === 'none' ? 'Connect Instagram' : ''
    out.push({ key: k, value: word, sub: i.status?.username ? `@${i.status.username}` : undefined,
      action: off(k) ? turnOnLabel(mod(k), k) : s === 'ready' ? 'Open report' : s === 'none' ? 'Connect' : 'Open',
      href: '/intelligence', off: off(k),
      urgency: s === 'reading' || (s === 'ready' && i.status?.last_report_at && Date.now() - new Date(i.status.last_report_at).getTime() < 7 * DAY) ? 3 : 1 })
  }
  // Content Planner
  {
    const k = 'planner'; const n = i.upcoming.length; const drafts = i.upcoming.filter((p) => p.status === 'draft').length
    out.push({ key: k, value: off(k) ? 'Off' : !i.planLoaded ? '' : n ? `Plan: ${n} posts` : 'No plan yet',
      sub: drafts ? `${drafts} to approve` : undefined,
      action: off(k) ? turnOnLabel(mod(k), k) : n ? 'Open planner' : 'Make a plan', href: '/planner', off: off(k), urgency: drafts ? 4 : 1 })
  }
  // Free mentions
  {
    const k = 'mentions'; const badge = mod(k)?.badge || 0; const c = i.mentions?.summary.count_month
    out.push({ key: k, value: off(k) ? 'Off' : c == null ? '' : `${c} this month`, sub: badge ? `${badge} new` : undefined,
      action: off(k) ? turnOnLabel(mod(k), k) : 'See them', href: '/mentions', off: off(k), urgency: badge ? 5 : 1 })
  }
  // Competitors
  {
    const k = 'competitors'; const c = i.competitors
    const n = c?.share_of_voice.filter((s) => !s.is_you).length ?? 0
    out.push({ key: k, value: off(k) ? 'Off' : !c ? '' : c.state === 'ready' ? `${n} tracked` : c.state === 'building' ? 'Building' : 'Pick your rivals',
      sub: c?.month_label || undefined,
      action: off(k) ? turnOnLabel(mod(k), k) : 'Open', href: '/competitors', off: off(k), urgency: c?.state === 'building' ? 2 : 1 })
  }
  // Creator Match
  {
    const k = 'match'; const last = i.match
    const n = last?.results?.length
    out.push({ key: k, value: off(k) ? 'Off' : n ? `${n} matches` : `${mod(k)?.unit_credits ?? 10} credits a search`,
      sub: n ? 'Your last search' : undefined,
      action: off(k) ? turnOnLabel(mod(k), k) : 'New search', href: '/match', off: off(k), urgency: 0 })
  }
  // Briefs
  {
    const k = 'briefs'; const b = i.briefs
    const drafts = (b || []).filter((x) => x.status === 'draft').length
    out.push({ key: k, value: off(k) ? 'Off' : b == null ? '' : drafts ? `${drafts} draft${drafts === 1 ? '' : 's'}` : b.length ? `${b.length} brief${b.length === 1 ? '' : 's'}` : 'None yet',
      action: off(k) ? turnOnLabel(mod(k), k) : b?.length ? 'Open briefs' : 'Write a brief', href: '/briefs', off: off(k), urgency: drafts ? 2 : 0 })
  }
  /* An off module says what stands in its way: the Instagram link first, then credits. */
  const linked = i.status?.state === 'ready' || i.status?.state === 'reading'
  const bal = ov.credits.balance
  for (const t of out) {
    if (!t.off) continue
    t.urgency = -1
    if (NEEDS[t.key] && !linked) { t.value = 'Needs your Instagram'; t.action = 'Connect it free'; t.href = '/intelligence' }
    else if (t.key !== 'account' && bal < (PRICE[t.key]?.first ?? 0)) { t.action = `Top up to turn on`; t.href = '/billing' }
  }
  return out
}

/** One card for every home tile: same border, radius and surface; lifts on hover. */
export const HOVER_TILE = 'home-tile rounded-[24px] border bg-card transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-[0_30px_60px_-34px_rgba(0,0,0,0.4)]'

/** Cursor spotlight for home tiles: sets --mx/--my, the CSS paints a soft lime glow under the pointer. */
export function spot(e: React.MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

/** Mobile order: news first, off last (desktop keeps the fixed bento). */
const ORDER = ['max-md:order-[11]', 'max-md:order-[12]', 'max-md:order-[13]', 'max-md:order-[14]', 'max-md:order-[15]', 'max-md:order-[16]']

const SPAN: Record<ModuleKey, string> = {
  account: 'lg:col-start-4 lg:row-start-1 lg:row-span-2',
  planner: 'lg:col-start-3 lg:row-start-2',
  mentions: '', competitors: '', match: '', briefs: '',
}

/** Nothing read yet: Account is on (its first report is free) and Instagram is not connected, or is being read. */
export function isFirstRun(i: Intel) {
  const acct = i.ov?.modules.find((m) => m.key === 'account')
  return !!acct && acct.status !== 'off' && !!i.status && i.status.state !== 'ready'
}

export function IntelBento({ i, facts }: { i: Intel; facts?: React.ReactNode }) {
  const { view_only } = useViewOnly()
  const qc = useQueryClient()
  const first = isFirstRun(i)
  /* The report landing: the home turns into the wired bento, tiles rising in one by one. */
  const wasFirst = React.useRef(first)
  const [arrived, setArrived] = React.useState(false)
  React.useEffect(() => {
    if (wasFirst.current && !first) { setArrived(true); qc.invalidateQueries({ queryKey: ['ss', 'overview'] }) }
    wasFirst.current = first
  }, [first, qc])
  if (first) return <FirstRun i={i} readOnly={view_only} />
  if (!i.ov) {
    if (!i.ovLoading) return <>{facts}</>
    return <>{facts}{(['md:col-span-2 lg:row-span-2', 'md:col-span-2', '', '', '', ''] as const).map((c, n) =>
      <div key={n} className={cn('min-h-[200px] animate-pulse rounded-[24px] bg-muted/60', c)} />)}</>
  }
  const list = tiles(i)
  const rank = [...list].sort((a, b) => b.urgency - a.urgency).map((t) => t.key)
  return (
    <>
      {list.filter((t) => t.key === 'account').map((t) => (
        <ModuleTile key={t.key} t={t} i={i} readOnly={view_only} className={cn(SPAN[t.key], ORDER[rank.indexOf(t.key)])} />
      ))}
      {facts}
      {list.filter((t) => t.key !== 'account').map((t, n) => (
        <ModuleTile key={t.key} t={t} i={i} readOnly={view_only}
          style={arrived ? { animationDelay: `${n * 90}ms` } : undefined}
          className={cn(SPAN[t.key], ORDER[rank.indexOf(t.key)],
                        arrived && 'animate-in fade-in slide-in-from-bottom-3 fill-mode-both duration-700')} />
      ))}
    </>
  )
}

function ModuleTile({ t, i, readOnly, className, style }: { t: TileState; i: Intel; readOnly: boolean; className?: string; style?: React.CSSProperties }) {
  const router = useRouter()
  const info = moduleInfo(t.key)
  const Icon = ICON[t.key]
  const big = t.key === 'account'
  const wide = t.key === 'planner'
  return (
    <article style={style} onMouseMove={spot} className={cn(HOVER_TILE, 'group relative isolate flex min-h-[150px] flex-col overflow-hidden lg:min-h-0', className)}>
      <Link href={t.href} className="absolute inset-0 z-0 rounded-[24px] outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={info.title} />
      <div className="pointer-events-none relative z-10 flex min-h-0 flex-1 flex-col gap-3 p-4">
        <div className="flex items-start gap-3">
          <span className={cn('inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110', t.off ? 'bg-muted text-muted-foreground' : LIME)}>
            <Icon className="size-4" strokeWidth={1.75} />
          </span>
          <span className="truncate pt-1 text-[14px] font-semibold leading-tight tracking-[-0.01em]" title={PLAIN[t.key]}>{info.title}</span>
        </div>

        <div className="flex flex-col gap-1">
          {t.value && <span className={cn('font-medium leading-none tracking-[-0.03em] tabular-nums',
                              big ? 'text-[30px]' : 'text-[22px]', t.off && 'text-muted-foreground')}>{t.value}</span>}
          {t.sub && <span className="text-[12px] text-muted-foreground">{t.sub}</span>}
        </div>

        {t.off ? (big ? <Unlocks k={t.key} /> : null) : big ? <><Insights i={i} /><FormatBar i={i} /></> : wide ? <WeekDots i={i} />
          : t.key === 'mentions' ? <Faces people={(i.mentions?.items || []).map((m) => ({ src: m.avatar, name: m.username }))} />
          : t.key === 'competitors' ? <Faces people={(i.competitors?.share_of_voice || []).filter((s) => !s.is_you).map((s) => ({ src: s.logo, name: s.label }))} square />
          : t.key === 'match' ? <Faces people={(i.match?.results || []).map((m: { avatar?: string | null; username: string }) => ({ src: m.avatar, name: m.username }))} />
          : t.key === 'briefs' ? <BriefDots items={i.briefs || []} />
          : null}

        <span className="mt-auto inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground transition-colors group-hover:text-foreground">
          {readOnly ? 'Open' : t.action}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
        </span>
      </div>
    </article>
  )
}

/* ── first run: nothing connected yet ──────────────────────────────────── */

const LOCKED: ModuleKey[] = ['mentions', 'competitors', 'planner', 'match', 'briefs']

function FirstRun({ i, readOnly }: { i: Intel; readOnly: boolean }) {
  const s = i.status!
  const reading = s.state === 'reading'
  const steps = [
    { icon: AtSign, label: 'Connect your Instagram', line: 'Your public handle, nothing else', state: s.state === 'none' || s.state === 'failed' ? 'now' : 'done' },
    { icon: BarChart3, label: 'Your first report, free', line: reading ? 'Reading your posts now' : 'A few minutes after you connect', state: reading ? 'now' : 'todo' },
    { icon: Sparkles, label: 'Try a module', line: 'Mentions, competitors, a plan or a creator search', state: 'todo' },
  ] as const
  return (
    <>
      <article className="relative isolate flex flex-col gap-6 overflow-hidden rounded-[24px] border bg-card p-5 sm:p-8 md:col-span-2 lg:col-span-3">
        <span className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Start here</span>
          <span className="text-[28px] font-medium leading-[1.1] tracking-[-0.03em] sm:text-[38px]">
            {reading ? 'Your first report is on its way' : 'Start with a free report on your own Instagram'}</span>
          <span className="max-w-lg text-[14px] text-muted-foreground">
            {reading ? 'We are reading your posts. This page updates by itself when the report is ready.'
              : 'What lifts your reach, your best hour and day, and the format that works for you. It unlocks every module.'}</span>
        </span>
        <div className="mt-auto grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
          <div className={cn('ss max-w-[520px] bg-transparent', ssFont.variable)}>
            {readOnly ? <p className="text-[14px] text-muted-foreground">Ask an editor on your team to connect Instagram.</p>
              : <ConnectCard status={s} onChanged={() => { i.refetchStatus() }} />}
          </div>
          <ReportSketch />
        </div>
      </article>

      <article className="flex flex-col gap-3 self-start rounded-[24px] border bg-card p-5 sm:p-6 md:col-span-2 lg:col-span-1">
        <span className="text-[15px] font-semibold tracking-[-0.01em]">Three steps to your first insight</span>
        <ol className="grid gap-2">
          {steps.map((st) => (
            <li key={st.label} className={cn('flex items-center gap-3 rounded-[16px] border p-3',
                                              st.state === 'now' && 'border-foreground/50 bg-muted/50', st.state === 'todo' && 'opacity-70')}>
              <span className={cn('inline-flex size-9 shrink-0 items-center justify-center rounded-full',
                                  st.state === 'done' ? LIME : st.state === 'now' ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground')}>
                {st.state === 'done' ? <Check className="size-4" strokeWidth={2.4} /> : <st.icon className="size-4" strokeWidth={1.9} />}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className={cn('text-[14px] font-semibold leading-tight', st.state === 'done' && 'text-muted-foreground line-through decoration-1')}>{st.label}</span>
                <span className="text-[12px] leading-snug text-muted-foreground">{st.line}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="grid gap-2 border-t pt-3">
          <span className="text-[12px] font-semibold text-muted-foreground">Your report unlocks</span>
          <span className="flex flex-wrap gap-1.5">{LOCKED.map((k) => { const I = ICON[k]; return (
            <span key={k} title={moduleInfo(k).title} className="inline-flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground"><I className="size-4" strokeWidth={1.9} /></span>) })}</span>
        </div>
        <span className="text-[12px] leading-snug text-muted-foreground">Free, about three minutes. Read-only: we never post for you.</span>
      </article>

      <div className="grid gap-4 sm:grid-cols-2 md:col-span-2 lg:col-span-4 lg:grid-cols-5">
        {LOCKED.map((k) => <LockedTile key={k} k={k} />)}
      </div>
    </>
  )
}

/** What the first report looks like, greyed: three numbers, a growth line, the format bars. */
function ReportSketch() {
  return (
    <div aria-hidden className="relative hidden h-[300px] overflow-hidden rounded-[20px] border bg-muted/40 p-5 lg:block">
      <span className="absolute right-3 top-3 rounded-full bg-card px-2.5 py-1 text-[11px] font-semibold text-muted-foreground shadow-sm">Your report will look like this</span>
      <div className="grid h-full grid-rows-[auto_1fr_auto] gap-4 opacity-60 blur-[1px] grayscale">
        <div className="mt-8 grid grid-cols-3 gap-2">{[0, 1, 2].map((n) => (
          <div key={n} className="grid gap-2 rounded-[12px] bg-card p-3"><span className="h-2 w-2/3 rounded-full bg-foreground/20" /><span className="h-5 w-1/2 rounded-md bg-foreground/40" /></div>))}</div>
        <svg viewBox="0 0 300 90" preserveAspectRatio="none" className="h-full w-full"><path d="M0 80 C40 70 60 74 90 60 S150 30 180 40 S240 18 300 10" fill="none" stroke="currentColor" strokeOpacity=".45" strokeWidth="3" /></svg>
        <div className="flex h-12 items-end gap-2">{[60, 90, 40, 75, 55].map((h, n) => <span key={n} className="flex-1 rounded-t-md bg-foreground/25" style={{ height: h + '%' }} />)}</div>
      </div>
    </div>
  )
}

/** A module before Instagram is connected: a greyed sketch of what it shows, one line, the lock. */
function LockedTile({ k }: { k: ModuleKey }) {
  const info = moduleInfo(k)
  const Icon = ICON[k]
  return (
    <Link href={info.href} className="group flex flex-col gap-3 rounded-[24px] border bg-card p-4 transition-colors hover:border-foreground/30">
      <div aria-hidden className="relative h-[92px] overflow-hidden rounded-[16px] bg-muted/60">
        <div className="absolute inset-0 p-3 opacity-60 blur-[1.5px] grayscale transition-opacity group-hover:opacity-80"><Sketch k={k} /></div>
        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-card px-2 py-1 text-[11px] font-semibold text-muted-foreground shadow-sm">
          <Lock className="size-3" strokeWidth={2.2} />After you connect
        </span>
      </div>
      <span className="flex items-center gap-2">
        <Icon className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.9} />
        <span className="text-[14px] font-semibold leading-tight tracking-[-0.01em]">{info.title}</span>
      </span>
      <span className="text-[12px] leading-snug text-muted-foreground">{PLAIN[k]}</span>
    </Link>
  )
}

/** The shape of each module, drawn with blocks: no numbers, no names. */
function Sketch({ k }: { k: ModuleKey }) {
  const bar = 'rounded-full bg-foreground/25'
  if (k === 'competitors') return (
    <div className="flex h-full items-end gap-2">{[70, 45, 88, 30, 58, 40].map((h, n) => (
      <span key={n} className={cn('flex-1 rounded-t-md', n === 2 ? 'bg-foreground/45' : 'bg-foreground/20')} style={{ height: `${h}%` }} />))}</div>)
  if (k === 'planner') return (
    <div className="grid h-full grid-cols-7 gap-1">{Array.from({ length: 21 }, (_, n) => (
      <span key={n} className={cn('rounded-[4px]', [2, 5, 9, 11, 16, 19].includes(n) ? 'bg-foreground/40' : 'bg-foreground/10')} />))}</div>)
  if (k === 'match') return (
    <div className="flex h-full items-center justify-center">{[0, 1, 2, 3, 4].map((n) => (
      <span key={n} className="-ml-3 size-12 rounded-full border-2 border-card bg-foreground/25 first:ml-0" style={{ opacity: 1 - n * 0.12 }} />))}</div>)
  if (k === 'briefs') return (
    <div className="grid h-full grid-cols-3 gap-2">{[3, 2, 1].map((c, n) => (
      <div key={n} className="grid content-start gap-1.5 rounded-[8px] bg-foreground/5 p-1.5">{Array.from({ length: c }, (_, m) => <span key={m} className="h-3.5 rounded-[4px] bg-foreground/25" />)}</div>))}</div>)
  return (
    <div className="grid h-full content-center gap-2.5">{[0, 1, 2].map((n) => (
      <div key={n} className="flex items-center gap-2"><span className="size-6 shrink-0 rounded-full bg-foreground/30" />
        <span className={cn(bar, 'h-2.5')} style={{ width: `${70 - n * 15}%` }} /></div>))}</div>)
}

/** What an off module unlocks, two lines from the catalogue. */
function Unlocks({ k }: { k: ModuleKey }) {
  return (
    <ul className="grid gap-1.5">
      {moduleInfo(k).does.slice(0, 2).map((d) => (
        <li key={d} className="flex items-start gap-2 text-[13px] text-muted-foreground">
          <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-foreground/40" />{d}
        </li>
      ))}
    </ul>
  )
}

/** Account: the three headline insights, inside the 2x2 tile. */
function Insights({ i }: { i: Intel }) {
  const ins = (i.report?.headline_insights || []).filter((x) => x.value != null).slice(0, 2)
  if (!ins.length) return null
  return (
    <div className="grid flex-1 content-center gap-3">
      {ins.map((x) => (
        <div key={x.label} className="grid gap-1">
          <span className="text-[32px] font-medium leading-none tracking-[-0.04em] tabular-nums">{x.value}</span>
          <span className="text-[14px] text-muted-foreground">{x.label}</span>
        </div>
      ))}
    </div>
  )
}

/** Account, under the insights: the format mix as one bar, and the best time to post. */
function ReportMore({ i }: { i: Intel }) {
  const r = i.report
  const mix = (r?.format_mix || []).filter((f) => f.share_pct > 0)
  const when = [r?.best_day, r?.best_time].filter(Boolean).join(', ')
  if (!mix.length && !when) return null
  return (
    <div className="ss-tones grid gap-3 rounded-[18px] border bg-card/85 p-4 backdrop-blur-sm sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
      {mix.length > 0 && (
        <div className="grid gap-2">
          <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Format mix</span>
          <div className="flex h-2.5 overflow-hidden rounded-full">
            {mix.map((f) => <span key={f.type} style={{ width: `${f.share_pct}%`, background: TONE[f.type][0] }} />)}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {mix.map((f) => (
              <span key={f.type} className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
                <span className="size-2 rounded-full" style={{ background: TONE[f.type][0] }} />{f.type} {Math.round(f.share_pct)}%
              </span>
            ))}
          </div>
        </div>
      )}
      {when && (
        <div className="grid gap-1 sm:border-l sm:pl-5">
          <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Best time to post</span>
          <span className="text-[20px] font-medium leading-none tracking-[-0.02em]">{when}</span>
        </div>
      )}
    </div>
  )
}

/** Planner: the week from the next planned post, each day with its posts as type icons. */
function WeekStrip({ i }: { i: Intel }) {
  if (!i.upcoming.length) return null
  const start = new Date(`${i.upcoming[0].date}T00:00:00`)
  const days = Array.from({ length: 7 }, (_, n) => { const d = new Date(start); d.setDate(d.getDate() + n); return d })
  return (
    <div className="ss-tones grid grid-cols-7 gap-1.5">
      {days.map((d, n) => {
        const posts = i.upcoming.filter((p) => p.date === ymd(d))
        return (
          <div key={n} className={cn('flex min-h-[54px] flex-col items-center gap-1 rounded-[10px] border bg-card/85 px-0.5 py-1.5',
                                     ymd(d) === i.today && 'border-foreground/40')}>
            <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
            <span className="text-[13px] font-semibold tabular-nums">{d.getDate()}</span>
            {posts.slice(0, 1).map((p) => (
              <span key={p.id} title={`${p.type}: ${p.title}`} className="grid size-6 place-items-center rounded-[7px]"
                style={{ background: TONE[p.type][1], color: TONE[p.type][0] }}>
                <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"
                  dangerouslySetInnerHTML={{ __html: ICONS[p.type] }} />
              </span>
            ))}
          </div>
        )
      })}
    </div>
  )
}

/** Planner: seven quiet days, a dot per post, today ringed. */
function WeekDots({ i }: { i: Intel }) {
  if (!i.upcoming.length) return null
  const start = new Date(`${i.today}T00:00:00`)
  const days = Array.from({ length: 7 }, (_, n) => { const d = new Date(start); d.setDate(d.getDate() + n); return d })
  return (
    <div className="ss-tones mt-auto grid grid-cols-7 gap-1">
      {days.map((d, n) => {
        const posts = i.upcoming.filter((p) => p.date === ymd(d))
        return (
          <div key={n} className="flex flex-col items-center gap-1.5">
            <span className={cn('text-[10px] font-semibold text-muted-foreground', n === 0 && 'text-foreground')}>{d.toLocaleDateString('en-GB', { weekday: 'narrow' })}</span>
            <span className="flex h-7 w-full items-center justify-center gap-0.5 rounded-lg bg-muted/60">{posts.slice(0, 3).map((p) => <span key={p.id} className="size-2 rounded-full" style={{ background: TONE[p.type][0] }} />)}</span>
          </div>
        )
      })}
    </div>
  )
}

/** Account: the format mix as one slim bar. */
function FormatBar({ i }: { i: Intel }) {
  const mix = (i.report?.format_mix || []).filter((f) => f.share_pct > 0)
  if (!mix.length) return null
  const col: Record<string, string> = { reel: '#3d5ce0', carousel: '#14a38b', post: '#e8711a' }
  return (
    <div className="ss-tones grid gap-2">
      <div className="flex h-2 overflow-hidden rounded-full">{mix.map((f) => <span key={f.type} style={{ width: `${f.share_pct}%`, background: col[String(f.type).toLowerCase()] || '#999' }} />)}</div>
      <div className="flex gap-3 text-[11px] text-muted-foreground">{mix.map((f) => <span key={f.type} className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full" style={{ background: col[String(f.type).toLowerCase()] || '#999' }} />{f.type} {Math.round(f.share_pct)}%</span>)}</div>
    </div>
  )
}

/** Briefs: one chip per status. */
function BriefDots({ items }: { items: { status: string }[] }) {
  if (!items.length) return null
  const n = (k: string) => items.filter((b) => b.status === k).length
  const chips = [['draft', 'Draft'], ['sent', 'With us'], ['quote_ready', 'Quote ready'], ['approved', 'Booked']].filter(([k]) => n(k))
  return <div className="flex flex-wrap gap-1.5">{chips.map(([k, l]) => <span key={k} className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold', k === 'quote_ready' ? LIME : 'bg-muted text-muted-foreground')}>{n(k)} {l}</span>)}</div>
}

/** Mentions and Competitors: a row of faces or logos. */
function Faces({ people, square = false }: { people: { src?: string | null; name: string }[]; square?: boolean }) {
  if (!people.length) return null
  const shown = people.slice(0, 5)
  return (
    <div className="flex items-center">
      {shown.map((p, n) => (
        <span key={`${p.name}${n}`} className={cn('-ml-2 grid size-9 place-items-center overflow-hidden border-2 border-card bg-muted text-[12px] font-semibold first:ml-0',
                                                  square ? 'rounded-[10px]' : 'rounded-full')}>
          {p.src
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={p.src} alt="" className="size-full object-cover" />
            : (p.name || '?').replace('@', '').slice(0, 1).toUpperCase()}
        </span>
      ))}
      {people.length > shown.length && <span className="ml-2 text-[12px] font-semibold text-muted-foreground">+{people.length - shown.length}</span>}
    </div>
  )
}

/* ── the one quiet pitch (managed service) ─────────────────────────────── */

const UPSELL_MOMENT: Record<string, Parameters<typeof ssApi.upsell>[0]> = {
  pricing_request: 'pricing_request', competitor_gap: 'competitor_gap', planner_produce: 'planner', mentions_repay: 'mentions',
  credits_low: 'credits', submit_brief: 'sidebar_brief',
}

function PitchTile({ i, className }: { i: Intel; className?: string }) {
  const [sent, setSent] = React.useState(false)
  const card = i.ov?.upsell
  if (!card) return null
  const moment = UPSELL_MOMENT[card.moment]
  return (
    <article className={cn(HOVER_TILE, 'flex min-h-[220px] flex-col justify-between gap-5 p-5 sm:p-6', className)}>
      <div className="flex items-start gap-3">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
          <Headset className="size-[18px]" strokeWidth={1.75} />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{card.eyebrow}</span>
          <span className="mt-1 text-[20px] font-medium leading-tight tracking-[-0.02em]">{card.title}</span>
          <span className="mt-1.5 max-w-md text-[14px] text-muted-foreground">{sent ? 'Sent. Our team will be in touch within a day.' : card.line}</span>
        </span>
      </div>
      {!sent && moment && (
        <div>
          <ActionButton label={card.cta} busyLabel="Sending" doneLabel="Sent" resetAfter={0} 
            onAction={async () => { await ssApi.upsell(moment, { from: 'home' }); setSent(true) }} />
        </div>
      )}
    </article>
  )
}

/* ── no credits: the main card sells credits and shows what each pack turns on ── */

/** First charge per module, and what it costs after. Server prices win where it sends them. */
const PRICE: Record<ModuleKey, { first: number; unit: string }> = {
  account: { first: 0, unit: 'first report free' },
  mentions: { first: 80, unit: 'a month' },
  competitors: { first: 150, unit: 'then 100 a month' },
  planner: { first: 40, unit: 'a plan' },
  match: { first: 10, unit: 'a search' },
  briefs: { first: 20, unit: 'a draft' },
}
/** Mentions and Competitors read the brand's own Instagram, linked in Account Intelligence. */
const NEEDS: Partial<Record<ModuleKey, ModuleKey>> = { mentions: 'account', competitors: 'account' }
const MONTHLY = new Set<ModuleKey>(['account', 'mentions', 'competitors'])
const ORDER_KEYS: ModuleKey[] = ['account', 'mentions', 'competitors', 'planner', 'match', 'briefs']
const PACKS = [{ key: 'topup_500', credits: 500, price_cents: 49900 }, { key: 'topup_1500', credits: 1500, price_cents: 129900 }]

export function CreditsHero({ i, className }: { i: Intel; className?: string }) {
  const { view_only } = useViewOnly()
  const bill = useQuery({ queryKey: ['ss', 'billing'], queryFn: ssApi.billing.get, staleTime: 300_000, retry: 0 })
  const packs = (bill.data?.topups?.length ? bill.data.topups : PACKS).slice(0, 2)
  const [pick, setPick] = React.useState(1)
  const pack = packs[Math.min(pick, packs.length - 1)]
  const balance = i.ov?.credits.balance ?? 0
  const linked = i.status?.state === 'ready' || i.status?.state === 'reading'
  const mod = (k: ModuleKey) => i.ov?.modules.find((m) => m.key === k)
  const first = (k: ModuleKey) => (k === 'competitors' ? PRICE[k].first : mod(k)?.monthly_credits || mod(k)?.unit_credits || PRICE[k].first)
  /* What the chosen pack turns on, cheapest first, until it runs out. */
  let left = balance + (pack?.credits || 0)
  const covers = new Set<ModuleKey>()
  for (const k of [...ORDER_KEYS].sort((a, b) => first(a) - first(b))) {
    if (MONTHLY.has(k) && mod(k)?.status === 'on' && k !== 'account') continue
    if (first(k) <= left) { covers.add(k); left -= first(k) }
  }
  const aed = (c: number) => `⃃${Math.round(c / 100).toLocaleString()}`
  return (
    <article onMouseMove={spot} className={cn(HOVER_TILE, 'relative isolate flex flex-col gap-5 overflow-hidden p-5 sm:p-6', className)}>
      <div className="flex items-end justify-between gap-4">
        <div className="flex items-baseline gap-2">
          <span className="text-[56px] font-semibold leading-none tracking-[-0.05em] tabular-nums">{balance.toLocaleString()}</span>
          <span className="text-[15px] font-medium text-muted-foreground">credits</span>
        </div>
        <Link href="/billing" className="text-[13px] font-semibold text-muted-foreground hover:text-foreground">Billing</Link>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {packs.map((p, n) => {
          const on = p.key === pack?.key
          return (
            <button key={p.key} type="button" onClick={() => setPick(n)} aria-pressed={on}
              className={cn('relative grid gap-1 rounded-[20px] border p-4 text-left transition-all duration-300 hover:-translate-y-0.5',
                on ? 'border-foreground bg-[var(--lime2,#f3fbd0)] dark:bg-[#2a3112]' : 'bg-background hover:border-foreground/30')}>
              {n === packs.length - 1 && packs.length > 1 && <span className={cn('absolute right-3 top-3 rounded-full px-2 py-0.5 text-[11px] font-bold', LIME)}>Best value</span>}
              <span className="text-[28px] font-semibold leading-none tracking-[-0.03em] tabular-nums">{p.credits.toLocaleString()}</span>
              <span className="text-[13px] text-muted-foreground">{aed(p.price_cents)}</span>
            </button>
          )
        })}
      </div>

      {/* The map: what this pack turns on. Mentions and Competitors hang off Account Intelligence. */}
      <ul className="grid content-start gap-2 sm:grid-cols-2">
        {ORDER_KEYS.map((k, n) => {
          const Icon = ICON[k]
          const isOn = MONTHLY.has(k) && mod(k)?.status === 'on' && k !== 'account'
          const free = k === 'account'
          const ok = isOn || free || covers.has(k)
          const need = NEEDS[k]
          return (
            <li key={k} style={{ animationDelay: `${n * 60}ms` }}
              className={cn('flex min-w-0 items-center gap-3 rounded-[16px] border p-2.5 pr-3 transition-all duration-500 animate-in fade-in slide-in-from-bottom-1 fill-mode-both',
                ok ? 'bg-background' : 'border-dashed bg-transparent opacity-60', k === 'account' && 'sm:col-span-2', need && 'ml-5')}>
              <span className={cn('relative inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors', ok ? LIME : 'bg-muted text-muted-foreground')}>
                <Icon className="size-4" strokeWidth={1.75} />
                {need && <span className="absolute -left-[22px] -top-[30px] h-[46px] w-3 rounded-bl-[10px] border-b border-l border-foreground/25" aria-hidden />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold">{moduleInfo(k).title}</span>
                <span className="block truncate text-[12px] text-muted-foreground">
                  {free ? (linked ? 'Connected' : 'First report free') : isOn ? 'On' : `${first(k)} · ${PRICE[k].unit}`}
                </span>
              </span>
              {need && !linked ? <Lock className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={2} aria-label="Needs Account Intelligence" />
                : ok ? <Check className="size-4 shrink-0" strokeWidth={2.4} /> : null}
            </li>
          )
        })}
      </ul>

      {!view_only && pack && (
        <div className="mt-auto flex flex-wrap items-center gap-3">
          <ActionButton tone="lime" label={`Top up ${pack.credits.toLocaleString()}, ${aed(pack.price_cents)}`} busyLabel="Opening checkout" doneLabel="Opening" resetAfter={3}
            onAction={async () => { const r = await ssApi.billing.topup(pack.key); if (r.url && r.url !== '#') window.location.href = r.url }} />
          {!linked && <Link href="/intelligence" className="text-[13px] font-semibold text-muted-foreground hover:text-foreground">Connect Instagram free</Link>}
        </div>
      )}
    </article>
  )
}
