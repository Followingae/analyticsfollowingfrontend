'use client'

/** Calendar: visit slots, visits, campaign dates, content due and deal meetings, by day. Read only. */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, Radio } from 'lucide-react'
import { AuthGuard } from '@/components/AuthGuard'
import { SuperadminLayout } from '@/components/layouts/SuperadminLayout'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHead, Panel, Row, type Tone } from '@/components/console/primitives'
import { ReadState } from '@/components/console/surfaces'
import { consoleHomesApi, type CalendarEvent, type CalendarKind } from '@/services/consoleHomesApi'
import { cn } from '@/lib/utils'

const KIND: Record<CalendarKind, { label: string; tone: Tone }> = {
  visit_slot: { label: 'Visit slot', tone: 'info' },
  visit: { label: 'Visit', tone: 'info' },
  content_due: { label: 'Content due', tone: 'warn' },
  campaign_start: { label: 'Campaign starts', tone: 'good' },
  campaign_end: { label: 'Campaign ends', tone: 'neutral' },
  meeting: { label: 'Meeting', tone: 'neutral' },
}

const DAYS = 42
const iso = (d: Date) => d.toISOString().slice(0, 10)
const dayKey = (at: string) => new Date(at).toLocaleDateString('en-CA', { timeZone: 'Asia/Dubai' })
const dayLabel = (key: string) =>
  new Date(`${key}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
const time = (at: string) =>
  new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' })

export default function CalendarPage() {
  return (
    <AuthGuard requireAuth>
      <SuperadminLayout><CalendarHome /></SuperadminLayout>
    </AuthGuard>
  )
}

function CalendarHome() {
  const router = useRouter()
  const [start, setStart] = useState(() => { const d = new Date(); d.setDate(d.getDate() - 7); return d })
  const [events, setEvents] = useState<CalendarEvent[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [only, setOnly] = useState<CalendarKind | 'all'>('all')

  const load = useCallback(async () => {
    setFailed(false); setEvents(null)
    try { setEvents((await consoleHomesApi.calendar(iso(start), DAYS)).events) } catch { setFailed(true) }
  }, [start])
  useEffect(() => { load() }, [load])

  const shift = (n: number) => setStart(s => { const d = new Date(s); d.setDate(d.getDate() + n); return d })
  const shown = useMemo(() => (events ?? []).filter(e => only === 'all' || e.kind === only), [events, only])
  const byDay = useMemo(() => {
    const m = new Map<string, CalendarEvent[]>()
    for (const e of shown) { const k = dayKey(e.at); m.set(k, [...(m.get(k) ?? []), e]) }
    return [...m.entries()]
  }, [shown])
  const today = dayKey(new Date().toISOString())
  const end = new Date(start); end.setDate(end.getDate() + DAYS - 1)
  const range = `${start.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} to ${end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`

  return (
    <div className="mx-auto w-full max-w-5xl space-y-ds-5 p-ds-3 md:p-ds-4">
      <PageHead title="Calendar" sub="Visits, content due, campaign dates and meetings, day by day."
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" aria-label="Earlier" onClick={() => shift(-DAYS)}><ChevronLeft className="h-4 w-4" /></Button>
            <span className="text-sm tabular-nums text-muted-foreground">{range}</span>
            <Button variant="outline" size="sm" aria-label="Later" onClick={() => shift(DAYS)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        } />

      <div className="flex flex-wrap gap-2">
        {(['all', ...Object.keys(KIND)] as (CalendarKind | 'all')[]).map(k => {
          const n = k === 'all' ? events?.length ?? 0 : (events ?? []).filter(e => e.kind === k).length
          return (
            <button key={k} type="button" onClick={() => setOnly(k)}
              className={cn('rounded-ds-full px-3 py-1 text-[13px] transition-colors',
                only === k ? 'bg-foreground text-background' : 'bg-black/[0.04] text-muted-foreground hover:text-foreground dark:bg-white/[0.06]')}>
              {k === 'all' ? 'Everything' : KIND[k].label} <span className="tabular-nums opacity-70">{n}</span>
            </button>
          )
        })}
      </div>

      <ReadState failed={failed} loading={events === null} empty={byDay.length === 0} what="the calendar"
        onRetry={load} nothing={<Panel title="Nothing dated"><p className="text-sm text-muted-foreground">Nothing falls in {range}.</p></Panel>}
        skeleton={<div className="space-y-3">{[0, 1, 2].map(n => <Skeleton key={n} className="h-28 w-full rounded-ds-xl" />)}</div>}>
        <div className="space-y-ds-4">
          {byDay.map(([day, list]) => (
            <Panel key={day} title={day === today ? `Today, ${dayLabel(day)}` : dayLabel(day)} flush>
              {list.map((e, i) => (
                <Row key={i} tone={KIND[e.kind].tone}
                  title={<>{e.title}{e.creator ? <span className="text-muted-foreground"> · @{e.creator}</span> : null}</>}
                  meta={[KIND[e.kind].label, e.kind === 'campaign_start' || e.kind === 'campaign_end' ? null : time(e.at),
                    e.ends_at ? `to ${time(e.ends_at)}` : null, e.place, e.note,
                    e.campaign && e.campaign !== e.title ? e.campaign : null].filter(Boolean).join(' · ')}
                  right={e.kind === 'visit_slot'
                    ? <span className="text-[12.5px] tabular-nums text-muted-foreground">{e.booked ?? 0}{e.capacity ? ` of ${e.capacity}` : ''} booked</span>
                    : undefined}
                  actions={(e.kind === 'visit_slot' || e.kind === 'visit') && e.campaign_id
                    ? <Button variant="ghost" size="sm" title="Open the live board for this day"
                        onClick={() => router.push(`/work/live/${e.campaign_id}?day=${day}`)}>
                        <Radio className="mr-1.5 h-3.5 w-3.5" />Live day
                      </Button>
                    : undefined}
                  onClick={e.href ? () => router.push(e.href!) : undefined} />
              ))}
            </Panel>
          ))}
        </div>
      </ReadState>
    </div>
  )
}
