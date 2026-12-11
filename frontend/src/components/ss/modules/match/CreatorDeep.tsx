'use client'

import { fmtFollowers } from '@/components/ss/depth/charts'
/**
 * /match/creator/[handle]: one creator in full, from Match, mentions or a rival's creators.
 * Analytics from our stored posts, the brands they have worked with, why they fit, and their
 * prices through Following (sell only). Ends in Add to selection and Get pricing.
 */
import * as React from 'react'
import Link from 'next/link'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { BadgeCheck, Check, ExternalLink, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { matchApi, type CreatorDeep as Deep } from '@/services/ssMatch'
import { dirham, selectionApi, useTray, TRAY_KEY } from '@/services/ssSelection'
import { ActionButton, Segmented, ssToast } from '../../mf'
import { Block, Crumbs, ExportMenu, KpiCard, PostThumb, RangeControl, useRange } from '../../depth/kit'
import { FormatBars, SplitBar, fmtNum, usePalette } from '../../depth/charts'
import { Avatar, useReadOnly } from '../../ui'

const TYPE = { reel: 'Reel', carousel: 'Carousel', post: 'Post' } as const
const DLABEL: Record<string, string> = { reel: 'Reel', story: 'Story', post: 'Post', carousel: 'Carousel', video: 'Video', bundle: 'Bundle', monthly: 'Monthly' }
const day = (s: string | null) => (s ? new Date(s.length <= 10 ? `${s}T12:00:00` : s).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '')

export function CreatorDeep({ handle }: { handle: string }) {
  const [range, setRange] = useRange('90d')
  const q = useQuery({ queryKey: ['ss', 'v2', 'creator', handle, range], queryFn: () => matchApi.creator(handle, range), staleTime: 60_000, retry: 0 })
  const from = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('from')
  const crumbs = from === 'competitors' ? [{ label: 'Competitors', href: '/competitors' }] : from === 'mentions' ? [{ label: 'Free mentions', href: '/mentions' }] : [{ label: 'Creator Match', href: '/match' }]
  if (q.isError) {
    const e = q.error as { status?: number }
    return (
      <div className="grid gap-6">
        <Crumbs items={[...crumbs, { label: `@${handle}` }]} />
        <section className="stage grid justify-items-start gap-3 p-8">
          <b className="disp text-[26px]">@{handle}</b>
          <p className="max-w-lg text-[14px] text-[var(--mute)]">{e?.status === 404 ? 'We have not read this creator’s posts yet. Ask us and we will price them anyway; it is free.' : 'This creator did not load. Try again in a moment.'}</p>
          <Link href="/match" className="text-[14px] font-semibold underline-offset-4 hover:underline">Back to Creator Match</Link>
        </section>
      </div>
    )
  }
  const d = q.data
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Crumbs items={[...crumbs, { label: `@${handle}` }]} />
        <span className="flex min-w-0 max-w-full items-center gap-2">
          <div className="min-w-0 overflow-x-auto"><RangeControl value={range} onChange={setRange} /></div>
          <ExportMenu filename={`creator-${handle}-${range}`} items={['PDF']} />
        </span>
      </div>
      {!d ? <><Skeleton className="h-[320px] rounded-[32px]" /><Skeleton className="h-[420px] rounded-[28px]" /></> : (
        <>
          <Header d={d} handle={handle} />
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{d.kpis.map((k) => <KpiCard key={k.key} k={k} sub={k.percentile != null ? `Better than ${k.percentile}% of creators their size` : undefined} />)}</div>
              <Posts d={d} />
              <Mix d={d} />
              <Brands d={d} />
            </div>
            <aside className="grid gap-4 xl:sticky xl:top-6">
              <Price d={d} handle={handle} />
              <Why d={d} />
              <Audience d={d} />
            </aside>
          </div>
        </>
      )}
    </div>
  )
}

function Header({ d, handle }: { d: Deep; handle: string }) {
  return (
    <section className="stage grid gap-4 p-5 sm:p-8">
      <div className="flex flex-wrap items-center gap-4 sm:gap-6">
        <Avatar src={d.profile.avatar} name={handle} size={96} className="ring-4 ring-[var(--bg)]" />
        <div className="min-w-0 flex-1 basis-[200px]">
          <h1 className="disp flex items-center gap-2 text-[26px] font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-[42px]">@{handle}{d.profile.verified && <BadgeCheck className="size-7 shrink-0" />}</h1>
          <p className="text-[15px] font-semibold">{d.profile.full_name}</p>
          {d.profile.bio && <p className="mt-1 max-w-xl text-[14px] text-[var(--mute)]">{d.profile.bio}</p>}
          <p className="mt-2 text-[12px] text-[var(--mute)]">{fmtFollowers(d.profile.followers, '. ')}Read from {d.coverage.posts} posts.</p>
        </div>
        <span className="flex flex-wrap gap-2">
          {d.in_our_db && <span className="chip l">Bookable through Following</span>}
          <a href={`https://www.instagram.com/${handle}/`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 text-[13px] font-semibold">Instagram<ExternalLink className="size-3.5" /></a>
        </span>
      </div>
    </section>
  )
}

function Price({ d, handle }: { d: Deep; handle: string }) {
  const tray = useTray()
  const qc = useQueryClient()
  const readOnly = useReadOnly()
  const inTray = !!tray.data?.items.some((x) => x.profile_id === d.profile_id)
  return (
    <section className="grid gap-4 rounded-[28px] bg-[var(--ink)] p-6 text-[var(--bg)]">
      <span className="text-[13px] font-semibold opacity-70">Price with Following</span>
      {d.price ? (
        <>
          <b className="disp text-[34px] leading-none">From {dirham(d.price.from_label)}</b>
          {d.price_by_deliverable && (
            <ul className="grid gap-1.5 text-[14px]">
              {Object.entries(d.price_by_deliverable).map(([k, v]) => <li key={k} className="flex justify-between border-b border-white/10 pb-1.5"><span className="opacity-70">{DLABEL[k] || k}</span><b className="tabular-nums">{dirham(v.label)}</b></li>)}
            </ul>
          )}
        </>
      ) : <b className="text-[20px]">{d.price_on_request ? 'On request' : 'Not in our database yet'}</b>}
      <p className="text-[12px] opacity-70">Prices include creator fees and our management. Our team confirms dates and availability in one quote, within 24 hours, free.</p>
      {!readOnly && d.profile_id && (
        <div className="grid gap-2">
          {!inTray ? <ActionButton label="Add and get pricing" busyLabel="Adding" doneLabel="Added" tone="lime" resetAfter={1}
            onAction={async () => { qc.setQueryData(TRAY_KEY, await selectionApi.add([d.profile_id!], 'creator')); ssToast(`@${handle} is in your selection. Get pricing from the bar below.`) }} />
            : <span className="inline-flex items-center gap-2 text-[14px] font-semibold"><Check className="size-4" />In your selection. Get pricing from the bar below.</span>}
        </div>
      )}
    </section>
  )
}

function Why({ d }: { d: Deep }) {
  if (!d.reasons.length && !d.sentiment) return null
  return (
    <section className="card grid gap-3 p-5">
      {d.reasons.length > 0 && <><b className="text-[15px]">Why they fit you</b>
        <ul className="grid gap-2">{d.reasons.map((r) => <li key={r} className="flex items-start gap-2 text-[13px]"><span className="grid size-5 shrink-0 place-items-center rounded-full bg-[var(--lime)] text-[#111]"><Check className="size-3" strokeWidth={3} /></span>{r}</li>)}</ul></>}
      {d.sentiment && (
        <div className="grid gap-2 border-t border-[var(--line)] pt-3">
          <span className="flex items-baseline justify-between"><b className="text-[14px]">Comment mood</b><span className="text-[12px] text-[var(--mute)]">{fmtNum(d.sentiment.n)} comments read</span></span>
          <SplitBar parts={[{ label: 'Positive', value: d.sentiment.pos, color: '#12924a' }, { label: 'Neutral', value: d.sentiment.neu, color: '#c4c6ca' }, { label: 'Negative', value: d.sentiment.neg, color: '#d4483b' }]} />
        </div>
      )}
    </section>
  )
}

function Audience({ d }: { d: Deep }) {
  if (d.audience) return null
  return (
    <section className="card grid gap-2 p-5">
      <span className="flex items-center gap-2"><Lock className="size-4" /><b className="text-[15px]">Audience: age, gender, cities</b></span>
      <p className="text-[13px] text-[var(--mute)]">{d.audience_reason === 'follower_sampling_not_run' ? 'We read this from a sample of their followers. It opens once Instagram approves our app; until then we match on content and engagement.' : 'Opens once Instagram approves our app.'}</p>
    </section>
  )
}

function Posts({ d }: { d: Deep }) {
  const [sort, setSort] = React.useState('Newest')
  const ps = sort === 'Newest' ? d.posts : [...d.posts].sort((a, b) => b.er_pct - a.er_pct)
  return (
    <Block title={`Last ${d.posts.length} posts`} line="Tap one to open it on Instagram" right={<Segmented options={['Newest', 'Best']} value={sort} onChange={setSort} />}>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {ps.map((p) => <PostThumb key={p.shortcode} post={p} metric={p.views ? 'views' : 'er'} href={p.url && p.url !== '#' ? p.url : `https://www.instagram.com/p/${p.shortcode}/`} />)}
      </div>
    </Block>
  )
}

function Mix({ d }: { d: Deep }) {
  const p = usePalette()
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Block title="What they post" line="Share of posts and engagement per format">
        <SplitBar parts={d.formats.map((f) => ({ label: TYPE[f.type], value: f.n, color: p[f.type] }))} />
        <FormatBars rows={d.formats.map((f) => ({ type: f.type, value: f.avg_er }))} metric="Engagement" fmt={(v) => `${(+v).toFixed(1)}%`} height={160} />
      </Block>
      <Block title="What about" line="Themes across their posts">
        <ul className="grid gap-2">
          {d.themes.slice(0, 6).map((t) => {
            const max = Math.max(...d.themes.map((x) => x.n))
            return (
              <li key={t.theme} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 text-[13px]">
                <span className="font-semibold">{t.theme}</span><span className="tabular-nums text-[var(--mute)]">{t.n} posts{t.avg_er != null ? `, ${(+t.avg_er).toFixed(1)}%` : ''}</span>
                <span className="col-span-2 h-2 rounded-full bg-[var(--stage)]"><span className="block h-full rounded-full bg-[var(--ink)]" style={{ width: `${(t.n / max) * 100}%` }} /></span>
              </li>
            )
          })}
        </ul>
      </Block>
    </div>
  )
}

function Brands({ d }: { d: Deep }) {
  if (!d.brands.length) return <Block title="Brands they have worked with"><p className="text-[14px] text-[var(--mute)]">No brand tags or partnerships in the posts we have read.</p></Block>
  const ts = d.brands.flatMap((b) => [b.first_at, b.last_at]).filter(Boolean).map((s) => +new Date(s!))
  const lo = Math.min(...ts), hi = Math.max(...ts)
  const x = (s: string | null) => (s ? ((+new Date(s) - lo) / Math.max(1, hi - lo)) * 100 : 0)
  return (
    <Block title={`Brands they have worked with, ${d.brands.length}`} line="From tags and paid partnerships in their posts">
      <ul className="grid gap-2.5">
        {d.brands.map((b, i) => (
          <li key={b.username} className="grid grid-cols-[minmax(0,180px)_minmax(0,1fr)] items-center gap-3 animate-in fade-in slide-in-from-left-1 fill-mode-both" style={{ animationDelay: `${i * 50}ms` }}>
            <span className="flex min-w-0 items-center gap-2"><Avatar src={b.logo} name={b.username} size={28} /><span className="min-w-0"><b className="block truncate text-[13px]">{b.name || b.username}</b><span className="text-[11px] text-[var(--mute)]">{b.posts ?? 1} post{(b.posts ?? 1) === 1 ? '' : 's'}{b.signals.includes('paid partnership') ? ', paid' : ''}</span></span></span>
            <span className="relative h-5">
              <span className="absolute inset-x-0 top-1/2 h-px bg-[var(--line)]" />
              <span className={cn('absolute top-1/2 h-2 min-w-2 -translate-y-1/2 rounded-full', b.signals.includes('paid partnership') ? 'bg-[var(--lime)] ring-1 ring-[var(--ink)]' : 'bg-[var(--ink)]')} style={{ left: `${x(b.first_at)}%`, width: `${Math.max(1.5, x(b.last_at) - x(b.first_at))}%` }} title={`${day(b.first_at)} to ${day(b.last_at)}`} />
            </span>
          </li>
        ))}
      </ul>
      <div className="flex justify-between pl-[192px] text-[11px] text-[var(--mute)]"><span>{day(new Date(lo).toISOString())}</span><span>{day(new Date(hi).toISOString())}</span></div>
    </Block>
  )
}

