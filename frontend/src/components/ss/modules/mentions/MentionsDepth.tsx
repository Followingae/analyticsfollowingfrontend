'use client'

import { MentionsSinceStrip } from '../since/SinceStrips'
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
import { ActionButton, AiBadge, DarkroomCard, RidgeCard, ssToast } from '../../mf'
import { Block, ExportMenu, KpiCard, RangeControl, RangeSelect, SortTable, useRange, type Col } from '../../depth/kit'
import { StackedArea, fmtNum, usePalette } from '../../depth/charts'
import { Avatar, EmptyState, ErrorState, Icon, TypeBadge, useReadOnly } from '../../ui'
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
  const [filter, setFilter] = React.useState<WallFilter>({})
  const ov = useQuery({ queryKey: ['ss', 'v2', 'mentions', 'overview', range], queryFn: () => mentionsApi.overview(range), staleTime: 60_000, placeholderData: (p) => p })
  if (ov.isError) return <ErrorState error={ov.error} onRetry={() => ov.refetch()} />
  if (ov.data && ov.data.coverage.mentions === 0) return <EmptyState icon="heart" title="No mentions yet" line="We check every week for posts that tag you." />
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <RangeSelect value={range} onChange={setRange} />
        <ExportMenu filename={`mentions-${range}`} csvPath={mentionsApi.csvPath(range, filter)} pdfPath={reportPath('mentions', range)} />
      </div>
      <MentionsSinceStrip />
      <Overview range={range} />
      <WhereWeLook />
      <MentionsFindings range={range} />
      <Wall range={range} filter={filter} setFilter={setFilter} />
      <More title="Every creator" icon="users"><Creators range={range} /></More>
      <More title="Reuse rights" icon="check"><RightsBoard /></More>
    </div>
  )
}

/** How we find mentions: tags, captions and the brand's hashtags, every untagged post checked by AI. */
function WhereWeLook() {
  const qc = useQueryClient()
  const readOnly = useReadOnly()
  const q = useQuery({ queryKey: ['ss', 'mentions', 'hashtags'], queryFn: mentionsApi.hashtags, staleTime: 300_000 })
  const [add, setAdd] = React.useState('')
  const save = async (tags: string[]) => { qc.setQueryData(['ss', 'mentions', 'hashtags'], await mentionsApi.setHashtags(tags)); ssToast('Saved. We look there from the next weekly read.') }
  const tags = q.data?.hashtags || []
  return (
    <section className="grid gap-4 rounded-[26px] border border-[var(--line)] bg-[var(--bg)] p-5 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:gap-6">
      <div className="flex items-center gap-3">
        <AiBadge label="AI checked" />
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <span className="chip">@ Tagged you</span>
        <span className="chip">@ Named you</span>
        {tags.map((t) => (
          <span key={t} className="chip l">#{t}{!readOnly && <button type="button" aria-label={`Remove ${t}`} onClick={() => save(tags.filter((x) => x !== t))} className="ml-1 opacity-60 hover:opacity-100">×</button>}</span>
        ))}
        {!readOnly && tags.length < 5 && (
          <input value={add} onChange={(e) => setAdd(e.target.value.replace(/\s/g, ''))} placeholder="+ hashtag"
            onKeyDown={(e) => { if (e.key === 'Enter' && add.replace('#', '')) { save([...tags, add.replace(/^#/, '')]); setAdd('') } }}
            className="h-8 w-28 rounded-full border border-dashed border-[var(--line2)] bg-transparent px-3 text-[13px] outline-none focus:border-[var(--ink)]" />
        )}
      </div>
      {q.data && q.data.rejected > 0 && (
        <span className="flex items-center gap-2 text-[13px] font-semibold text-[var(--ink2)]"><b className="disp text-[22px] tabular-nums">{q.data.rejected}</b>off-brand posts left out</span>
      )}
    </section>
  )
}

/** A closed section that opens in place with a spring. */
function More({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  return (
    <section className="grid gap-4">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="group flex items-center gap-3 rounded-[22px] border border-[var(--line)] bg-[var(--bg)] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[var(--ink)]">
        <span className="grid size-9 place-items-center rounded-full bg-[var(--lime)] text-[#111] transition-transform group-hover:-rotate-12"><Icon name={icon} className="!size-4" /></span>
        <b className="flex-1 text-[15px]">{title}</b>
        <span className={cn('text-[18px] text-[var(--mute)] transition-transform duration-300', open && 'rotate-45')}>+</span>
      </button>
      {open && <div className="animate-in fade-in slide-in-from-top-2 duration-300">{children}</div>}
    </section>
  )
}

function Overview({ range }: { range: Range }) {
  const p = usePalette()
  const ov = useQuery({ queryKey: ['ss', 'v2', 'mentions', 'overview', range], queryFn: () => mentionsApi.overview(range), staleTime: 60_000, placeholderData: (x) => x })
  const wall = useQuery({ queryKey: ['ss', 'v2', 'mentions', 'wall', range, {}], queryFn: () => mentionsApi.wall(range, {}), staleTime: 60_000 })
  if (!ov.data) return <div className="grid gap-3 lg:grid-cols-4">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className={cn('h-[176px] rounded-[24px]', i === 0 && 'lg:col-span-2 lg:row-span-2 lg:h-auto')} />)}</div>
  const d = ov.data
  const value = d.kpis.find((k) => k.key === 'est_value')
  const rest = d.kpis.filter((k) => k.key !== 'est_value').slice(0, 4)
  const featured = (wall.data?.items || []).filter((m) => m.media).sort((a, b) => (b.er_pct ?? 0) - (a.er_pct ?? 0)).slice(0, 6)
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {value && (
          <div className="sm:col-span-2 lg:row-span-2">
            <div className="relative h-full min-h-[260px] overflow-hidden rounded-[26px] border border-[var(--line)] bg-[radial-gradient(120%_90%_at_0%_0%,#e9f9a6,var(--lime2)_45%,var(--bg))]">
              <div className="grid h-full content-between gap-4 p-6">
                <AiBadge label="Worth to you" />
                <div><div className="disp text-[64px] font-extrabold leading-none tracking-[-.04em] tabular-nums">{value.value != null ? dirham(fmtNum(Math.round(value.value / 100))) : ''}</div>
                  <div className="mt-2 text-[14px] font-semibold text-[var(--ink2)]">What these posts would have cost</div></div>
                <div className="flex -space-x-3">{d.leaderboard.slice(0, 7).map((r) => <Avatar key={r.username} src={r.avatar} name={r.username} size={40} className="ring-2 ring-[var(--bg)]" />)}</div>
              </div>
            </div>
          </div>
        )}
        {rest.map((k) => <KpiCard key={k.key} k={k} />)}
      </div>
      <Block title="Mentions over time">
        <StackedArea bars rows={d.timeline.map((r) => ({ ...r, week: r.d }))} pct={false} height={240}
          keys={(['reel', 'carousel', 'post', 'story'] as const).map((k) => ({ key: k, label: TYPE[k], color: p[k] }))} />
      </Block>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Block className="overflow-hidden" title="Their best posts about you">
          {featured.length ? <div className="grid justify-items-center"><DarkroomCard images={featured.map((m) => m.media!)} /></div> : <Skeleton className="h-[300px] rounded-[24px]" />}
        </Block>
        <Block title="Who talks about you most">
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
            {d.leaderboard.slice(0, 6).map((r, i) => <LeaderCard key={r.username} r={r} rank={i} />)}
          </ul>
        </Block>
      </div>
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
  const q = useQuery({ queryKey: ['ss', 'v2', 'mentions', 'wall', range, filter], queryFn: () => mentionsApi.wall(range, filter), staleTime: 60_000, placeholderData: (x) => x })
  const [n, setN] = React.useState(12)
  const set = (p: Partial<WallFilter>) => { setN(12); setFilter({ ...filter, ...p }) }
  const items = q.data?.items || []
  return (
    <Block title={`Every mention${q.data ? `, ${q.data.total}` : ''}`}>
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2">
        <FilterChips label="" value={filter.type} options={TYPE} onChange={(type) => set({ type })} />
        <FilterChips label="" value={filter.rights} options={RIGHTS_LABEL} onChange={(rights) => set({ rights })} />
        <FilterChips label="" value={filter.source} options={SOURCE} onChange={(source) => set({ source })} />
      </div>
      {!q.data ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-[4/5] rounded-[22px]" />)}</div>
        : !items.length ? <p className="rounded-[24px] bg-[var(--stage)] p-8 text-center text-[15px] text-[var(--mute)]">Nothing fits those filters.</p> : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{items.slice(0, n).map((m, i) => <MentionTile key={m.id} m={m} i={i} />)}</div>
            {items.length > n && <button type="button" onClick={() => setN((x) => x + 12)} className="mx-auto mt-4 flex h-11 items-center rounded-full border border-[var(--line)] px-5 text-[14px] font-semibold hover:border-[var(--ink)]">Show 12 more</button>}
          </>
        )}
    </Block>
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
      {m.source && m.source !== 'tagged' && (
        <span className="absolute left-2.5 top-10 inline-flex items-center gap-1 rounded-full bg-[var(--lime)] px-2 py-0.5 text-[11px] font-bold text-[#111]">
          <svg viewBox="0 0 24 24" width="11" height="11"><path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9z" fill="currentColor" /></svg>{SOURCE[m.source]}
        </span>
      )}
      {m.ai_check?.reason && (
        <span className="absolute inset-x-2 top-[4.5rem] rounded-2xl bg-black/75 p-2.5 text-[12px] leading-snug text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">{m.ai_check.reason}</span>
      )}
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

export const SOURCE: Record<string, string> = { tagged: 'Tagged you', caption: 'Named you', hashtag: 'Your hashtag' }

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
    <Block title={`${rows.length} creators`}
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
