'use client'

import { fmtPct } from '@/components/ss/depth/charts'
import { fmtFollowers } from '@/components/ss/depth/charts'
/**
 * /competitors once built: you against your rivals. Tabs Share of voice, Content, Creators,
 * Head to head, and a change feed beside them. Every rival opens its own deep dive.
 */
import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, ArrowUpRight, Flame, Repeat, Sparkles, TrendingUp, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { compApi, compHref, type Brand, type CompetitorsExt } from '@/services/ssCompetitors'
import type { Range } from '@/services/ssDepth'
import { Segmented } from '../../mf'
import { Block, Delta, ExportMenu, PostThumb, RangeControl, useRange } from '../../depth/kit'
import { StackedArea, fmtNum, usePalette, type Palette } from '../../depth/charts'
import { Avatar, ErrorState, UpsellCard } from '../../ui'
import { SelectToggle } from '../../selection/SelectionTray'
import { reportPath } from '../../report/intel'
import { CompetitorFindingsTab, HireTheirCreatorsTab } from './CompetitorFindings'

const TABS = ['What we found', 'Share of voice', 'Content', 'Creators', 'Hire their creators', 'Head to head'] as const
type Tab = typeof TABS[number]
const name = (b: Pick<Brand, 'full_name' | 'username'> | undefined, u = '') => b?.full_name || b?.username || u
export const brandColor = (brands: Brand[], u: string, p: Palette) => {
  const b = brands.find((x) => x.username === u)
  if (b?.is_you) return p.lime
  const rivals = brands.filter((x) => !x.is_you)
  return [p.ink, p.reel, p.carousel, p.post, p.story, '#7c5cd6', '#8b8e87', '#c79a16'][Math.max(0, rivals.findIndex((x) => x.username === u))]
}
const fmtMetric = (k: string, v: number | null | undefined) => v == null ? 'Not posted' : k === 'er_pct' || k === 'reel_share_pct' ? `${(+v).toFixed(1)}%` : k === 'posts_per_week' ? String(v) : fmtNum(v)

export function CompetitorsOverview() {
  const [range, setRange] = useRange('90d')
  const [tab, setTab] = React.useState<Tab>('What we found')
  const q = useQuery({ queryKey: ['ss', 'v2', 'competitors', range], queryFn: () => compApi.ext(range), staleTime: 60_000 })
  React.useEffect(() => { const t = new URLSearchParams(window.location.search).get('tab'); const m = TABS.find((x) => x.toLowerCase().replace(/ /g, '') === t); if (m) setTab(m) }, [])
  const go = (t: Tab) => { setTab(t); const u = new URL(window.location.href); u.searchParams.set('tab', t.toLowerCase().replace(/ /g, '')); window.history.replaceState(null, '', u) }
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  const d = q.data
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <BrandStrip brands={d?.brands} />
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center gap-3 border-b border-[var(--line)] bg-[var(--bg)]/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <div className="max-w-full overflow-x-auto"><Segmented options={[...TABS]} value={tab} onChange={(v: string) => go(v as Tab)} /></div>
        <div className="ml-auto flex min-w-0 max-w-full items-center gap-2">
          <div className="min-w-0 overflow-x-auto"><RangeControl value={range} onChange={setRange} /></div>
          <ExportMenu filename={`competitors-report-${range}`} pdfPath={reportPath('competitors', range)} items={['PDF']} />
        </div>
      </div>
      {!d ? <div className="grid gap-4"><Skeleton className="h-[360px] rounded-[28px]" /><Skeleton className="h-[240px] rounded-[28px]" /></div> : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
            {tab === 'What we found' && <CompetitorFindingsTab range={range} />}
            {tab === 'Hire their creators' && <HireTheirCreatorsTab range={range} />}
            {tab === 'Share of voice' && <Sov d={d} />}
            {tab === 'Content' && <ContentTab d={d} />}
            {tab === 'Creators' && <CreatorsTab d={d} range={range} />}
            {tab === 'Head to head' && <H2HTab d={d} range={range} />}
          </div>
          <Feed d={d} />
        </div>
      )}
    </div>
  )
}

function BrandStrip({ brands }: { brands?: Brand[] }) {
  if (!brands) return <Skeleton className="h-[92px] rounded-[28px]" />
  const you = brands.find((b) => b.is_you)
  return (
    <section className="stage flex items-center gap-4 overflow-x-auto p-4 sm:p-5">
      {you && (
        <div className="flex shrink-0 items-center gap-3 pr-2">
          <Avatar src={you.logo} name={you.username} size={52} className="ring-4 ring-[var(--lime)]" />
          <span><b className="block text-[15px]">You</b><span className="text-[12px] text-[var(--mute)]">{fmtFollowers(you.followers)}</span></span>
        </div>
      )}
      <span className="shrink-0 text-[13px] font-bold text-[var(--mute)]">vs</span>
      {brands.filter((b) => !b.is_you).map((b) => (
        <Link key={b.username} href={compHref(b.username)} className="group flex shrink-0 items-center gap-3 rounded-full bg-[var(--bg)] py-1.5 pl-1.5 pr-4 transition-colors hover:bg-[var(--ink)] hover:text-[var(--bg)]">
          <Avatar src={b.logo} name={b.username} size={40} />
          <span className="leading-tight"><b className="block text-[14px]">{name(b)}</b><span className="text-[12px] opacity-60">{fmtNum(b.followers)}</span></span>
          <ArrowUpRight className="size-4 opacity-40 group-hover:opacity-100" />
        </Link>
      ))}
    </section>
  )
}

function Sov({ d }: { d: CompetitorsExt }) {
  const p = usePalette()
  const rows = d.sov_series.map((r) => ({ ...r, week: r.d }))
  const now = [...d.sov_now].sort((a, b) => (b.share_pct ?? 0) - (a.share_pct ?? 0))
  const max = Math.max(1, ...now.map((x) => x.share_pct ?? 0))
  const you = now.find((x) => x.is_you); const lead = now[0]
  const leadB = d.brands.find((b) => b.username === lead?.username)
  return (
    <>
      <Block title="Share of voice" line="Creator posts tagging each brand over time, and each brand's share now">
        <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <StackedArea rows={rows} keys={d.brands.map((b) => ({ key: b.username, label: name(b), color: brandColor(d.brands, b.username, p) }))} height={260} pct={false} />
          <ul className="grid gap-3">
            {now.map((x, i) => {
              const b = d.brands.find((y) => y.username === x.username)
              return (
                <li key={x.username} className="grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3 animate-in fade-in slide-in-from-right-2 fill-mode-both" style={{ animationDelay: `${i * 70}ms` }}>
                  <Avatar src={x.logo} name={x.username} size={36} className={x.is_you ? 'ring-2 ring-[var(--lime)]' : ''} />
                  <span className="grid min-w-0 gap-1">
                    <span className="flex items-baseline justify-between gap-2 text-[13px]"><b className="truncate">{x.is_you ? 'You' : name(b, x.username)}</b><span className="text-[12px] text-[var(--mute)]">{x.at_least ? 'At least ' : ''}{x.creator_posts} posts</span></span>
                    <span className="h-2.5 overflow-hidden rounded-full bg-[var(--stage)]"><span className="block h-full rounded-full transition-[width] duration-700" style={{ width: `${((x.share_pct ?? 0) / max) * 100}%`, background: brandColor(d.brands, x.username, p) }} /></span>
                    {x.note && <span className="text-[11px] leading-snug text-[var(--mute)]">{x.note}</span>}
                  </span>
                  <b className="disp w-14 text-right text-[18px] tabular-nums">{x.share_pct == null ? '' : fmtPct(x.share_pct)}</b>
                </li>
              )
            })}
          </ul>
        </div>
      </Block>
      {you && lead && !lead.is_you && (
        <UpsellCard moment="competitor_gap" eyebrow="The gap" icon="chart"
          title={`${name(leadB)} gets ${lead.creator_posts} creator posts to your ${you.creator_posts}. Close the gap?`}
          line="We book the same kind of creators for you, through Following." cta="Book their creators with us" doneLabel="We will call you" payload={{ rival: lead.username }} />
      )}
    </>
  )
}

function ContentTab({ d }: { d: CompetitorsExt }) {
  const cols = d.brands
  return (
    <>
      <Block title="Side by side" line="Best in each row in lime. Tap a brand to open its deep dive.">
        <div className="-mx-2 overflow-x-auto">
          <table className="w-full min-w-[620px] border-separate border-spacing-0 text-[13px]">
            <thead><tr><th className="sticky left-0 bg-[var(--bg)] px-2 pb-3 text-left text-[12px] font-semibold text-[var(--mute)]">Metric</th>
              {cols.map((b) => (
                <th key={b.username} className="px-2 pb-3 text-right">
                  {b.is_you ? <span className="inline-flex items-center gap-2 font-bold"><Avatar src={b.logo} name={b.username} size={24} />You</span>
                    : <Link href={compHref(b.username)} className="inline-flex items-center gap-2 font-bold hover:underline"><Avatar src={b.logo} name={b.username} size={24} />{name(b)}</Link>}
                </th>))}</tr></thead>
            <tbody>
              {d.compare.rows.map((r) => (
                <tr key={r.metric}>
                  <td className="sticky left-0 border-t border-[var(--line)] bg-[var(--bg)] px-2 py-3 font-semibold">{r.label}</td>
                  {cols.map((b) => (
                    <td key={b.username} className="border-t border-[var(--line)] px-2 py-2 text-right tabular-nums">
                      <span className={cn('inline-block rounded-full px-2.5 py-1', r.best === b.username && 'bg-[var(--lime)] font-bold text-[#111]', b.is_you && r.best !== b.username && 'font-bold')}>{fmtMetric(r.metric, r.values[b.username])}</span>
                    </td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Block>
      <div className="grid gap-4 md:grid-cols-2">
        {d.brands.filter((b) => !b.is_you).map((b) => <RivalCard key={b.username} b={b} d={d} />)}
      </div>
    </>
  )
}

function RivalCard({ b, d }: { b: Brand; d: CompetitorsExt }) {
  const v = (k: string) => d.compare.rows.find((r) => r.metric === k)?.values[b.username] ?? null
  const you = d.brands.find((x) => x.is_you)
  const yv = (k: string) => (you ? d.compare.rows.find((r) => r.metric === k)?.values[you.username] ?? null : null)
  const deep = useQuery({ queryKey: ['ss', 'v2', 'competitor', b.username, '90d'], queryFn: () => compApi.deep(b.username, '90d'), staleTime: 300_000 })
  return (
    <article className="card grid content-start gap-4 p-5">
      <Link href={compHref(b.username)} className="group flex items-center gap-3">
        <Avatar src={b.logo} name={b.username} size={46} />
        <span className="min-w-0 flex-1"><b className="block truncate text-[17px]">{name(b)}</b><span className="text-[12px] text-[var(--mute)]">@{b.username}</span></span>
        <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--mute)] group-hover:text-[var(--ink)]">Deep dive<ArrowRight className="size-4" /></span>
      </Link>
      <dl className="grid grid-cols-3 gap-2">
        {[['posts_per_week', 'posts a week'], ['er_pct', 'engagement'], ['unique_creators', 'creators']].map(([k, l]) => (
          <div key={k} className="rounded-2xl bg-[var(--stage)] p-3">
            <dd className="disp text-[20px] font-extrabold leading-none tabular-nums">{fmtMetric(k, v(k))}</dd>
            <dt className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-[var(--mute)]">{l}{yv(k) != null && v(k) ? <Delta pct={+(((yv(k)! - v(k)!) / v(k)!) * 100).toFixed(0)} className="ml-auto scale-90" /> : null}</dt>
          </div>
        ))}
      </dl>
      <div className="grid grid-cols-3 gap-2">
        {deep.data ? deep.data.content.best.slice(0, 3).map((p) => <PostThumb key={p.shortcode} post={p} href={compHref(b.username) + '?tab=content'} />)
          : [0, 1, 2].map((i) => <Skeleton key={i} className="aspect-[4/5] rounded-[18px]" />)}
      </div>
      <span className="text-[12px] text-[var(--mute)]">Deltas show you against them.</span>
    </article>
  )
}

function CreatorsTab({ d, range }: { d: CompetitorsExt; range: Range }) {
  const ov = useQuery({ queryKey: ['ss', 'v2', 'competitors', 'overlap', range], queryFn: () => compApi.overlap(range), staleTime: 60_000 })
  const p = usePalette()
  if (ov.isLoading) return <Skeleton className="h-[420px] rounded-[28px]" />
  if (ov.isError) return <ErrorState error={ov.error} onRetry={() => ov.refetch()} />
  const o = ov.data!
  const lbl = (u: string) => { const b = d.brands.find((x) => x.username === u); return b?.is_you ? 'You' : name(b, u) }
  const maxM = Math.max(1, ...o.matrix.flat())
  return (
    <>
      <Block title="Creators who post for more than one of you" line="They already know the category. Add any of them to your selection to get their prices.">
        {!o.creators.length ? <p className="rounded-2xl bg-[var(--stage)] p-5 text-[14px] text-[var(--mute)]">No creator posted for two of these brands in this period. Try a longer range.</p> : (
          <ul className="grid gap-2">
            {o.creators.map((c) => (
              <li key={c.username} className="flex flex-wrap items-center gap-3 rounded-2xl bg-[var(--stage)] p-3">
                <Avatar src={c.avatar} name={c.username} size={44} />
                <span className="min-w-0 flex-1"><b className="block truncate text-[14px]">@{c.username}</b><span className="text-[12px] text-[var(--mute)]">{fmtFollowers(c.followers)}{c.in_our_db ? ', bookable through us' : ''}</span></span>
                <span className="flex -space-x-2">{c.rivals.map((r) => { const b = d.brands.find((x) => x.username === r); return <Avatar key={r} src={b?.logo} name={r} size={28} className={cn('ring-2 ring-[var(--stage)]', b?.is_you && '!ring-[var(--lime)]')} /> })}</span>
                <span className="w-full text-[12px] text-[var(--mute)] sm:w-auto">{c.rivals.map(lbl).join(', ')}</span>
                {c.profile_id ? <SelectToggle profileId={c.profile_id} source="competitor" compact /> : <span className="text-[12px] text-[var(--mute)]">Not in our database</span>}
              </li>
            ))}
          </ul>
        )}
      </Block>
      <Block title="Who shares creators with whom" line="Creators posting for both brands in this period; the diagonal is each brand's total">
        <div className="-mx-2 overflow-x-auto">
          <table className="mx-2 border-separate border-spacing-1 text-[12px]">
            <thead><tr><th />{o.handles.map((h) => <th key={h} className="px-1 font-semibold text-[var(--mute)]"><span className="block max-w-[80px] truncate">{lbl(h)}</span></th>)}</tr></thead>
            <tbody>{o.handles.map((a, i) => (
              <tr key={a}><th className="pr-2 text-right font-semibold text-[var(--mute)]">{lbl(a)}</th>
                {o.matrix[i].map((v, j) => <td key={j} className="size-14 rounded-xl text-center font-bold tabular-nums" style={{ background: i === j ? 'var(--stage)' : p.ink, color: i === j ? 'var(--ink)' : p.bg, opacity: i === j ? 1 : 0.15 + (v / maxM) * 0.85 }}>{v}</td>)}</tr>
            ))}</tbody>
          </table>
        </div>
      </Block>
    </>
  )
}

function H2HTab({ d, range }: { d: CompetitorsExt; range: Range }) {
  const rivals = d.brands.filter((b) => !b.is_you)
  const [pick, setPick] = React.useState<string | undefined>(rivals[0]?.username)
  const q = useQuery({ queryKey: ['ss', 'v2', 'competitor', pick, range], queryFn: () => compApi.deep(pick!, range), enabled: !!pick, staleTime: 60_000 })
  const b = rivals.find((x) => x.username === pick)
  return (
    <>
      <div className="max-w-full overflow-x-auto"><Segmented options={rivals.map((r) => name(r))} value={name(b)} onChange={(v: string) => setPick(rivals.find((r) => name(r) === v)?.username)} /></div>
      {!q.data ? <Skeleton className="h-[420px] rounded-[28px]" /> : (
        <>
          <Block title={`You and ${name(b)}`} line="Metric by metric. Green where you are ahead." right={<Link href={compHref(pick!) + '?tab=headtohead'} className="text-[13px] font-semibold underline-offset-4 hover:underline">Full deep dive</Link>}>
            <ul className="grid gap-2 sm:grid-cols-2">
              {q.data.h2h.map((r) => (
                <li key={r.metric} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl bg-[var(--stage)] p-3">
                  <span className="text-[13px] font-semibold">{r.label}</span>
                  <Delta pct={r.metric === 'reel_share_pct' ? null : r.delta_pct} />
                  <span className="col-span-2 flex items-baseline gap-2 tabular-nums"><b className="disp text-[20px]">{fmtMetric(r.metric, r.you)}</b><span className="text-[12px] text-[var(--mute)]">you, {fmtMetric(r.metric, r.them)} them</span></span>
                </li>
              ))}
            </ul>
          </Block>
          <div className="grid gap-4 md:grid-cols-2">
            <Block title="Their best posts"><div className="grid grid-cols-3 gap-2">{q.data.top_posts.theirs.slice(0, 6).map((p) => <PostThumb key={p.shortcode} post={p} href={compHref(pick!) + '?tab=content'} />)}</div></Block>
            <Block title="Your best posts"><div className="grid grid-cols-3 gap-2">{q.data.top_posts.yours.slice(0, 6).map((p) => <PostThumb key={p.shortcode} post={p} href={`/intelligence/post/${p.shortcode}`} />)}</div></Block>
          </div>
        </>
      )}
    </>
  )
}

const FEED_ICON = { new_creators: Users, cadence: TrendingUp, viral_post: Flame, format: Repeat, campaign: Sparkles }

/** The week's changes, six at a time so the column never outruns the page; "See all" opens the rest. */
function Feed({ d }: { d: CompetitorsExt }) {
  const router = useRouter()
  const [all, setAll] = React.useState(false)
  const shown = all ? d.feed : d.feed.slice(0, 6)
  return (
    <aside className="card grid content-start gap-4 p-5 xl:sticky xl:top-20">
      <div><h3 className="text-[17px] font-bold">This week</h3><p className="text-[12px] text-[var(--mute)]">What moved, against the week before</p></div>
      {!d.feed.length ? <p className="text-[13px] text-[var(--mute)]">A quiet week: no rival changed pace, format or creators.</p> : (
        <ol className="relative grid gap-4 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-[var(--line)]">
          {shown.map((f, i) => {
            const I = FEED_ICON[f.kind] || Sparkles; const b = d.brands.find((x) => x.username === f.handle)
            return (
              <li key={i} className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-3 animate-in fade-in slide-in-from-bottom-1 fill-mode-both" style={{ animationDelay: `${i * 90}ms` }}>
                <span className="z-[1] grid size-8 place-items-center rounded-full bg-[var(--ink)] text-[var(--bg)]"><I className="size-4" /></span>
                <button type="button" onClick={() => router.push(compHref(f.handle) + (f.kind === 'new_creators' ? '?tab=creators' : f.kind === 'campaign' ? '?tab=campaigns' : '?tab=content'))} className="text-left">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--mute)]"><Avatar src={b?.logo} name={f.handle} size={16} />{new Date(f.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                  <span className="block text-[14px] font-semibold leading-snug hover:underline">{f.text.replace(/\d{4}-\d{2}-\d{2}/g, (x) => new Date(`${x}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }))}</span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
      {d.feed.length > 6 && (
        <button type="button" onClick={() => setAll((x) => !x)} className="justify-self-start text-[13px] font-semibold text-[var(--mute)] hover:text-[var(--ink)]">
          {all ? 'Show fewer' : `See all ${d.feed.length}`}</button>
      )}
    </aside>
  )
}
