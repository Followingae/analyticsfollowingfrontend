'use client'

/** /planner: the latest creator calendar, or the way in. Older plans fall back to the post workspace. */
import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Camera, Flag, Users, Wallet } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { ActionButton } from '../../../mf'
import { ErrorState, Write } from '../../../ui'
import { CalendarBoard, useCalendar } from './CalendarBoard'

export function CalendarHome({ fallback }: { fallback: React.ReactNode }) {
  const q = useCalendar()
  if (q.isLoading) return <Skeleton className="h-[640px] rounded-[32px]" />
  if (q.isError) return <>{fallback}</>
  if (!q.data?.plan_id) return <>{fallback}</>
  return <CalendarBoard data={q.data} />
}

/** No calendar yet: what you get, as four tiles, and one button. */
export function CalendarEmpty() {
  const router = useRouter()
  const tiles = [
    { i: Flag, n: 'Moments', l: 'Ramadan, Eid, national days, with book by dates' },
    { i: Camera, n: 'Shoots', l: 'Hook, beats, shot list, every cut' },
    { i: Users, n: 'Creators', l: 'Bookable now, matched per shoot' },
    { i: Wallet, n: 'Budget', l: 'A range per shoot, ready to price' },
  ]
  return (
    <section className="stage grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="grid gap-4">
        <h2 className="disp text-[30px] font-extrabold leading-tight sm:text-[38px]">Your creator content calendar</h2>
        <p className="max-w-md text-[15px] text-[var(--mute)]">When to post, which creators, what to shoot, what it costs. Ready to book.</p>
        <Write><div><ActionButton label="Build a calendar" busyLabel="Opening" doneLabel="Opening" tone="lime" resetAfter={1} onAction={() => router.push('/planner/new')} /></div></Write>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {tiles.map((t, k) => (
          <div key={t.n} className="card grid content-start gap-2 p-4 animate-in fade-in slide-in-from-bottom-1 fill-mode-both" style={{ animationDelay: `${k * 120}ms` }}>
            <span className="grid size-10 place-items-center rounded-xl bg-[var(--lime)]"><t.i className="size-5 text-[#0d0f12]" aria-hidden="true" /></span>
            <span className="text-[16px] font-semibold">{t.n}</span>
            <span className="text-[13px] text-[var(--mute)]">{t.l}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export function CalendarError({ error, retry }: { error: unknown; retry: () => unknown }) {
  return <ErrorState error={error} onRetry={retry} />
}
