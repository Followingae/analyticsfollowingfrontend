'use client'

/** /planner: the plan as one workspace, or the start of a new one. */
import * as React from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { plannerApi } from '@/services/ssPlanner'
import { Skeleton } from '@/components/ui/skeleton'
import { ActionButton } from '../mf'
import { ErrorState, ModuleGate, Write } from '../ui'
import { PlannerWorkspace } from './planner/PlannerWorkspace'
import { NotConnected, PlannerNew } from './planner/PlannerNew'
import { PLANNER_SETUP_STATE } from './planner/states'
import { useReviewState } from '../review/registry'
import { CalendarEmpty, CalendarHome } from './planner/calendar/CalendarHome'
import { SsError } from '@/services/ssApi'

export function PlannerModule() {
  return <ModuleGate moduleKey="planner">{() => <CalendarHome fallback={<PlannerBody />} />}</ModuleGate>
}

function PlannerBody() {
  const q = useQuery({ queryKey: ['ss', 'planner', 'v2', 'items'], queryFn: () => plannerApi.items() })
  const st = useReviewState('planner')
  if (st === 'no_instagram') return <NotConnected />
  if (st === 'setup_start') return <CalendarEmpty />
  if (st && PLANNER_SETUP_STATE[st]) return <PlannerNew review={PLANNER_SETUP_STATE[st]} />
  if (q.isLoading) return <Skeleton className="h-[640px] rounded-[32px]" />
  if (q.isError && q.error instanceof SsError && q.error.status === 409) return <NotConnected />
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  if (!q.data!.items.length) return <CalendarEmpty />
  return <PlannerWorkspace data={q.data!} at={st === 'empty_week' ? '2027-06-07' : undefined} view={st === 'ideas' ? 'Ideas' : undefined} />
}

/** No plan yet: what a plan is, drawn as a week, and the one way in. */
function NoPlan() {
  const router = useRouter()
  const week = [['reel', 'story'], [], ['carousel'], ['reel'], ['story'], ['carousel', 'reel'], []] as const
  return (
    <section className="stage grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="grid gap-4">
        <h2 className="disp text-[30px] font-extrabold leading-tight sm:text-[38px]">Plan your posts around what works for you</h2>
        <p className="max-w-md text-[15px] text-[var(--mute)]">Tell us the period, your goals and your key dates. We read your posts and draft every one: the format, the day, the hour, and why. You watch it being made, then edit anything. Nothing is posted.</p>
        <Write><div><ActionButton label="Create a plan" busyLabel="Opening" doneLabel="Opening" tone="lime" resetAfter={1} onAction={() => router.push('/planner/new')} /></div></Write>
        <span className="text-[13px] text-[var(--mute)]">From 40 credits for a month, charged only when the plan is ready.</span>
      </div>
      <div aria-hidden="true" className="card grid grid-cols-7 gap-1.5 p-3 sm:p-4">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, k) => (
          <div key={d} className="grid min-h-[220px] content-start gap-1.5 rounded-[12px] bg-[var(--stage)] p-1.5">
            <span className="text-[11px] font-semibold text-[var(--mute)]">{d}</span>
            {week[k].map((t, n) => (
              <span key={n} className="grid gap-1 rounded-[8px] bg-[var(--bg)] p-1.5 animate-in fade-in slide-in-from-bottom-1 fill-mode-both" style={{ animationDelay: `${(k * 2 + n) * 120}ms` }}>
                <span className="h-10 rounded-[5px]" style={{ background: `var(--${t === 'carousel' ? 'car' : t})`, opacity: 0.85 }} />
                <span className="h-1.5 w-4/5 rounded-full bg-[var(--line)]" /><span className="h-1.5 w-3/5 rounded-full bg-[var(--line)]" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
