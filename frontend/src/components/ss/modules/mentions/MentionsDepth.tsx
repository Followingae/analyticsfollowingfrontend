'use client'

import { fmtFollowers } from '@/components/ss/depth/charts'
/**
 * /mentions: creators who posted about the brand unpaid. Tabs Overview (KPIs, timeline by format,
 * top creators), Wall (every mention, filtered), Creators (leaderboard with Select), Reuse
 * rights (a board: Not asked, Asked, Approved). Every mention opens its deep dive.
 */
import * as React from 'react'
import Link from 'next/link'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, Eye, Heart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { mentionsApi, mentionHref, RIGHTS_LABEL, type LeaderRow, type MentionV2, type Rights, type WallFilter } from '@/services/ssMentions'
import type { Range } from '@/services/ssDepth'
import { creatorHref } from '@/services/ssMatch'
import { dirham, selectionApi, TRAY_KEY } from '@/services/ssSelection'
import { ActionButton, DarkroomCard, Segmented, ssToast } from '../../mf'
import { Block, ExportMenu, KpiCard, RangeControl, SortTable, useRange, type Col } from '../../depth/kit'
import { StackedArea, fmtNum, usePalette } from '../../depth/charts'
import { Avatar, EmptyState, ErrorState, TypeBadge, UpsellCard, useReadOnly } from '../../ui'
import { SelectToggle } from '../../selection/SelectionTray'
import { reportPath } from '../../report/intel'
import { MentionsFindings } from './MentionsFindings'

const TABS = ['Overview', 'Wall', 'Creators', 'Reuse rights'] as const
type Tab = typeof TABS[number]
const slug = (t: string) => t.toLowerCase().replace(/ /g, '')
const TYPE = { reel: 'Reel', post: 'Post', carousel: 'Carousel', story: 'Story' } as const
const day = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

export function MentionsDepth() {
  const [range, setRange] = useRange('90d')
  const [tab, setTab] = React.useState<Tab>('Overview')
  const [filter, setFilter] = React.useState<WallFilter>({})
  React.useEffect(() => { const t = new URLSearchParams(window.location.search).get('tab'); const m = TABS.find((x) => slug(x) === t); if (m) setTab(m) }, [])
  const go = (t: Tab, f: WallFilter = {}) => { setTab(t); setFilter(f); const u = new URL(window.location.href); u.searchParams.set('tab', slug(t)); window.history.replaceState(null, '', u) }
  const ov = useQuery({ queryKey: ['ss', 'v2', 'mentions', 'overview', range], queryFn: () => mentionsApi.overview(range), staleTime: 60_000 })
  if (ov.isError) return <ErrorState error={ov.error} onRetry={() => ov.refetch()} />
  if (ov.data && ov.data.coverage.mentions === 0) return <EmptyState icon="heart" title="No mentions yet" line="We check every week for posts that tag you. The first ones show here, with what they would have cost." />
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center gap-3 border-b border-[var(--line)] bg-[var(--bg)]/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <div className="max-w-full overflow-x-auto"><Segmented options={[...TABS]} value={tab} onChange={(v: string) => go(v as Tab)} /></div>
        <div className="ml-auto flex min-w-0 max-w-full items-center gap-2">
          <div className="min-w-0 overflow-x-auto"><RangeControl value={range} onChange={setRange} /></div>
          <ExportMenu filename={`mentions-${slug(tab)}-${range}`} csvPath={mentionsApi.csvPath(range, filter)} pdfPath={reportPath('mentions', range)} />
        </div>
      </div>
      {tab === 'Overview' && <><MentionsFindings range={range} /><Overview range={range} go={go} /></>}
      {tab === 'Wall' && <Wall range={range} filter={filter} setFilter={setFilter} />}
      {tab === 'Creators' && <Creators range={range} />}
      {tab === 'Reuse rights' && <RightsBoard />}
    </div>
  )
}

function Overview({ range, go }: { range: Range; go: (t: Tab, f?: WallFilter) => void }) {
  const p = usePalette()
  const ov = useQuery({ queryKey: ['ss', 'v2', 'mentions', 'overview', range], queryFn: () => mentionsApi.overview(range), staleTime: 60_000 })
  const wall = useQuery({ queryKey: ['ss', 'v2', 'mentions', 'wall', range, {}], queryFn: () => mentionsApi.wall(range, {}), staleTime: 60_000 })
  if (!ov.data) return <div className="grid gap-4"><div className="grid grid-cols-2 gap-3 lg:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-[176px] rounded-[24px]" />)}</div><Skeleton className="h-[300px] rounded-[28px]" /></div>
  const d = ov.data
  const value = d.kpis.find((k) => k.key === 'est_value')
  const featured = (wall.data?.items || []).filter((m) => m.media).sort((a, b) => (b.er_pct ?? 0) - (a.er_pct ?? 0)).slice(0, 6)
  const notInvited = d.leaderboard.filter((r) => r.in_our_db && !r.invited)
  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">{d.kpis.map((k, i) => <KpiCard key={k.key} k={k.key === 'est_value' ? { ...k, label: 'Estimated value' } : k} lime={k.key === 'est_value'} sub={k.key === 'est_value' ? 'What these posts would have cost' : i === 5 ? 'Bookable through Following' : undefined} />)}</div>
      <Block title="Mentions over time" line="By format. Stories are saved before they vanish once Instagram approves our app.">
        <StackedArea bars rows={d.timeline.map((r) => ({ ...r, week: r.d }))} pct={false} height={220}
          keys={(['reel', 'carousel', 'post', 'story'] as const).map((k) => ({ key: k, label: TYPE[k], color: p[k] }))} />
      </Block>
      {/* Chart full width; best posts and the leaderboard side by side, so no column runs empty. */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Block className="overflow-hidden" title="Their best posts about you" line="Highest engagement in this period" action={<button type="button" onClick={() => go('Wall')} className="inline-flex items-center gap-1 text-[13px] font-semibold">See every mention<ArrowRight className="size-4" /></button>}>
          {featured.length ? <div className="grid justify-items-center"><DarkroomCard images={featured.map((m) => m.media!)} /></div> : <Skeleton className="h-[300px] rounded-[24px]" />}
        </Block>
        <Block title="Who talks about you most" line="Tap a creator for their full profile" action={<button type="button" onClick={() => go('Creators')} className="inline-flex items-center gap-1 text-[13px] font-semibold">Every creator, {d.leaderboard.length}<ArrowRight className="size-4" /></button>}>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
            {d.leaderboard.slice(0, 6).map((r, i) => <LeaderCard key={r.username} r={r} rank={i} />)}
          </ul>
        </Block>
      </div>
      {notInvited.length > 0 && value?.value != null && (
        <UpsellCard moment="mentions" eyebrow="Turn fans into a campaign" icon="heart"
          title={`${notInvited.length} creators already love you. Their posts were worth ${dirham(fmtNum(Math.round(value.value / 100)))}.`}
          line="Select them and get their prices, or have us run a paid campaign with them." cta="Have us run it" doneLabel="We will call you" payload={{ creators: notInvited.map((r) => r.username) }} />
      )}
    </>
  )
}

function LeaderCard({ r, rank }: { r: LeaderRow; rank: number }) {
  return (
    <li className="flex items-center gap-3 rounded-2xl bg-[var(--stage)] p-3 animate-in fade-in slide-in-from-bottom-1 fill-mode-both" style={{ animationDelay: `${rank * 50}ms` }}>
      <span className="w-5 text-center text-[13px] font-bold text-[var(--mute)]">{rank + 1}</span>
      <Link href={`${creatorHref(r.username)}?from=mentions`} className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar src={r.avatar} name={r.username} size={40} />
        <span className="min-w-0"><b className="block truncate text-[14px]">@{r.username}</b><span className="text-[12px] text-[var(--mute)]">{r.mentions} mention{r.mentions === 1 ? '' : 's'}, {fmtFollowers(r.followers)}</span></span>
      </Link>
      {r.profile_id && <SelectToggle profileId={r.profile_id} source="mention" compact />}
    </li>
  )
}

const SENT = { pos: 'Positive', neu: 'Neutral', neg: 'Negative' } as const
const SIZES = { nano: 'Under 10K', micro: '10K to 100K', mid: '100K to 500K', macro: 'Over 500K' } as const

function FilterChips<K extends string>({ label, value, options, onChange }: { label: string; value?: string; options: Record<K, string>; onChange: (v?: K) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-[12px] font-semibold text-[var(--mute)]">{label}</span>
      {(Object.keys(options) as K[]).map((k) => (
        <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(value === k ? undefined : k)}
          className={cn('h-8 rounded-full border px-3 text-[12px] font-semibold', value === k ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line)] hover:border-[var(--ink)]')}>{options[k]}</button>
      ))}
    </div>
  )
}

function Wall({ range, filter, setFilter }: { range: Range; filter: WallFilter; setFilter: (f: WallFilter) => void }) {
  const q = useQuery({ queryKey: ['ss', 'v2', 'mentions', 'wall', range, filter], queryFn: () => mentionsApi.wall(range, filter), staleTime: 60_000 })
  const set = (p: Partial<WallFilter>) => setFilter({ ...filter, ...p })
  return (
    <>
      <div className="card grid gap-3 p-4">
        <FilterChips label="Format" value={filter.type} options={TYPE} onChange={(type) => set({ type })} />
        <FilterChips label="Comments" value={filter.sentiment} options={SENT} onChange={(sentiment) => set({ sentiment })} />
        <FilterChips label="Creator size" value={filter.size} options={SIZES} onChange={(size) => set({ size })} />
        <FilterChips label="Reuse" value={filter.rights} options={RIGHTS_LABEL} onChange={(rights) => set({ rights })} />
      </div>
      {!q.data ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-[4/5] rounded-[22px]" />)}</div>
        : !q.data.items.length ? <p className="rounded-[24px] bg-[var(--stage)] p-8 text-center text-[15px] text-[var(--mute)]">No mention fits those filters in this period.</p> : (
          <>
            <p className="text-[13px] text-[var(--mute)]">{q.data.total} mentions</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{q.data.items.map((m, i) => <MentionTile key={m.id} m={m} i={i} />)}</div>
          </>
        )}
    </>
  )
}

const RIGHTS_TONE: Record<Rights, string> = { not_asked: 'bg-white/90 text-[#111]', asked: 'bg-[#f5d06f] text-[#111]', approved: 'bg-[var(--lime)] text-[#111]' }

export function MentionTile({ m, i = 0 }: { m: MentionV2; i?: number }) {
  return (
    <Link href={mentionHref(m.id)} className="group relative block aspect-[4/5] overflow-hidden rounded-[22px] bg-[var(--stage)] animate-in fade-in zoom-in-95 fill-mode-both" style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {m.media && <img src={m.media} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />}
      <span className="absolute left-2.5 top-2.5"><TypeBadge type={TYPE[m.type]} /></span>
      <span className={cn('absolute right-2.5 top-2.5 rounded-full px-2 py-0.5 text-[11px] font-bold', RIGHTS_TONE[m.rights])}>{RIGHTS_LABEL[m.rights]}</span>
      <span className="absolute inset-x-2 bottom-2 grid gap-1.5 rounded-2xl bg-black/65 p-2.5 text-white backdrop-blur-sm">
        <span className="flex items-center gap-2"><Avatar src={m.avatar} name={m.username} size={26} /><b className="truncate text-[13px]">@{m.username}</b></span>
        <span className="flex flex-wrap items-center gap-x-3 text-[12px] font-semibold tabular-nums">
          {m.views ? <span className="inline-flex items-center gap-1"><Eye className="size-3.5" />{fmtNum(m.views)}</span> : <span className="inline-flex items-center gap-1"><Heart className="size-3.5" />{fmtNum(m.likes)}</span>}
          {m.est_value_label && <span>{dirham(m.est_value_label)}</span>}
          <span className="ml-auto opacity-70">{day(m.posted_at)}</span>
        </span>
      </span>
    </Link>
  )
}

function Creators({ range }: { range: Range }) {
  const ov = useQuery({ queryKey: ['ss', 'v2', 'mentions', 'overview', range], queryFn: () => mentionsApi.overview(range), staleTime: 60_000 })
  const qc = useQueryClient()
  const readOnly = useReadOnly()
  if (!ov.data) return <Skeleton className="h-[480px] rounded-[28px]" />
  const rows = ov.data.leaderboard
  const bookable = rows.filter((r) => r.profile_id && r.in_our_db)
  const cols: Col<LeaderRow>[] = [
    { key: 'who', label: 'Creator', render: (r) => <Link href={`${creatorHref(r.username)}?from=mentions`} className="flex items-center gap-2.5"><Avatar src={r.avatar} name={r.username} size={34} /><span className="min-w-0"><b className="block truncate">@{r.username}</b><span className="text-[11px] text-[var(--mute)]">{r.full_name}</span></span></Link>, sort: (r) => r.username },
    { key: 'followers', label: 'Followers', render: (r) => fmtNum(r.followers), sort: (r) => r.followers ?? 0, align: 'right' },
    { key: 'mentions', label: 'Mentions', render: (r) => <b>{r.mentions}</b>, sort: (r) => r.mentions, align: 'right' },
    { key: 'views', label: 'Views', render: (r) => (r.views ? fmtNum(r.views) : <span className="text-[12px] text-[var(--mute)]">No video</span>), sort: (r) => r.views ?? 0, align: 'right' },
    { key: 'er', label: 'Engagement', render: (r) => (r.er_pct == null ? '' : `${(+r.er_pct).toFixed(1)}%`), sort: (r) => r.er_pct ?? 0, align: 'right' },
    { key: 'value', label: 'Worth', render: (r) => dirham(fmtNum(Math.round(r.est_value_cents / 100))), sort: (r) => r.est_value_cents, align: 'right' },
    { key: 'last', label: 'Last mention', render: (r) => day(r.last_at), sort: (r) => r.last_at },
    { key: 'db', label: 'With us', render: (r) => (r.in_our_db ? <span className="chip l !h-6">Bookable</span> : <span className="text-[12px] text-[var(--mute)]">Not yet</span>), sort: (r) => (r.in_our_db ? 1 : 0) },
    { key: 'sel', label: '', render: (r) => (r.profile_id ? <SelectToggle profileId={r.profile_id} source="mention" compact /> : null) },
  ]
  return (
    <Block title={`Every creator who mentioned you, ${rows.length}`} line="Select the ones you would pay to post again; we price them in one quote."
      action={!readOnly && bookable.length ? <ActionButton label={`Select all ${bookable.length} bookable`} busyLabel="Adding" doneLabel="Added" tone="lime" resetAfter={2}
        onAction={async () => { qc.setQueryData(TRAY_KEY, await selectionApi.add(bookable.map((r) => r.profile_id!), 'mention')); ssToast(`${bookable.length} creators in your selection`) }} /> : undefined}>
      <SortTable rows={rows} cols={cols} rowKey={(r) => r.username} initial={{ key: 'mentions', dir: -1 }} />
    </Block>
  )
}

const COLS: { key: Rights; line: string }[] = [
  { key: 'not_asked', line: 'Posts you could reuse on your page or in ads' },
  { key: 'asked', line: 'Waiting for the creator to say yes' },
  { key: 'approved', line: 'Yours to repost, with credit' },
]

function RightsBoard() {
  const qc = useQueryClient()
  const readOnly = useReadOnly()
  const q = useQuery({ queryKey: ['ss', 'v2', 'mentions', 'rights'], queryFn: mentionsApi.rights })
  if (!q.data) return <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-[480px] rounded-[28px]" />)}</div>
  const move = async (m: MentionV2, to: Rights) => {
    const prev = q.data
    qc.setQueryData(['ss', 'v2', 'mentions', 'rights'], { ...prev, [m.rights]: prev[m.rights].filter((x) => x.id !== m.id), [to]: [{ ...m, rights: to }, ...prev[to]] })
    try { await mentionsApi.setRights(m.id, to); ssToast(to === 'asked' ? `Marked as asked. Message @${m.username} on Instagram.` : to === 'approved' ? 'Approved to reuse' : 'Moved back') }
    catch { qc.setQueryData(['ss', 'v2', 'mentions', 'rights'], prev); ssToast('Could not move it') }
    qc.invalidateQueries({ queryKey: ['ss', 'v2', 'mentions', 'wall'] })
  }
  return (
    <div className="grid items-start gap-4 lg:grid-cols-3">
      {COLS.map((c) => (
        <section key={c.key} className={cn('grid content-start gap-3 rounded-[28px] p-4', c.key === 'approved' ? 'bg-[var(--lime)]/25' : 'bg-[var(--stage)]')}>
          <header className="px-1"><span className="flex items-baseline justify-between"><b className="text-[16px]">{RIGHTS_LABEL[c.key]}</b><span className="text-[13px] font-bold tabular-nums">{q.data[c.key].length}</span></span><p className="text-[12px] text-[var(--mute)]">{c.line}</p></header>
          {q.data[c.key].slice(0, 12).map((m) => (
            <article key={m.id} className="card flex gap-3 p-3 animate-in fade-in slide-in-from-bottom-1">
              <Link href={mentionHref(m.id)} className="relative block aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-xl bg-[var(--stage)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {m.media && <img src={m.media} alt="" className="size-full object-cover" loading="lazy" />}
              </Link>
              <div className="grid min-w-0 flex-1 content-start gap-1">
                <b className="truncate text-[13px]">@{m.username}</b>
                <span className="text-[12px] text-[var(--mute)]">{TYPE[m.type]}, {day(m.posted_at)}{m.views ? `, ${fmtNum(m.views)} views` : ''}</span>
                {!readOnly && (
                  <span className="mt-1 flex flex-wrap gap-1.5">
                    {c.key === 'not_asked' && <button type="button" onClick={() => move(m, 'asked')} className="h-8 rounded-full bg-[var(--ink)] px-3 text-[12px] font-semibold text-[var(--bg)]">Ask to reuse</button>}
                    {c.key === 'asked' && <button type="button" onClick={() => move(m, 'approved')} className="h-8 rounded-full bg-[var(--ink)] px-3 text-[12px] font-semibold text-[var(--bg)]">They said yes</button>}
                    {c.key !== 'not_asked' && <button type="button" onClick={() => move(m, c.key === 'approved' ? 'asked' : 'not_asked')} className="h-8 rounded-full px-2 text-[12px] font-semibold text-[var(--mute)]">Move back</button>}
                  </span>
                )}
              </div>
            </article>
          ))}
          {q.data[c.key].length > 12 && <p className="px-1 text-[12px] text-[var(--mute)]">and {q.data[c.key].length - 12} more</p>}
          {!q.data[c.key].length && <p className="rounded-2xl border border-dashed border-[var(--line)] p-4 text-center text-[13px] text-[var(--mute)]">None here yet</p>}
        </section>
      ))}
    </div>
  )
}
