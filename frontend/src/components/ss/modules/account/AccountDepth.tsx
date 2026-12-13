'use client'

import { fmtPct } from '@/components/ss/depth/charts'
import { fmtFollowers } from '@/components/ss/depth/charts'
/**
 * /intelligence once the first report exists (DEPTH_SPEC §1): tabs Overview, Content, Timing,
 * Audience, Benchmarks over one date range. Numbers first, charts second, one line of words per
 * block at most; every chart drills down to the posts behind it; every block ends in one action.
 */
import * as React from 'react'
import { RidgeCard } from '../../mf'
import { useRouter } from 'next/navigation'
import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { depthApi, followJob, type AccountOverview, type Kpi, type Post, type PostQuery, type Range } from '@/services/ssDepth'
import { ActionButton, AgentWaypoints, CardCarousel, Segmented, SelectMenu, StatusPill, type WaypointsApi } from '../../mf'
import { Avatar, ErrorState, TypeBadge, Write } from '../../ui'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { CreatorCta, FX_FINDINGS, sellApi } from '../../sell'
import { Spark, CadenceChart, FormatBars, Gauge, Heatmap, RankBars, SplitBar, StackedArea, TimeScatter, ReportPoints, TrendArea, fmtDay, fmtNum, useNarrow, usePalette } from '../../depth/charts'
import { Block, Delta, ExportMenu, KpiCard, OAuthTile, PostThumb, RangeControl, RangeSelect, SortTable, useRange, type Col } from '../../depth/kit'

const TABS = ['Overview', 'Content', 'Timing', 'Audience', 'Benchmarks'] as const
type Tab = typeof TABS[number]
const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const hh = (h: number) => `${String(h).padStart(2, '0')}:00`
const TYPE_LABEL = { reel: 'Reel', carousel: 'Carousel', post: 'Post' } as const
export const postHref = (sc: string) => `/intelligence/post/${encodeURIComponent(sc)}`

export function AccountDepth({ next }: { next?: React.ReactNode } = {}) {
  const [range, setRange] = useRange('30d')
  const [tab, setTab] = React.useState<Tab>('Overview')
  const [filter, setFilter] = React.useState<Partial<PostQuery>>({})
  React.useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('tab')
    const m = TABS.find((x) => x.toLowerCase() === t)
    if (m) setTab(m)
  }, [])
  const go = (t: Tab, f: Partial<PostQuery> = {}) => {
    setTab(t); setFilter(f)
    const u = new URL(window.location.href); u.searchParams.set('tab', t.toLowerCase()); window.history.replaceState(null, '', u)
  }
  const ov = useQuery({ queryKey: ['ss', 'v2', 'account', 'overview', range], queryFn: () => depthApi.account.overview(range), staleTime: 60_000, placeholderData: keepPreviousData })

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <div className="flex flex-wrap items-center gap-3">
        <div className="ml-auto flex items-center gap-2">
          <RangeSelect value={range} onChange={setRange} />
          <ExportMenu filename={`instagram-${range}`} csvPath={depthApi.account.csvPath({ range, ...filter })} />
        </div>
      </div>
      <Overview range={range} q={ov} go={go} next={next} />
      <MiddleCta />
      <PostGrid range={range} />
    </div>
  )
}

/** One chapter of the page: a title, then its blocks. No tabs; the page reads top to bottom. */
function Chapter({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-5 border-t border-[var(--line)] pt-10">
      <h2 className="disp text-[28px] font-extrabold leading-tight">{title}</h2>
      {children}
    </section>
  )
}

/* ── sync + refresh (a live run, seen working) ─────────────────────────── */

function SyncLine({ sync, coverage, window: w, onRefreshed }: {
  sync: { state: string; last_report_at: string | null; next_refresh_at: string | null; job_id?: string | null }
  coverage: { from: string; posts: number }; window: { from: string }; onRefreshed: () => void
}) {
  const [run, setRun] = React.useState(false)
  const api = React.useRef<WaypointsApi | null>(null)
  const start = async () => {
    setRun(true)
    /* 409: a read is already running, so follow that one instead of starting another. */
    const job_id = await depthApi.account.refresh().then((r) => r.job_id).catch(() => sync.job_id || null)
    if (!job_id) { setRun(false); return }
    const seen = new Set<string>()
    let begun = false
    await followJob(job_id, (j) => {
      const a = api.current; if (!a) return
      if (!begun) { a.begin('Refreshing your analysis', j.steps.map((s) => s.label)); begun = true }
      for (const s of j.steps) if (s.state !== 'todo' && !seen.has(s.key)) {
        seen.add(s.key); a.step(s.label); if (s.detail) a.log(s.detail)
      }
      if (j.status === 'done') a.done()
    })
    onRefreshed()
    setTimeout(() => setRun(false), 1600)
  }
  const wide = coverage.from > w.from
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <StatusPill state={run ? 'busy' : sync.state === 'failed' ? 'fail' : 'done'} total={90} left={run ? 45 : 0}
          idleLabel={sync.last_report_at ? `Updated ${fmtDay(sync.last_report_at)}` : 'Report ready'} doneLabel={sync.last_report_at ? `Updated ${fmtDay(sync.last_report_at)}` : 'Report ready'} busyLabel="Refreshing" />
        {wide && <span className="chip">Your public posts go back to {fmtDay(coverage.from)}</span>}
        <span className="text-[13px] text-[var(--mute)]">{coverage.posts} posts read{sync.next_refresh_at ? `, next refresh ${fmtDay(sync.next_refresh_at)}` : ''}</span>
        {!run && <Write><button type="button" onClick={start} className="text-[13px] font-semibold underline-offset-4 hover:underline">Refresh now</button></Write>}
      </div>
      {run && <div className="card p-4"><AgentWaypoints onReady={(a: WaypointsApi) => { api.current = a }} /></div>}
    </div>
  )
}

/* ── Overview ──────────────────────────────────────────────────────────── */

function Overview({ range, q, go, next }: { range: Range; q: UseQueryResult<AccountOverview>; go: (t: Tab, f?: Partial<PostQuery>) => void; next?: React.ReactNode }) {
  const narrow = useNarrow()
  const router = useRouter()
  const [open, setOpen] = React.useState<string | null>(null)
  const posts = useQuery({ queryKey: ['ss', 'v2', 'account', 'posts', '12m'], queryFn: () => depthApi.account.posts({ range: '12m', page_size: 200 }), staleTime: 300_000 })
  const fmts = useQuery({ queryKey: ['ss', 'v2', 'account', 'posts', range], queryFn: () => depthApi.account.posts({ range }), staleTime: 120_000, placeholderData: keepPreviousData })
  if (!q.data && q.isLoading) return <KpiSkeleton />
  if (q.isError || !q.data) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  const d = q.data
  const byCode = new Map((posts.data?.items || []).map((p) => [p.shortcode, p]))
  const fh = d.follower_history
  const fm = [...(fmts.data?.formats || [])].sort((x, y) => y.avg_er - x.avg_er)
  const net = (d.kpis[0] as Kpi & { net_growth?: number }).net_growth
  return (
    <div className="grid gap-6">
      {/* Bento: followers big with its growth line, four KPIs beside it, the fifth next to what to do. */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <RidgeCard className="h-full min-h-[300px] sm:col-span-2 lg:row-span-2"><div className="flex h-full flex-col gap-2 p-5">
          <span className="text-[13px] font-semibold text-[var(--ink2)]">Formats</span>
          {fm.length ? <>
            <b className="disp text-[28px] font-extrabold leading-tight">{TYPE_LABEL[fm[0].type]}s lead at {fm[0].avg_er}%</b>
            <div className="mt-auto"><FormatBars rows={fm.map((x) => ({ type: x.type, value: x.avg_er }))} metric="Engagement" fmt={(v) => `${v}%`} onPick={() => {}} height={narrow ? 150 : 170} /></div>
          </> : <Skeleton className="mt-auto h-[170px] rounded-2xl" />}
        </div></RidgeCard>
        {d.kpis.slice(1, 5).map((k) => <KpiCard key={k.key} k={k} />)}
        <KpiCard k={d.kpis[0]} sub={net != null ? `${net >= 0 ? '+' : ''}${fmtNum(net)} in ${range === '12m' ? '12 months' : range.replace('d', ' days')}` : undefined} />
        <div className="sm:col-span-2 lg:col-span-3">{next}</div>
      </div>
      <div id="ss-panel" className="empty:hidden" />
      <Glance d={d} byCode={byCode} range={range} />


    </div>
  )
}

function KpiSkeleton() {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-[176px] rounded-[26px]" />)}</div>
}

/** Top and bottom posts on the MetalForge card-carousel, the current card described beside it. */
function TopPosts({ range }: { range: Range }) {
  const router = useRouter()
  const [which, setWhich] = React.useState<'Top 10' | 'Bottom 10'>('Top 10')
  const [i, setI] = React.useState(0)
  const q = useQuery({ queryKey: ['ss', 'v2', 'account', 'posts', range], queryFn: () => depthApi.account.posts({ range }), staleTime: 120_000, placeholderData: keepPreviousData })
  const list = (which === 'Top 10' ? q.data?.top10 : q.data?.bottom10) || []
  const cur = list[Math.min(i, list.length - 1)]
  return (
    <Block title="Your best and worst posts"
      right={<Segmented options={['Top 10', 'Bottom 10']} value={which} onChange={(v: string) => { setWhich(v as typeof which); setI(0) }} />}
>
      {!q.data ? <Skeleton className="h-[320px] rounded-[22px]" /> : list.length < 3 ? <p className="text-[14px] text-[var(--mute)]">Fewer than three posts in this period.</p> : (
        <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <CardCarousel key={which + range} images={list.map((p) => p.thumb)} onIndexChange={setI} className="h-[400px]" tune={{ hfrac: '0.82' }} />
          {cur && (
            <div className="grid content-start gap-3">
              <div className="flex items-center gap-2"><span className="num">{which === 'Top 10' ? i + 1 : list.length - i}</span><TypeBadge type={TYPE_LABEL[cur.type]} />
                <span className="text-[13px] text-[var(--mute)]">{fmtDay(cur.posted_at)}</span></div>
              <p className="line-clamp-2 text-[16px] font-semibold">{cur.caption}</p>
              <div className="grid grid-cols-3 gap-2">
                {[['Engagement', `${fmtPct(cur.er_pct)}`], ['Likes', fmtNum(cur.likes)], [cur.views != null ? 'Views' : 'Comments', fmtNum(cur.views ?? cur.comments)]].map(([l, v]) => (
                  <div key={l} className="rounded-2xl bg-[var(--stage)] p-3"><div className="text-[12px] text-[var(--mute)]">{l}</div><b className="text-[20px] tabular-nums">{v}</b></div>
                ))}
              </div>
              <button type="button" onClick={() => router.push(postHref(cur.shortcode))} className="w-fit text-[14px] font-semibold underline-offset-4 hover:underline">Open this post</button>
            </div>
          )}
        </div>
      )}
    </Block>
  )
}

/** Every post in the period, as a grid; a tap opens the post. */
function PostGrid({ range }: { range: Range }) {
  const [shown, setShown] = React.useState(12)
  const q = useQuery({ queryKey: ['ss', 'v2', 'account', 'posts', range, {}], queryFn: () => depthApi.account.posts({ range }), staleTime: 120_000, placeholderData: keepPreviousData })
  if (!q.data) return <Skeleton className="h-[320px] rounded-[28px]" />
  const items = q.data.items
  return (
    <section className="grid gap-4">
      <h2 className="disp text-[24px] font-extrabold leading-tight">Your posts <span className="text-[var(--mute)]">{q.data.total}</span></h2>
      <motion.div layout className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {items.slice(0, shown).map((x) => <PostThumb key={x.shortcode} post={x} href={postHref(x.shortcode)} preview />)}
      </motion.div>
      {items.length > shown && (
        <button type="button" onClick={() => setShown((n) => n + 12)} className="mx-auto h-10 rounded-full border border-[var(--line2)] px-5 text-[14px] font-semibold hover:bg-[var(--stage)]">
          Show {Math.min(12, items.length - shown)} more
        </button>
      )}
    </section>
  )
}

/** The page's one big ask, between the analysis and the posts: built on the strongest finding. */
function MiddleCta() {
  const review = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('review')
  const q = useQuery({ queryKey: ['ss', 'account', 'findings'], queryFn: sellApi.findings, enabled: !review, staleTime: 5 * 60_000 })
  const list = (review ? FX_FINDINGS : q.data)?.findings || []
  const f = list.find((x) => !/-\d/.test(x.title)) || list[0]
  return f ? <CreatorCta finding={f} review={review} /> : null
}

/* ── At a glance: small versions of every analysis; any one opens to full size in place ── */

type GTile = { id: string; title: string; mini: React.ReactNode; full: React.ReactNode }
const SPRING = { type: 'spring' as const, stiffness: 300, damping: 32 }

function Glance({ d, byCode, range }: { d: AccountOverview; byCode: Map<string, Post>; range: Range }) {
  const router = useRouter()
  const p = usePalette()
  const [open, setOpen] = React.useState<string | null>(null)
  const [lift, setLift] = React.useState<string | null>(null)
  const timing = useQuery({ queryKey: ['ss', 'v2', 'account', 'timing', range], queryFn: () => depthApi.account.timing(range), staleTime: 120_000, placeholderData: keepPreviousData })
  const aud = useQuery({ queryKey: ['ss', 'v2', 'account', 'audience', range], queryFn: () => depthApi.account.audience(range), staleTime: 120_000, placeholderData: keepPreviousData })
  const bench = useQuery({ queryKey: ['ss', 'v2', 'account', 'benchmarks', range], queryFn: () => depthApi.account.benchmarks(range), staleTime: 300_000, placeholderData: keepPreviousData })
  const posts = useQuery({ queryKey: ['ss', 'v2', 'account', 'posts', range], queryFn: () => depthApi.account.posts({ range }), staleTime: 120_000, placeholderData: keepPreviousData })
  const drivers = d.drivers.filter((x) => !x.small_sample)
  const slot = timing.data?.best_slots[0]
  const pd = posts.data
  const wait = <Skeleton className="h-[110px] rounded-2xl" />
  const tiles: GTile[] = [
    { id: 'lift', title: 'What lifts your reach',
      mini: <ul className="grid gap-2">{drivers.slice(0, 3).map((x) => (
        <li key={x.key} className="flex items-baseline gap-3"><b className={cn('w-[64px] shrink-0 text-[18px] font-extrabold tabular-nums', x.lift_pct < 0 && 'text-[#b42318] dark:text-[#ff8a80]')}>{x.lift_pct > 0 ? '+' : ''}{Math.round(x.lift_pct)}%</b>
          <span className="truncate text-[13px] font-semibold text-[var(--ink2)]">{x.label}</span></li>))}</ul>,
      full: <div className="grid gap-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{drivers.slice(0, 4).map((x) => <LiftTile key={x.key} label={x.label} pct={x.lift_pct} n={x.n_with} active={lift === x.key} onClick={() => setLift(lift === x.key ? null : x.key)} />)}</div>
        {lift && <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">{(d.drivers.find((x) => x.key === lift)?.shortcodes || []).map((sc) => byCode.get(sc)).filter(Boolean).map((x) => <PostThumb key={x!.shortcode} post={x!} href={postHref(x!.shortcode)} preview />)}</div>}
        <button type="button" onClick={() => router.push(`/planner/new?driver=${drivers[0]?.key ?? ''}`)} className="w-fit text-[14px] font-semibold underline-offset-4 hover:underline">Plan posts with this</button>
      </div> },
    { id: 'time', title: 'Best time to post',
      mini: slot ? <div className="grid gap-1"><b className="disp text-[34px] font-extrabold leading-none">{WD[slot.weekday]} {hh(slot.hour)}</b>
        <span className="text-[13px] font-semibold text-[var(--mute)]">{slot.avg_er}% engagement</span>
        <div className="mt-2 flex gap-1.5">{(timing.data?.best_slots || []).slice(1).map((s, i) => <span key={i} className="chip !py-1">{WD[s.weekday]} {hh(s.hour)}</span>)}</div></div> : wait,
      full: <Timing range={range} /> },
    { id: 'aud', title: 'Your audience',
      mini: aud.data ? <div className="grid gap-3">{d.kpis[5] && <div className="flex items-baseline gap-2"><b className="disp text-[30px] font-extrabold leading-none tabular-nums">{d.kpis[5].value != null && d.kpis[5].value > 0 ? '+' : ''}{d.kpis[5].value != null ? Math.round(d.kpis[5].value) : '–'}</b><span className="text-[13px] font-semibold text-[var(--mute)]">comment sentiment</span></div>}<SplitBar parts={aud.data.comment_languages.map((l, i) => ({ label: l.lang, value: l.share, color: [p.ink, p.reel, p.carousel, p.neutral][i] || p.neutral }))} /></div> : wait,
      full: <Audience range={range} /> },
    { id: 'bench', title: 'Against similar brands',
      mini: bench.data ? <div className="grid gap-3"><p className="line-clamp-3 text-[16px] font-bold leading-snug">{bench.data.rank_line}</p>
        <div className="flex flex-wrap gap-1.5">{bench.data.gauges.slice(0, 2).map((g) => <span key={g.key} className="chip !py-1">{g.label || g.key} {g.percentile ?? '–'}th</span>)}</div></div> : wait,
      full: <Benchmarks range={range} /> },
    { id: 'best', title: 'Best and worst posts',
      mini: pd ? <div className="grid grid-cols-3 gap-2">{pd.top10.slice(0, 3).map((x) => <PostThumb key={x.shortcode} post={x} href={postHref(x.shortcode)} preview />)}</div> : wait,
      full: <TopPosts range={range} /> },
  ]
  return (
    <LayoutGroup>
      <div className="grid grid-flow-row-dense grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((t) => {
          const on = open === t.id
          return (
            <motion.section layout transition={SPRING} key={t.id} className={cn('card overflow-hidden p-5', on && 'col-span-full')}>
              <motion.header layout="position" className="flex items-center justify-between gap-2">
                <h3 className="text-[15px] font-bold">{t.title}</h3>
                <button type="button" onClick={() => setOpen(on ? null : t.id)} aria-label={on ? 'Make smaller' : 'Open'} aria-expanded={on}
                  className="grid size-8 place-items-center rounded-full text-[var(--mute)] transition-colors hover:bg-[var(--stage)] hover:text-[var(--ink)]">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    {on ? <path d="M9 4v5H4M15 20v-5h5M9 9 4 4M15 15l5 5" /> : <path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6" />}
                  </svg>
                </button>
              </motion.header>
              <AnimatePresence mode="popLayout" initial={false}>
                {on
                  ? <motion.div key="full" layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, delay: 0.1 }} className="mt-5">{t.full}</motion.div>
                  : <motion.div key="mini" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-4 min-h-[110px] cursor-pointer" onClick={() => setOpen(t.id)}>{t.mini}</motion.div>}
              </AnimatePresence>
            </motion.section>
          )
        })}
      </div>
    </LayoutGroup>
  )
}

/* ── Content ───────────────────────────────────────────────────────────── */

const ANY = 'Any'
function Content({ range, filter, setFilter }: { range: Range; filter: Partial<PostQuery>; setFilter: (f: Partial<PostQuery>) => void }) {
  const narrow = useNarrow()
  const router = useRouter()
  const p = usePalette()
  const view = 'Grid' as 'Table' | 'Grid'
  const q = useQuery({ queryKey: ['ss', 'v2', 'account', 'posts', range, filter], queryFn: () => depthApi.account.posts({ range, ...filter }), staleTime: 120_000, placeholderData: keepPreviousData })
  const d = q.data
  const f = (k: keyof PostQuery, v: string) => setFilter({ ...filter, [k]: v === ANY ? undefined : v })
  const cols: Col<Post>[] = [
    { key: 'post', label: 'Post', render: (r) => (
      <span className="flex min-w-[220px] items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={r.thumb} alt="" className="size-11 rounded-[10px] object-cover" loading="lazy" />
        <span className="min-w-0"><span className="block truncate font-semibold">{r.caption}</span><span className="text-[12px] text-[var(--mute)]">{r.theme}</span></span>
      </span>) },
    { key: 'posted_at', label: 'Date', render: (r) => fmtDay(r.posted_at), sort: (r) => r.posted_at },
    { key: 'type', label: 'Format', render: (r) => <TypeBadge type={TYPE_LABEL[r.type]} />, sort: (r) => r.type },
    { key: 'views', label: 'Views', align: 'right', render: (r) => fmtNum(r.views), sort: (r) => r.views ?? -1 },
    { key: 'likes', label: 'Likes', align: 'right', render: (r) => fmtNum(r.likes), sort: (r) => r.likes },
    { key: 'comments', label: 'Comments', align: 'right', render: (r) => fmtNum(r.comments), sort: (r) => r.comments },
    { key: 'er', label: 'ER', align: 'right', render: (r) => <b>{fmtPct(r.er_pct)}</b>, sort: (r) => r.er_pct },
    { key: 'sent', label: 'Sentiment', align: 'right', render: (r) => r.sentiment ? <span style={{ color: r.sentiment.score >= 50 ? p.good : r.sentiment.score < 20 ? p.bad : undefined }}>{r.sentiment.score > 0 ? '+' : ''}{r.sentiment.score}</span> : '–', sort: (r) => r.sentiment?.score ?? -999 },
    { key: 'collab', label: 'Collab', render: (r) => (r.collab ? <span className="chip !py-1">@{r.collab_with[0]}</span> : <span className="text-[var(--mute)]">–</span>), sort: (r) => Number(r.collab) },
    { key: 'lang', label: 'Language', render: (r) => r.language.toUpperCase(), sort: (r) => r.language },
  ]
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <SelectMenu label="Format" options={[ANY, 'reel', 'carousel', 'post']} value={filter.type || ANY} onChange={(v: string) => f('type', v)} />
        <SelectMenu label="Theme" options={[ANY, ...(d?.facets.themes || [])]} value={filter.theme || ANY} onChange={(v: string) => f('theme', v)} />
        <SelectMenu label="Language" options={[ANY, 'en', 'ar', 'mixed']} value={filter.language || ANY} onChange={(v: string) => f('language', v)} />
        <SelectMenu label="Collab" options={[ANY, 'true', 'false']} value={filter.collab || ANY} onChange={(v: string) => f('collab', v)} />
      </div>

      {!q.data ? <Skeleton className="h-[420px] rounded-[28px]" /> : q.isError || !d ? <ErrorState error={q.error} onRetry={() => q.refetch()} /> : (
        <>
          <Block title={`${d.total} posts`} line={d.total ? undefined : 'No posts match these filters in this period.'}>
            {view === 'Table'
              ? <div className="max-h-[560px] overflow-y-auto"><SortTable rows={d.items} cols={cols} rowKey={(r) => r.shortcode} onRow={(r) => router.push(postHref(r.shortcode))} initial={{ key: 'posted_at', dir: -1 }} /></div>
              : <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">{d.items.map((x) => <PostThumb key={x.shortcode} post={x} href={postHref(x.shortcode)} />)}</div>}
          </Block>

          <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
            <Block title="When you post, and how it lands">
              <TimeScatter points={d.scatter} onPick={(sc) => router.push(postHref(sc))} height={narrow ? 280 : 440} />
            </Block>
            <div className="grid gap-6">
              <Block title="Formats">
                <div className="grid gap-4 sm:grid-cols-2 sm:gap-2">
                  <FormatBars rows={d.formats.map((x) => ({ type: x.type, value: x.avg_er }))} metric="Engagement" fmt={(v) => `${v}%`} onPick={(t) => f('type', t)} height={170} />
                  <FormatBars rows={d.formats.map((x) => ({ type: x.type, value: x.n }))} metric="Posts" fmt={(v) => String(v)} onPick={(t) => f('type', t)} height={170} />
                </div>
              </Block>
              <Block title="Themes">
                <RankBars rows={d.themes.map((t) => ({ key: t.theme, label: t.theme, value: t.avg_er, sub: `${t.n} posts` }))} fmt={(v) => `${v}%`}
                  onPick={(t) => f('theme', t)} />
              </Block>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

/* ── Timing ────────────────────────────────────────────────────────────── */

function Timing({ range }: { range: Range }) {
  const router = useRouter()
  const q = useQuery({ queryKey: ['ss', 'v2', 'account', 'timing', range], queryFn: () => depthApi.account.timing(range), staleTime: 120_000, placeholderData: keepPreviousData })
  if (q.isLoading) return <Skeleton className="h-[420px] rounded-[28px]" />
  if (q.isError || !q.data) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  const d = q.data
  return (
    <div className="grid gap-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {d.best_slots.map((s, i) => (
          <div key={i} className={cn('grid gap-1 rounded-[22px] p-5', i === 0 ? 'bg-[var(--lime)]' : 'bg-[var(--stage)]')}>
            <span className="text-[13px] font-semibold text-[var(--ink2)]">Best slot {i + 1}</span>
            <b className="disp text-[30px] font-extrabold leading-none">{WD[s.weekday]} {hh(s.hour)}</b>
            <span className="text-[13px] text-[var(--ink2)] tabular-nums">{s.avg_er}% engagement, {s.n} post{s.n === 1 ? '' : 's'}</span>
          </div>
        ))}
      </div>
      <Block title="When your audience engages"
        action={<button type="button" onClick={() => router.push('/planner/new?slots=best')} className="text-[14px] font-semibold text-[var(--ink2)] underline-offset-4 hover:underline">Plan posts in these slots</button>}>
        <Heatmap grid={d.heatmap} counts={d.counts} best={d.best_slots} />
      </Block>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Block title="Cadence">
          <CadenceChart rows={d.cadence} />
        </Block>
        <Block title="Longest gaps">
          <ul className="grid gap-2">
            {d.gap_days.map((g) => (
              <li key={g.from} className="flex items-center justify-between rounded-2xl bg-[var(--stage)] px-4 py-3">
                <span className="text-[14px] font-semibold">{fmtDay(g.from)} to {fmtDay(g.to)}</span>
                <b className="tabular-nums">{g.days} days</b>
              </li>
            ))}
            {!d.gap_days.length && <li className="text-[14px] text-[var(--mute)]">No gap longer than four days.</li>}
          </ul>
        </Block>
      </div>
    </div>
  )
}

/* ── Audience ──────────────────────────────────────────────────────────── */

function Audience({ range }: { range: Range }) {
  const p = usePalette()
  const router = useRouter()
  const q = useQuery({ queryKey: ['ss', 'v2', 'account', 'audience', range], queryFn: () => depthApi.account.audience(range), staleTime: 120_000, placeholderData: keepPreviousData })
  if (q.isLoading) return <Skeleton className="h-[420px] rounded-[28px]" />
  if (q.isError || !q.data) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  const d = q.data
  return (
    <div className="grid gap-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Block title="Comment languages">
          <SplitBar parts={d.comment_languages.map((l, i) => ({ label: l.lang, value: l.share, color: [p.ink, p.reel, p.carousel, p.neutral][i] || p.neutral }))} />
        </Block>
        <Block title="Sentiment over time">
          <StackedArea rows={d.sentiment_over_time} keys={[{ key: 'pos', label: 'Positive', color: p.good }, { key: 'neu', label: 'Neutral', color: p.neutral }, { key: 'neg', label: 'Negative', color: p.bad }]} />
        </Block>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{d.oauth.map((o) => <OAuthTile key={o.key} label={o.label} />)}</div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Block title="Top commenters">
          <ol className="grid gap-2">{d.top_commenters.map((c, i) => (
            <li key={c.username} className="flex items-center gap-3"><span className="w-5 text-[12px] font-bold text-[var(--mute)]">{i + 1}</span>
              <Avatar name={c.username} size={30} /><span className="min-w-0 flex-1 truncate text-[14px] font-semibold">@{c.username}</span><b className="tabular-nums">{c.comments}</b></li>))}
          </ol>
        </Block>
        <Block title="Creators you tagged"
          action={<button type="button" onClick={() => router.push('/match?like=tagged')} className="text-[14px] font-semibold text-[var(--ink2)] underline-offset-4 hover:underline">Find more like them</button>}>
          <ul className="grid gap-2">{d.tagged_creators.map((c) => (
            <li key={c.username} className="flex items-center gap-3"><Avatar src={c.avatar} name={c.username} size={34} />
              <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-semibold">@{c.username}</span>
                <span className="text-[12px] text-[var(--mute)]">{fmtFollowers(c.followers, ' · ')}{c.posts} posts with you</span></span>
              {c.in_our_db && <span className="chip l !py-1">In our DB</span>}</li>))}
          </ul>
        </Block>
        <Block title="Hashtags">
          <SortTable dense rows={d.hashtags} rowKey={(r) => r.tag} initial={{ key: 'er', dir: -1 }} cols={[
            { key: 'tag', label: 'Tag', render: (r) => <span className="font-semibold">{r.tag}</span> },
            { key: 'posts', label: 'Posts', align: 'right', render: (r) => r.posts, sort: (r) => r.posts },
            { key: 'er', label: 'ER', align: 'right', render: (r) => `${fmtPct(r.avg_er)}`, sort: (r) => r.avg_er },
          ]} />
        </Block>
      </div>
    </div>
  )
}

/* ── Benchmarks ────────────────────────────────────────────────────────── */

function Benchmarks({ range }: { range: Range }) {
  const q = useQuery({ queryKey: ['ss', 'v2', 'account', 'benchmarks', range], queryFn: () => depthApi.account.benchmarks(range), staleTime: 300_000, placeholderData: keepPreviousData })
  if (q.isLoading) return <Skeleton className="h-[420px] rounded-[28px]" />
  if (q.isError || !q.data) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  const d = q.data
  const f = (k: string, v: number | null) => (v == null ? '–' : k === 'er' ? `${v}%` : k === 'growth' ? `${v}%` : k === 'views' ? fmtNum(v) : v.toFixed(1))
  return (
    <div className="grid gap-6">
      <div className="stage grid gap-2 p-6 sm:p-8">
        <span className="text-[13px] font-semibold text-[var(--mute)]">Against {d.peer_basis.n} similar brands: {d.peer_basis.category}, {d.peer_basis.country}, {d.peer_basis.size_band} followers</span>
        <p className="disp text-[24px] font-extrabold leading-tight sm:text-[30px]">{d.rank_line}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {d.gauges.map((g) => (
          <div key={g.key} className="card p-5"><Gauge rankLine={g.rank_line} percentile={g.percentile} label={g.label || g.key} value={f(g.key, g.value)} median={f(g.key, g.peer_median)} /></div>
        ))}
      </div>
      <Block title="Similar brands">
        <SortTable rows={d.peers} rowKey={(r) => r.username} initial={{ key: 'er', dir: -1 }} cols={[
          { key: 'brand', label: 'Brand', render: (r) => (
            <span className={cn('flex items-center gap-3', r.is_you && 'font-bold')}><Avatar src={r.logo} name={r.full_name} size={30} />
              <span><span className="block">{r.full_name}</span><span className="text-[12px] font-normal text-[var(--mute)]">@{r.username}</span></span>
              {r.is_you && <span className="chip l !py-0.5">You</span>}</span>) },
          { key: 'followers', label: 'Followers', align: 'right', render: (r) => fmtNum(r.followers), sort: (r) => r.followers },
          { key: 'er', label: 'ER', align: 'right', render: (r) => `${fmtPct(r.er_pct)}`, sort: (r) => r.er_pct },
          { key: 'growth', label: 'Growth', align: 'right', render: (r) => (r.growth_pct == null ? '–' : `${fmtPct(r.growth_pct)}`), sort: (r) => r.growth_pct ?? -99 },
          { key: 'ppw', label: 'Posts a week', align: 'right', render: (r) => r.posts_per_week, sort: (r) => r.posts_per_week },
        ]} />
      </Block>
    </div>
  )
}


/** One trait and what it does to engagement: the KPI card's look, a big signed number, tap for the posts. */
function LiftTile({ label, pct, n, active, onClick }: { label: string; pct: number; n: number; active: boolean; onClick: () => void }) {
  const up = pct >= 0
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={cn('rounded-[22px] text-left outline-none ring-[var(--ink)] focus-visible:ring-2', active && 'ring-2')}>
      <RidgeCard className="h-[140px]">
        <div className="flex h-full flex-col p-5">
          <span className="text-[13px] font-semibold text-[var(--ink2)]">{label}</span>
          <b className={cn('disp mt-auto text-[34px] font-extrabold leading-none tabular-nums', !up && 'text-[#b42318] dark:text-[#ff8a80]')}>{up ? '+' : ''}{Math.round(pct)}%</b>
          <span className="mt-1.5 text-[12px] font-semibold text-[var(--mute)]">{n} posts</span>
        </div>
      </RidgeCard>
    </button>
  )
}
