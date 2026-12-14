'use client'

/**
 * "Your year": the period-aware layer under the Creator audit. Every block comes from the server's
 * real data and hides when its data is missing. 12m and 90d show the month chart; 30d shows the
 * scorecard and creators only.
 */
import * as React from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { dirhams } from '@/services/ssApi'
import type { Range } from '@/services/ssDepth'
import { ssYear, type Year, type YearCreator, type YearMarker } from '@/services/ssYear'
import { Avatar, Icon, Write } from '../../ui'

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const TITLE: Record<string, string> = { '12m': 'Your year', '90d': 'Your quarter', '30d': 'Your month', '7d': 'Your month' }

function useGo() {
  const router = useRouter()
  return (href: string) => {
    if (window.location.pathname.startsWith('/ss-preview')) {
      const u = new URL(href, window.location.origin)
      const p = new URLSearchParams(u.search); p.set('view', u.pathname.replace('/', ''))
      window.location.assign(`/ss-preview?${p.toString()}`)
    } else router.push(href)
  }
}

export function YearSection({ range }: { range: Range }) {
  const q = useQuery({ queryKey: ['ss', 'account', 'year', range], queryFn: () => ssYear.get(range), staleTime: 300_000 })
  if (q.isLoading) return <Skeleton className="h-[360px] rounded-[32px]" />
  if (q.isError || !q.data) return null
  const y = q.data
  const chart = range === '12m' || range === '90d'
  const hasMonths = y.months.some((m) => m.er_pct != null)
  return (
    <section className="grid gap-8 sm:gap-10" aria-label={TITLE[range]}>
      <h2 className="disp text-[28px] font-extrabold leading-tight sm:text-[34px]">{TITLE[range]}</h2>
      {chart && hasMonths && <YearChart y={y} />}
      {y.moments.length > 0 && <Moments y={y} />}
      {y.creators.length > 0 && <Creators y={y} />}
    </section>
  )
}

/* ── 1. months + markers ─────────────────────────────────────────────── */

function YearChart({ y }: { y: Year }) {
  const go = useGo()
  const max = Math.max(...y.months.map((m) => m.er_pct ?? 0), 0.01)
  const n = y.months.length
  const idx = (d: string) => {
    const i = y.months.findIndex((m) => m.m === d.slice(0, 7))
    return i < 0 ? null : (i + (Number(d.slice(8, 10)) - 1) / 31) / n * 100
  }
  const best = y.months.reduce((b, m) => ((m.er_pct ?? -1) > (b.er_pct ?? -1) ? m : b), y.months[0])
  const creators = y.markers.filter((m): m is Extract<YearMarker, { kind: 'creator' }> => m.kind === 'creator')
  const moments = y.markers.filter((m): m is Extract<YearMarker, { kind: 'moment' }> => m.kind === 'moment')
  return (
    <div className="card grid min-w-0 gap-6 p-5 sm:p-8">
      <div className="contents">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="disp text-[40px] font-extrabold leading-none sm:text-[48px]">{best.er_pct}%</div>
            <div className="mt-1 text-[13px] font-semibold text-[var(--mute)]">Best month, {MON[Number(best.m.slice(5)) - 1]}</div>
          </div>
          <div className="flex items-center gap-4 text-[12px] font-semibold text-[var(--mute)]">
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[var(--ink)]" />Creator post</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rotate-45 bg-[var(--lime)] ring-1 ring-[var(--ink)]" />Moment</span>
          </div>
        </div>
        <div className="relative">
          <div className="flex h-[160px] items-end gap-1 sm:gap-2">
            {y.months.map((m) => (
              <div key={m.m} className="flex h-full min-w-0 flex-1 flex-col justify-end" title={m.er_pct != null ? `${m.er_pct}% engagement, ${m.posts} posts` : 'Before our read'}>
                {m.er_pct != null
                  ? <div className={cn('rounded-t-[8px]', m === best ? 'bg-[var(--lime)]' : 'bg-[var(--ink)]')} style={{ height: `${Math.max(6, (m.er_pct / max) * 100)}%` }} />
                  : <div className="h-[3px] rounded-full bg-[var(--line)]" />}
              </div>
            ))}
          </div>
          <div className="relative mt-3 h-8 border-t border-[var(--line)]">
            {moments.map((m) => { const x = idx(m.d); return x == null ? null : (
              <span key={m.name + m.d} title={`${m.name}, ${m.d}`} className="absolute top-2 size-3 -translate-x-1/2 rotate-45 bg-[var(--lime)] ring-1 ring-[var(--ink)]" style={{ left: `${x}%` }} />
            ) })}
          </div>
          <div className="relative h-10">
            {creators.map((m) => { const x = idx(m.d); return x == null ? null : (
              <button key={m.username + m.d} type="button" title={`@${m.username}, ${m.d}`} onClick={() => m.url ? window.open(m.url, '_blank', 'noopener') : go(`/match?from=audit&handles=${encodeURIComponent(m.username)}`)}
                className="absolute top-0 -translate-x-1/2 rounded-full ring-2 ring-[var(--bg)] transition-transform hover:z-10 hover:scale-125" style={{ left: `${x}%` }}>
                <Avatar src={m.avatar} name={m.username} size={26} />
              </button>
            ) })}
          </div>
          <div className="flex gap-1 sm:gap-2">
            {y.months.map((m, i) => <span key={m.m} className="min-w-0 flex-1 text-center text-[11px] font-semibold text-[var(--mute)]">{(y.months.length <= 6 || i % 2 === 0) ? MON[Number(m.m.slice(5)) - 1] : ''}</span>)}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── 2. moments scorecard ────────────────────────────────────────────── */

function Moments({ y }: { y: Year }) {
  const max = Math.max(...y.moments.flatMap((m) => [m.you_x ?? 0, m.peers_x ?? 0]), 1)
  return (
    <div className="card grid min-w-0 gap-6 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-[18px] font-bold">Moments</h3>
        <div className="flex items-center gap-4 text-[12px] font-semibold text-[var(--mute)]">
          <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-[var(--ink)]" />You</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-[var(--line2)]" />Similar brands</span>
        </div>
      </div>
      <ul className="grid gap-5">
        {y.moments.map((m) => (
          <li key={m.name + m.start} className={cn('grid gap-2 sm:grid-cols-[180px_1fr] sm:items-center sm:gap-6', m.skipped && 'opacity-45')}
            title={m.skipped ? 'No post from you' : `${m.posts} posts. 1x is the account's own average.`}>
            <div className="min-w-0">
              <div className="truncate text-[15px] font-bold">{m.name}</div>
              <div className="text-[12px] font-semibold text-[var(--mute)]">{new Date(m.start).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}{m.skipped ? ', skipped' : ''}</div>
            </div>
            <div className="grid gap-1.5">
              <Bar v={m.you_x} max={max} />
              <Bar v={m.peers_x} max={max} dim />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Bar({ v, max, dim }: { v: number | null; max: number; dim?: boolean }) {
  return (
    <div className="grid grid-cols-[1fr_44px] items-center gap-3">
      <span className="h-3 overflow-hidden rounded-full bg-[var(--stage)]">
        {v != null && <span className={cn('block h-full rounded-full', dim ? 'bg-[var(--line2)]' : 'bg-[var(--ink)]')} style={{ width: `${Math.max(3, (v / max) * 100)}%` }} />}
      </span>
      <span className="text-right text-[13px] font-bold tabular-nums">{v != null ? `${v}x` : ''}</span>
    </div>
  )
}

/* ── 3. creators over the period ─────────────────────────────────────── */

function Creators({ y }: { y: Year }) {
  const go = useGo()
  const total = y.creators.reduce((s, c) => s + (c.value_cents || 0), 0)
  return (
    <div className="card grid min-w-0 gap-6 p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h3 className="text-[18px] font-bold">Creators who posted about you</h3>
        {!y.prices_hidden && total > 0 && <div className="text-right"><div className="disp text-[28px] font-extrabold leading-none">{dirhams(total)}</div><div className="text-[12px] font-semibold text-[var(--mute)]">At our rates</div></div>}
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {y.creators.map((c, i) => <CreatorTile key={c.username} c={c} rank={i + 1} hidden={y.prices_hidden} go={go} />)}
      </ul>
    </div>
  )
}

function CreatorTile({ c, rank, hidden, go }: { c: YearCreator; rank: number; hidden?: boolean; go: (h: string) => void }) {
  const stat = c.lift_pct != null ? `${c.lift_pct > 0 ? '+' : ''}${c.lift_pct}%` : `${c.posts} post${c.posts === 1 ? '' : 's'}`
  const rebook = c.verdict !== 'drop'
  return (
    <li className={cn('relative grid min-w-0 justify-items-center gap-2.5 rounded-[22px] bg-[var(--stage)] p-4 text-center', c.verdict === 'drop' && 'opacity-70')}>
      <span className="absolute left-3 top-3 text-[12px] font-bold text-[var(--mute)]">{rank}</span>
      <Avatar src={c.avatar} name={c.username} size={56} />
      <div className="w-full truncate text-[13px] font-bold">@{c.username}</div>
      <div className={cn('disp text-[20px] font-extrabold leading-none', c.verdict === 'drop' && 'text-[var(--mute)]')}>{stat}</div>
      {!hidden && c.value_cents ? <div className="text-[12px] font-semibold text-[var(--mute)]">{dirhams(c.value_cents)}</div> : null}
      {!rebook ? <span className="inline-flex h-8 items-center rounded-full border border-[var(--line)] px-3.5 text-[12px] font-semibold text-[var(--mute)]">Drop</span>
        : c.bookable
        ? <Write><button type="button" onClick={() => go(`/match?from=audit&handles=${encodeURIComponent(c.username)}`)}
            className="inline-flex h-8 items-center gap-1 rounded-full bg-[var(--ink)] px-3.5 text-[12px] font-semibold text-[var(--bg)]">
            Rebook<Icon name="right" className="!size-3.5" /></button></Write>
        : <span className="inline-flex h-8 items-center text-[12px] font-semibold text-[var(--mute)]">Not in network</span>}
    </li>
  )
}
