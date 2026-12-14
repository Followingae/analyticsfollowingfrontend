'use client'

/** "Since your last read": what a refresh brought, one big delta per change, the moves done or open,
 *  and when the next read lands. Stored reports only; the first read has its own state. */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { ssSince, type Since, type SinceMove } from '@/services/ssSince'
import { Icon } from '../../ui'

const day = (s?: string) => (s ? new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '')
const MOVE_ICON: Record<string, string> = { match: 'users', planner: 'cal', briefs: 'doc' }

export function SinceStrip() {
  const q = useQuery({ queryKey: ['ss', 'account', 'since'], queryFn: ssSince.get, staleTime: 60_000 })
  if (q.isLoading) return <Skeleton className="h-[180px] rounded-[28px]" />
  if (q.isError || !q.data || q.data.state === 'none') return null
  const s = q.data
  return (
    <section className="grid gap-5" aria-label="Since your last read">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="disp text-[22px] font-extrabold leading-tight sm:text-[26px]">{s.state === 'first' ? 'Your first read' : 'Since your last read'}</h2>
        <span className="text-[13px] font-semibold text-[var(--mute)]">Next read {day(s.next_read_at)}, {s.cadence}</span>
      </div>
      {s.state === 'first' ? <First s={s} /> : <Deltas s={s} />}
      {!!s.moves?.length && <Moves moves={s.moves} />}
    </section>
  )
}

function First({ s }: { s: Since }) {
  return (
    <div className="flex flex-wrap items-center gap-x-10 gap-y-4 rounded-[28px] bg-[var(--lime)] p-6 sm:p-8">
      <div><div className="disp text-[44px] font-extrabold leading-none">{s.posts ?? 0}</div><div className="mt-1 text-[13px] font-semibold">Posts read</div></div>
      <div><div className="disp text-[44px] font-extrabold leading-none">{day(s.read_at)}</div><div className="mt-1 text-[13px] font-semibold">Baseline set</div></div>
      <div className="flex items-center gap-2 text-[14px] font-semibold"><Icon name="refresh" className="!size-4" />Changes show here from {day(s.next_read_at)}</div>
    </div>
  )
}

function Deltas({ s }: { s: Since }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {(s.items ?? []).map((x) => (
        <li key={x.key} className={cn('grid min-w-0 content-between gap-3 rounded-[22px] p-5', x.changed ? 'bg-[var(--lime)]' : 'bg-[var(--stage)]')}
          title={x.detail ?? undefined}>
          <div className={cn('disp whitespace-nowrap text-[26px] font-extrabold leading-none tabular-nums xl:text-[30px]',
            x.up === false && 'text-[#d4483b]')}>{x.value}</div>
          <div className="truncate text-[13px] font-semibold text-[var(--ink2)]">{x.label}</div>
        </li>
      ))}
    </ul>
  )
}

function Moves({ moves }: { moves: SinceMove[] }) {
  const done = moves.filter((m) => m.done).length
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-[13px] font-bold">Moves {done}/{moves.length}</span>
      {moves.map((m) => (
        <span key={m.key} title={m.title ?? undefined}
          className={cn('inline-flex h-9 max-w-full items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold',
            m.done ? 'bg-[var(--ink)] text-[var(--bg)]' : 'border border-[var(--line)] text-[var(--ink2)]')}>
          <Icon name={m.done ? 'check' : MOVE_ICON[m.module]} className="!size-4 flex-none" />
          <span className="truncate">{m.done ? 'Done' : 'Open'}: {m.title}</span>
        </span>
      ))}
    </div>
  )
}
