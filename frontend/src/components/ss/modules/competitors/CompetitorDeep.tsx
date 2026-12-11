'use client'

import { fmtPct } from '@/components/ss/depth/charts'
import { fmtFollowers } from '@/components/ss/depth/charts'
/**
 * /competitors/[handle]: one rival in full. Tabs Content, Creators, Campaigns, Timing, Head to
 * head, Actions. Their creators come with our sell-price band (never cost) and Add to selection.
 */
import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { BellRing, CalendarRange, ChevronLeft, ChevronRight, ExternalLink, Megaphone, UserPlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { compApi, compHref, type Campaign, type CompetitorDeep as Deep, type RivalCreator } from '@/services/ssCompetitors'
import type { Post } from '@/services/ssDepth'
import { selectionApi, TRAY_KEY, dirham } from '@/services/ssSelection'
import { ActionButton, Segmented, SwitchRow, ssToast } from '../../mf'
import { ssApi } from '@/services/ssApi'
import { Block, Crumbs, Delta, ExportMenu, KpiCard, PostThumb, RangeControl, SortTable, useRange, type Col } from '../../depth/kit'
import { FormatBars, Heatmap, SplitBar, fmtNum, usePalette } from '../../depth/charts'
import { Avatar, ErrorState, useReadOnly } from '../../ui'
import { SelectToggle } from '../../selection/SelectionTray'

const TABS = ['Content', 'Creators', 'Campaigns', 'Timing', 'Head to head', 'Actions'] as const
type Tab = typeof TABS[number]
const slug = (t: string) => t.toLowerCase().replace(/ /g, '')
const day = (s: string) => { const d = new Date(s.length <= 10 ? `${s}T12:00:00` : s); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) }) }
const pct1 = (v: number | null | undefined) => (v == null ? '' : fmtPct(+v))
const TYPE = { reel: 'Reel', carousel: 'Carousel', post: 'Post' } as const
const fmtMetric = (k: string, v: number | null | undefined) => v == null ? 'Not posted' : k === 'er_pct' || k === 'reel_share_pct' ? `${(+v).toFixed(1)}%` : k === 'posts_per_week' ? String(v) : fmtNum(v)

export function CompetitorDeep({ handle }: { handle: string }) {
  const [range, setRange] = useRange('90d')
  const [tab, setTab] = React.useState<Tab>('Content')
  React.useEffect(() => { const t = new URLSearchParams(window.location.search).get('tab'); const m = TABS.find((x) => slug(x) === t); if (m) setTab(m) }, [])
  const go = (t: Tab) => { setTab(t); const u = new URL(window.location.href); u.searchParams.set('tab', slug(t)); window.history.replaceState(null, '', u); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const q = useQuery({ queryKey: ['ss', 'v2', 'competitor', handle, range], queryFn: () => compApi.deep(handle, range), staleTime: 60_000 })
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  const d = q.data
  const nm = d?.profile.full_name || `@${handle}`
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Crumbs items={[{ label: 'Competitors', href: '/competitors' }, { label: nm }]} />
        {d && (
          <span className="flex gap-1.5">
            {d.nav.prev && <Link href={compHref(d.nav.prev)} className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--line)] pl-2 pr-3 text-[13px] font-semibold"><ChevronLeft className="size-4" />Previous</Link>}
            {d.nav.next && <Link href={compHref(d.nav.next)} className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--line)] pl-3 pr-2 text-[13px] font-semibold">Next<ChevronRight className="size-4" /></Link>}
          </span>
        )}
      </div>

      {!d ? <Skeleton className="h-[300px] rounded-[32px]" /> : <Header d={d} handle={handle} />}

      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center gap-3 border-b border-[var(--line)] bg-[var(--bg)]/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <div className="max-w-full overflow-x-auto"><Segmented options={[...TABS]} value={tab} onChange={(v: string) => go(v as Tab)} /></div>
        <div className="ml-auto flex min-w-0 max-w-full items-center gap-2">
          <div className="min-w-0 overflow-x-auto"><RangeControl value={range} onChange={setRange} /></div>
          <ExportMenu filename={`${handle}-${slug(tab)}-${range}`} csvPath={tab === 'Creators' ? compApi.creatorsCsv(handle, range) : compApi.postsCsv(handle, range)} />
        </div>
      </div>

      {!d ? <Skeleton className="h-[520px] rounded-[28px]" /> : (
        <>
          {tab === 'Content' && <ContentTab d={d} />}
          {tab === 'Creators' && <CreatorsTab d={d} />}
          {tab === 'Campaigns' && <CampaignsTab d={d} />}
          {tab === 'Timing' && <TimingTab d={d} />}
          {tab === 'Head to head' && <H2HTab d={d} />}
          {tab === 'Actions' && <ActionsTab d={d} handle={handle} />}
        </>
      )}
    </div>
  )
}

function Header({ d, handle }: { d: Deep; handle: string }) {
  const ahead = d.header.vs_you.filter((r) => r.metric !== 'reel_share_pct' && r.delta_pct != null)
  return (
    <section className="stage grid gap-5 p-5 sm:p-8">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar src={d.profile.avatar} name={handle} size={72} className="shadow-[0_0_0_1px_var(--line)]" />
        <div className="min-w-[200px] flex-1">
          <h1 className="disp text-[30px] font-extrabold leading-tight sm:text-[40px]">{d.profile.full_name || `@${handle}`}</h1>
          <p className="text-[14px] text-[var(--mute)]">@{handle}, {fmtFollowers(d.profile.followers, '. ')}Read from {d.coverage.posts} of their posts since {day(d.coverage.from)}.</p>
        </div>
        <a href={`https://www.instagram.com/${handle}/`} target="_blank" rel="noreferrer" className="hidden h-10 items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 text-[13px] font-semibold sm:inline-flex">Instagram<ExternalLink className="size-3.5" /></a>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{d.header.kpis.map((k) => <KpiCard key={k.key} k={k} />)}</div>
      <div className="flex flex-wrap gap-2">
        <span className="text-[13px] font-semibold text-[var(--mute)]">You against them:</span>
        {ahead.map((r) => (
          <span key={r.metric} className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold', (r.delta_pct ?? 0) >= 0 ? 'bg-[var(--lime)] text-[#111]' : 'bg-[var(--bg)]')}>
            {r.label} <b className="tabular-nums">{(r.delta_pct ?? 0) > 0 ? '+' : ''}{fmtPct(r.delta_pct)}</b>
          </span>
        ))}
      </div>
    </section>
  )
}

function ContentTab({ d }: { d: Deep }) {
  const p = usePalette()
  const [view, setView] = React.useState('Table')
  const c = d.content
  const open = (x: Post) => x.url && x.url !== '#' ? x.url : `https://www.instagram.com/p/${x.shortcode}/`
  const cols: Col<Post>[] = [
    { key: 'thumb', label: '', render: (x) => <img src={x.thumb} alt="" className="h-12 w-10 rounded-lg object-cover" loading="lazy" /> }, // eslint-disable-line @next/next/no-img-element
    { key: 'posted', label: 'Posted', render: (x) => day(x.posted_at), sort: (x) => x.posted_at },
    { key: 'type', label: 'Format', render: (x) => TYPE[x.type], sort: (x) => x.type },
    { key: 'theme', label: 'Theme', render: (x) => x.theme, sort: (x) => x.theme },
    { key: 'caption', label: 'Caption', render: (x) => <span className="line-clamp-1 max-w-[260px]">{x.caption}</span> },
    { key: 'likes', label: 'Likes', render: (x) => (x.likes_hidden ? <span className="text-[var(--mute)]">Hidden</span> : x.likes == null ? '' : fmtNum(x.likes)), sort: (x) => (x.likes_hidden ? -1 : x.likes ?? -1), align: 'right' },
    { key: 'views', label: 'Views', render: (x) => (x.views == null ? '' : fmtNum(x.views)), sort: (x) => x.views ?? -1, align: 'right' },
    { key: 'er', label: 'Engagement', render: (x) => (x.er_pct == null ? '' : <b>{fmtPct(x.er_pct)}</b>), sort: (x) => x.er_pct ?? -1, align: 'right' },
  ]
  /* A column empty on every row is dropped, never a column of blanks. */
  const FIELD: Record<string, (x: Post) => unknown> = { posted: (x) => x.posted_at, type: (x) => x.type, theme: (x) => x.theme, caption: (x) => x.caption, likes: (x) => (x.likes_hidden ? 'hidden' : x.likes), views: (x) => x.views, er: (x) => x.er_pct }
  const shownCols = cols.filter((col) => !FIELD[col.key] || c.posts.some((x) => { const v = FIELD[col.key](x); return v != null && v !== '' }))
  /* Themes: the six biggest, the rest folded into Other. */
  const sortedThemes = [...c.themes].sort((a, b) => b.n - a.n)
  const rest = sortedThemes.slice(6)
  const restN = rest.reduce((a, t) => a + t.n, 0)
  const themes = rest.length ? [...sortedThemes.slice(0, 6), { theme: 'Other', n: restN, avg_er: restN ? rest.reduce((a, t) => a + (t.avg_er ?? 0) * t.n, 0) / restN : null }] : sortedThemes
  const oneFormat = c.formats.filter((f) => f.n > 0).length < 2
  const f0 = c.formats.find((f) => f.n > 0)
  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        <Block title="Their best" line={c.rank_basis === 'views' ? 'Most views in this period' : 'Highest engagement rate in this period'}>
          <div className="grid grid-cols-3 gap-2">{c.best.map((x) => <PostThumb key={x.shortcode} post={x} href={open(x)} />)}</div>
        </Block>
        <Block title="Their weakest" line={c.rank_basis === 'views' ? 'Fewest views in this period' : 'Lowest engagement rate in this period'}>
          <div className="grid grid-cols-3 gap-2">{c.worst.map((x) => <PostThumb key={x.shortcode} post={x} href={open(x)} />)}</div>
        </Block>
      </div>
      <div className={cn('grid gap-6', !oneFormat && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]')}>
        {!oneFormat && <Block title="Format mix" line="Share of their posts, and engagement per format">
          <SplitBar parts={c.formats.map((f) => ({ label: TYPE[f.type], value: f.n, color: p[f.type] }))} />
          <FormatBars rows={c.formats.map((f) => ({ type: f.type, value: f.avg_er }))} metric="Engagement" fmt={(v) => pct1(v)} height={150} />
        </Block>}
        <Block title="Themes" line={oneFormat && f0 ? `What they post about, and how it does. Every post was a ${TYPE[f0.type]}${f0.avg_er != null ? `, ${pct1(f0.avg_er)} engagement` : ''}.` : 'What they post about, and how it does'}>
          <ul className="grid gap-2">
            {themes.map((t) => {
              const max = Math.max(...themes.map((x) => x.n))
              return (
                <li key={t.theme} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 text-[13px]">
                  <span className="font-semibold">{t.theme}</span><span className="tabular-nums text-[var(--mute)]">{t.n} posts{t.avg_er != null ? `, ${pct1(t.avg_er)}` : ''}</span>
                  <span className="col-span-2 h-2 rounded-full bg-[var(--stage)]"><span className="block h-full rounded-full bg-[var(--ink)]" style={{ width: `${(t.n / max) * 100}%` }} /></span>
                </li>
              )
            })}
          </ul>
        </Block>
      </div>
      <Block title="When they post" line="Engagement by day and hour, Dubai time. Lime marks their best slots.">
        <Heatmap grid={c.heatmap} counts={c.counts} best={c.best_slots} />
      </Block>
      <Block title={`Every post, ${c.posts.length}`} line={c.likes_hidden_share ? `${Math.round(c.likes_hidden_share * (c.likes_hidden_share <= 1 ? 100 : 1))}% of their posts hide likes${c.rank_basis === 'views' ? ', so we rank them by views' : ''}.` : undefined} right={<Segmented options={['Table', 'Grid']} value={view} onChange={setView} />}>
        {view === 'Grid' ? <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">{c.posts.map((x) => <PostThumb key={x.shortcode} post={x} href={open(x)} />)}</div>
          : <SortTable rows={c.posts} cols={shownCols} rowKey={(x) => x.shortcode} initial={{ key: 'posted', dir: -1 }} onRow={(x) => window.open(open(x), '_blank')} />}
      </Block>
    </>
  )
}

function PriceCell({ c }: { c: RivalCreator }) {
  if (c.price) return <b className="whitespace-nowrap">From {dirham(c.price.from_label)}</b>
  if (c.price_on_request) return <span className="text-[var(--mute)]">On request</span>
  return <AskToFind username={c.username} />
}

/** A creator we do not hold yet: one quiet ask, and our team finds and prices them. */
function AskToFind({ username }: { username: string }) {
  const readOnly = useReadOnly()
  const [asked, setAsked] = React.useState(false)
  if (readOnly) return <span className="text-[12px] text-[var(--mute)]">Not with us yet</span>
  if (asked) return <span className="text-[12px] font-semibold">Asked, we will price them</span>
  return (
    <button type="button" onClick={async (e) => { e.stopPropagation(); setAsked(true)
      try { await ssApi.upsell('pricing_request', { find_creator: username }); ssToast(`Asked. Our team will find @${username} and send a price.`) } catch { setAsked(false); ssToast('Could not send that. Try again.') } }}
      className="whitespace-nowrap text-[12px] font-semibold text-[var(--mute)] underline decoration-[var(--line2)] underline-offset-4 hover:text-[var(--ink)]">Ask us to find them</button>
  )
}

function CreatorsTab({ d }: { d: Deep }) {
  const qc = useQueryClient()
  const readOnly = useReadOnly()
  const bookable = d.creators.filter((c) => c.profile_id)
  const rehired = d.creators.filter((c) => c.rehire).length
  const paid = d.creators.filter((c) => c.paid_guess === 'paid').length
  const cols: Col<RivalCreator>[] = [
    { key: 'who', label: 'Creator', render: (c) => (
      <span className="flex items-center gap-2.5"><Avatar src={c.avatar} name={c.username} size={36} />
        <span className="min-w-0"><b className="block truncate">@{c.username}</b><span className="text-[11px] text-[var(--mute)]">{c.full_name}</span></span></span>), sort: (c) => c.username },
    { key: 'followers', label: 'Followers', render: (c) => (c.followers == null ? '' : fmtNum(c.followers)), sort: (c) => c.followers ?? 0, align: 'right' },
    { key: 'posts', label: 'Posts for them', render: (c) => c.posts_for_them, sort: (c) => c.posts_for_them, align: 'right' },
    { key: 'views', label: 'Views', render: (c) => fmtNum(c.views), sort: (c) => c.views ?? 0, align: 'right' },
    { key: 'kind', label: 'Paid or organic', render: (c) => <span className={cn('chip', c.paid_guess === 'paid' && 'l')}>{c.paid_guess === 'paid' ? 'Paid' : 'Organic'}</span>, sort: (c) => c.paid_guess },
    { key: 'rehire', label: 'Rehired', render: (c) => (c.rehire ? 'Yes' : 'Once'), sort: (c) => (c.rehire ? 1 : 0) },
    { key: 'last', label: 'Last post', render: (c) => day(c.last_at), sort: (c) => c.last_at },
    { key: 'price', label: 'Price with us', render: (c) => <PriceCell c={c} />, sort: (c) => c.price?.from_cents ?? 0 },
    { key: 'sel', label: '', render: (c) => (c.profile_id ? <span onClick={(e) => e.stopPropagation()}><SelectToggle profileId={c.profile_id} source="competitor" compact /></span> : null) },
  ]
  const from = Math.min(...d.creators.map((c) => +new Date(c.first_at))); const to = Math.max(...d.creators.map((c) => +new Date(c.last_at)))
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[[d.creators.length, 'creators posted for them'], [rehired, 'came back more than once'], [paid, 'look paid (#ad, partnership)'], [bookable.length, 'are bookable through us']].map(([v, l], i) => (
          <div key={i} className={cn('rounded-[22px] p-4', i === 3 ? 'bg-[var(--lime)] text-[#111]' : 'card')}><b className="disp block text-[30px] leading-none">{v}</b><span className="text-[13px] font-semibold opacity-70">{l}</span></div>
        ))}
      </div>
      <Block title="Everyone who posted for them" line="Prices to book them with us. Tap a row for their profile."
        action={bookable.length && !readOnly ? <ActionButton label={`Add ${bookable.length} to selection`} busyLabel="Adding" doneLabel="Added" tone="lime" resetAfter={2}
          onAction={async () => { qc.setQueryData(TRAY_KEY, await selectionApi.add(bookable.map((c) => c.profile_id!), 'competitor')); ssToast(`${bookable.length} creators in your selection`) }} /> : undefined}>
        <SortTable rows={d.creators} cols={cols} rowKey={(c) => c.username} initial={{ key: 'posts', dir: -1 }} onRow={(c) => window.location.assign(`/match/creator/${c.username}?from=competitors`)} />
      </Block>
      <Block title="Who they came back to" line="Each dot is a post for them; a line means the creator was rehired">
        <ul className="grid gap-2">
          {d.creators.slice(0, 12).map((c) => (
            <li key={c.username} className="grid grid-cols-[140px_minmax(0,1fr)] items-center gap-3 text-[12px] sm:grid-cols-[180px_minmax(0,1fr)]">
              <span className="flex min-w-0 items-center gap-2"><Avatar src={c.avatar} name={c.username} size={24} /><span className="truncate font-semibold">@{c.username}</span></span>
              <span className="relative h-6">
                <span className="absolute inset-x-0 top-1/2 h-px bg-[var(--line)]" />
                {c.rehire && <span className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[var(--ink)]" style={{ left: `${((+new Date(c.first_at) - from) / Math.max(1, to - from)) * 100}%`, right: `${100 - ((+new Date(c.last_at) - from) / Math.max(1, to - from)) * 100}%` }} />}
                {c.timeline.map((t, i) => <span key={i} title={day(t)} className={cn('absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--bg)]', c.paid_guess === 'paid' ? 'bg-[var(--lime)]' : 'bg-[var(--ink)]')} style={{ left: `${((+new Date(t) - from) / Math.max(1, to - from)) * 100}%` }} />)}
              </span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between pl-[152px] text-[11px] text-[var(--mute)] sm:pl-[192px]"><span>{day(new Date(from).toISOString())}</span><span>{day(new Date(to).toISOString())}</span></div>
      </Block>
    </>
  )
}

function CampaignsTab({ d }: { d: Deep }) {
  const router = useRouter()
  if (!d.campaigns.length) return <Block title="Their campaigns"><p className="text-[14px] text-[var(--mute)]">No creator push in this period: no two creators posted for them within ten days of each other. Try a longer range.</p></Block>
  const maxV = Math.max(...d.campaigns.map((c) => c.views || 0))
  return (
    <Block title={`Their campaigns, ${d.campaigns.length}`} line="Creator posts that landed close together. Each is most likely one booked push.">
      <ol className="grid gap-3">
        {d.campaigns.map((c: Campaign, i) => {
          const people = c.creators.map((u) => d.creators.find((x) => x.username === u))
          return (
            <li key={c.id} className="grid gap-4 rounded-[22px] bg-[var(--stage)] p-4 sm:grid-cols-[150px_minmax(0,1fr)_auto] sm:items-center sm:p-5 animate-in fade-in slide-in-from-bottom-2 fill-mode-both" style={{ animationDelay: `${i * 60}ms` }}>
              <span><b className="block text-[16px]">{day(c.from)} to {day(c.to)}</b><span className="text-[12px] text-[var(--mute)]">{c.posts} posts, {c.paid_posts} paid</span></span>
              <span className="grid min-w-0 gap-2">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="flex -space-x-2">{people.slice(0, 6).map((p, k) => <Avatar key={k} src={p?.avatar} name={c.creators[k]} size={30} className="ring-2 ring-[var(--stage)]" />)}</span>
                  <span className="truncate text-[13px] font-semibold">{c.creators.slice(0, 3).map((u) => `@${u}`).join(', ')}{c.creators.length > 3 ? ` and ${c.creators.length - 3} more` : ''}</span>
                </span>
                <span className="flex flex-wrap gap-1.5">{c.hashtags.map((h) => <span key={h} className="chip !h-6 !text-[11px]">{h}</span>)}</span>
                <span className="h-1.5 rounded-full bg-[var(--bg)]"><span className="block h-full rounded-full bg-[var(--ink)]" style={{ width: `${((c.views || 0) / Math.max(1, maxV)) * 100}%` }} /></span>
              </span>
              <span className="grid justify-items-start gap-2 sm:justify-items-end">
                <b className="disp text-[22px] tabular-nums">{fmtNum(c.views)}<span className="ml-1 text-[12px] font-semibold text-[var(--mute)]">views</span></b>
                {i === 0 && <button type="button" onClick={() => router.push('/planner/new')} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 text-[13px] font-semibold text-[var(--bg)]"><CalendarRange className="size-4" />Plan a counter campaign</button>}
              </span>
            </li>
          )
        })}
      </ol>
    </Block>
  )
}

function TimingTab({ d }: { d: Deep }) {
  return (
    <div className="grid gap-6 2xl:grid-cols-2">
      <Block title={`${d.profile.full_name || d.profile.username}, when they post`} line="Engagement by day and hour, Dubai time"><Heatmap grid={d.timing.theirs} best={d.content.best_slots} /></Block>
      <Block title="You, when you post" line="Same scale of days and hours">{d.timing.yours ? <Heatmap grid={d.timing.yours} /> : <p className="text-[14px] text-[var(--mute)]">Connect your account to compare.</p>}</Block>
    </div>
  )
}

function H2HTab({ d }: { d: Deep }) {
  const nm = d.profile.full_name || d.profile.username
  return (
    <>
      <Block title={`You and ${nm}, metric by metric`} line="The change is you against them; lime where you lead">
        <div className="-mx-2 overflow-x-auto">
          <table className="w-full min-w-[460px] border-separate border-spacing-0 text-[14px]">
            <thead><tr className="text-left text-[12px] text-[var(--mute)]"><th className="px-2 pb-2 font-semibold">Metric</th><th className="px-2 pb-2 text-right font-semibold">You</th><th className="px-2 pb-2 text-right font-semibold">{nm}</th><th className="px-2 pb-2 text-right font-semibold">Difference</th></tr></thead>
            <tbody>{d.h2h.map((r) => (
              <tr key={r.metric}>
                <td className="border-t border-[var(--line)] px-2 py-3 font-semibold">{r.label}</td>
                <td className="border-t border-[var(--line)] px-2 py-3 text-right tabular-nums"><span className={cn('rounded-full px-2.5 py-1', r.metric !== 'reel_share_pct' && (r.delta_pct ?? 0) > 0 && 'bg-[var(--lime)] font-bold text-[#111]')}>{fmtMetric(r.metric, r.you)}</span></td>
                <td className="border-t border-[var(--line)] px-2 py-3 text-right tabular-nums">{fmtMetric(r.metric, r.them)}</td>
                <td className="border-t border-[var(--line)] px-2 py-3 text-right">{r.metric === 'reel_share_pct' ? <span className="text-[12px] text-[var(--mute)]">a choice</span> : <Delta pct={r.delta_pct} />}</td>
              </tr>))}</tbody>
          </table>
        </div>
      </Block>
      <div className="grid gap-6 md:grid-cols-2">
        <Block title="Their best posts"><div className="grid grid-cols-3 gap-2">{d.top_posts.theirs.map((x) => <PostThumb key={x.shortcode} post={x} href={`https://www.instagram.com/p/${x.shortcode}/`} />)}</div></Block>
        <Block title="Your best posts"><div className="grid grid-cols-3 gap-2">{d.top_posts.yours.map((x) => <PostThumb key={x.shortcode} post={x} href={`/intelligence/post/${x.shortcode}`} />)}</div></Block>
      </div>
    </>
  )
}

function ActionsTab({ d, handle }: { d: Deep; handle: string }) {
  const qc = useQueryClient()
  const router = useRouter()
  const readOnly = useReadOnly()
  const [alert, setAlert] = React.useState(d.alert)
  const bookable = d.creators.filter((c) => c.profile_id)
  const nm = d.profile.full_name || `@${handle}`
  const last = d.campaigns[0]
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section className="grid content-start gap-4 rounded-[28px] bg-[var(--lime)] p-6 text-[#111]">
        <UserPlus className="size-7" />
        <h3 className="disp text-[24px] font-extrabold leading-tight">Book their creators</h3>
        <p className="text-[14px]">{bookable.length} of the {d.creators.length} creators who posted for {nm} are in our database. Add them to your selection and get one quote at their prices.</p>
        {!readOnly && bookable.length > 0 && <ActionButton label={`Add ${bookable.length} to my selection`} busyLabel="Adding" doneLabel="Added" resetAfter={2}
          onAction={async () => { qc.setQueryData(TRAY_KEY, await selectionApi.add(bookable.map((c) => c.profile_id!), 'competitor')); ssToast(`${bookable.length} creators in your selection`) }} />}
      </section>
      <section className="card grid content-start gap-4 p-6">
        <Megaphone className="size-7" />
        <h3 className="disp text-[24px] font-extrabold leading-tight">Plan a counter post</h3>
        <p className="text-[14px] text-[var(--mute)]">{last ? `Their last push ran ${day(last.from)} to ${day(last.to)} with ${last.creators.length} creators. ` : ''}Draft a plan that answers it, using what works on your own account.</p>
        <ActionButton label="Plan a counter post" busyLabel="Opening" doneLabel="Opening" resetAfter={1} onAction={() => router.push('/planner/new')} />
      </section>
      <section className="card grid content-start gap-4 p-6">
        <BellRing className="size-7" />
        <h3 className="disp text-[24px] font-extrabold leading-tight">Alert me when they launch</h3>
        <p className="text-[14px] text-[var(--mute)]">We tell you when {nm} books new creators or starts a push, the week it happens.</p>
        {!readOnly && <SwitchRow label="Alerts" on={alert} onChange={async (on: boolean) => { setAlert(on); try { await compApi.alert(handle, on); ssToast(on ? `We will tell you when ${nm} launches` : 'Alerts off') } catch { setAlert(!on); ssToast('Could not change alerts') } }} />}
      </section>
    </div>
  )
}

