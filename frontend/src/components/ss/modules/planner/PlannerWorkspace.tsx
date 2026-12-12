'use client'

/**
 * /planner: one workspace. Week (default) with post cards you drag between days and onto the
 * best open slots; Month in compact cells; Quarter and Year as heatmaps; Preview, the week as a
 * card carousel. A collapsible rail holds plan health, filters and key dates. Any card opens the
 * post editor drawer.
 */
import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Bookmark, ChevronLeft, ChevronRight, Heart, MessageCircle, PanelRightClose, PanelRightOpen, Plus, RefreshCw, Send, Sparkles, UserPlus } from 'lucide-react'
import { fixturesOn, ssApi } from '@/services/ssApi'
import { cn } from '@/lib/utils'
import {
  plannerApi, addDays, fmtShort, parse, weekStart, ymd, DAYS, MONTHS, FORMAT_LABEL, FORMAT_PLURAL, STATUSES, STATUS_LABEL,
  type Format, type ItemsResponse, type ItemStatus, type PlanItemV2, type Slot,
} from '@/services/ssPlanner'
import { ActionButton, Segmented, ssToast } from '../../mf'
import { ExportMenu } from '../../depth/kit'
import { fmtNum } from '../../depth/charts'
import { Avatar, useReadOnly } from '../../ui'
import { FormatDot, FormatIcon, FORMAT_INK, FORMAT_VAR } from './bits'
import { PostEditor } from './PostEditor'
import { IdeasEditorial } from './IdeasEditorial'
import { AddDayButton, AddPost, CardMenu, Changes, ChangedContext, Rebuild, RedoWeek, TweakBar, useChangedState } from './Tweaks'
import { Lock } from 'lucide-react'

const VIEWS = ['Week', 'Ideas', 'Month', 'Quarter', 'Year', 'Preview'] as const
type View = typeof VIEWS[number]
const FORMATS: Format[] = ['reel', 'carousel', 'post', 'story']
export const TODAY = '2026-12-11'
const todayStr = () => (typeof window !== 'undefined' && fixturesOn() ? TODAY : ymd(new Date()))
const nowHM = () => (typeof window !== 'undefined' && fixturesOn() ? '09:00' : new Date().toTimeString().slice(0, 5))
export const STATUS_TONE: Record<ItemStatus, string> = {
  draft: 'bg-[var(--stage)] text-[var(--mute)]', approved: 'bg-[var(--lime)] text-[#111]', in_brief: 'bg-[var(--reel-t)] text-[var(--reel)]',
  produced: 'bg-[var(--ink)] text-[var(--bg)]', posted: 'bg-[var(--car-t)] text-[var(--car)]',
}
const KEY = ['ss', 'planner', 'v2', 'items']

export function PlannerWorkspace({ data, at, view: view0 }: { data: ItemsResponse; at?: string; view?: string }) {
  const qc = useQueryClient()
  const router = useRouter()
  const readOnly = useReadOnly()
  const params = typeof window === 'undefined' ? new URLSearchParams() : new URLSearchParams(window.location.search)
  const [view, setView] = React.useState<View>(() => (VIEWS.find((v) => v === view0 || v.toLowerCase() === params.get('view2')) || 'Week'))
  const [anchor, setAnchor] = React.useState(() => at || params.get('at') || todayStr())
  const [rail, setRail] = React.useState(() => (params.get('rail') ? params.get('rail') !== '0' : typeof window !== 'undefined' && window.innerWidth >= 1600))
  const [open, setOpen] = React.useState<string | null>(() => params.get('post'))
  const [fmt, setFmt] = React.useState<Record<Format, boolean>>({ reel: true, carousel: true, post: true, story: true })
  const [st, setSt] = React.useState<Record<ItemStatus, boolean>>({ draft: true, approved: true, in_brief: true, produced: true, posted: true })
  const items = data.items.filter((i) => fmt[i.type] && st[i.status])
  const planId = data.items[0]?.plan_id
  const first = data.items[0]?.date ?? todayStr(), last = data.items[data.items.length - 1]?.date ?? todayStr()

  const wk = weekStart(anchor)
  const range = view === 'Week' || view === 'Preview' ? [wk, addDays(wk, 6)]
    : view === 'Month' || view === 'Ideas' ? [anchor.slice(0, 8) + '01', ymd(new Date(parse(anchor).getFullYear(), parse(anchor).getMonth() + 1, 0))]
      : view === 'Quarter' ? [first.slice(0, 8) + '01', ymd(new Date(parse(first).getFullYear(), parse(first).getMonth() + 3, 0))]
        : [first.slice(0, 8) + '01', ymd(new Date(parse(first).getFullYear(), parse(first).getMonth() + 12, 0))]
  const step = (n: number) => setAnchor((a) => view === 'Month' || view === 'Ideas' ? ymd(new Date(parse(a).getFullYear(), parse(a).getMonth() + n, 1)) : addDays(a, 7 * n))
  const label = view === 'Week' || view === 'Preview'
    ? `${fmtShort(wk)} to ${fmtShort(addDays(wk, 6))} ${parse(addDays(wk, 6)).getFullYear()}`
    : view === 'Month' || view === 'Ideas' ? `${MONTHS[parse(anchor).getMonth()]} ${parse(anchor).getFullYear()}`
      : view === 'Quarter' ? `${MONTHS[parse(range[0]).getMonth()].slice(0, 3)} to ${MONTHS[parse(range[1]).getMonth()].slice(0, 3)} ${parse(range[1]).getFullYear()}`
        : `${MONTHS[parse(range[0]).getMonth()].slice(0, 3)} ${parse(range[0]).getFullYear()} to ${MONTHS[parse(range[1]).getMonth()].slice(0, 3)} ${parse(range[1]).getFullYear()}`

  const slots = useQuery({ queryKey: ['ss', 'planner', 'v2', 'slots', wk], queryFn: () => plannerApi.slots(wk, addDays(wk, 6)), enabled: view === 'Week', staleTime: 60_000 })

  const move = async (id: string, date: string, time?: string) => {
    const prev = qc.getQueryData<ItemsResponse>(KEY)
    qc.setQueryData<ItemsResponse>(KEY, (d) => d && { ...d, items: d.items.map((p) => (p.id === id ? { ...p, date, time: time ?? p.time, week_start: weekStart(date) } : p)) })
    try {
      await plannerApi.patch(id, time ? { date, time } : { date })
      ssToast(`Moved to ${fmtShort(date)}${time ? ` at ${time}` : ''}`)
      qc.invalidateQueries({ queryKey: ['ss', 'planner', 'v2'] })
    } catch { qc.setQueryData(KEY, prev); ssToast('Could not move that post') }
  }
  const changed = useChangedState()
  const [dlg, setDlg] = React.useState<null | 'redo' | 'rebuild' | 'changes' | { add: string }>(() => (params.get('dlg') === 'redo' ? 'redo' : params.get('dlg') === 'rebuild' ? 'rebuild' : null))
  const selected = data.items.find((i) => i.id === open) || null

  return (
    <ChangedContext.Provider value={changed}>
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center gap-3 border-b border-[var(--line)] bg-[var(--bg)]/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <div className="max-w-full overflow-x-auto"><Segmented options={[...VIEWS]} value={view} onChange={(v: string) => setView(v as View)} /></div>
        {view !== 'Quarter' && view !== 'Year' && (
          <div className="flex items-center gap-1.5">
            <button type="button" aria-label="Previous" onClick={() => step(-1)} className="grid size-10 place-items-center rounded-full border border-[var(--line)] hover:border-[var(--ink)]"><ChevronLeft className="size-4" /></button>
            <b className="min-w-[13ch] text-center text-[15px] tabular-nums">{label}</b>
            <button type="button" aria-label="Next" onClick={() => step(1)} className="grid size-10 place-items-center rounded-full border border-[var(--line)] hover:border-[var(--ink)]"><ChevronRight className="size-4" /></button>
            <button type="button" onClick={() => setAnchor(todayStr())} className="h-10 rounded-full px-3 text-[13px] font-semibold text-[var(--mute)] hover:text-[var(--ink)]">Today</button>
          </div>
        )}
        {(view === 'Quarter' || view === 'Year') && <b className="text-[15px]">{label}</b>}
        <div className="ml-auto flex items-center gap-2">
          {!readOnly && planId && <TweakBar onRedo={view === 'Week' ? () => setDlg('redo') : undefined} onRebuild={() => setDlg('rebuild')} onChanges={() => setDlg('changes')} />}
          {!readOnly && <Link href="/planner/new" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 text-[13px] font-semibold text-[var(--bg)]"><Plus className="size-4" strokeWidth={2.2} />New plan</Link>}
          {planId && <Link href={`/planner/${planId}/report`} className="hidden h-10 items-center rounded-full border border-[var(--line)] px-3.5 text-[13px] font-semibold hover:border-[var(--ink)] sm:inline-flex">Results</Link>}
          <ExportMenu filename="content-plan" csvPath={plannerApi.csvPath(planId)} items={['CSV', 'PDF']} />
          <button type="button" aria-label={rail ? 'Hide the side panel' : 'Show the side panel'} onClick={() => setRail((r) => !r)}
            className="hidden size-10 place-items-center rounded-full border border-[var(--line)] hover:border-[var(--ink)] lg:grid">
            {rail ? <PanelRightClose className="size-4" /> : <PanelRightOpen className="size-4" />}</button>
        </div>
      </div>

      {!rail && <HealthBar planId={planId} onOpen={() => setRail(true)} />}
      <div className={cn('grid grid-cols-[minmax(0,1fr)] items-start gap-5', rail && 'lg:grid-cols-[minmax(0,1fr)_300px]')}>
        <div key={view} className="min-w-0 animate-in fade-in duration-300">
          {view === 'Week' && <WeekView wk={wk} items={items} slots={slots.data?.items || []} onOpen={setOpen} onMove={readOnly ? undefined : move} onAdd={readOnly || !planId ? undefined : (d) => setDlg({ add: d })} />}
          {view === 'Ideas' && <IdeasEditorial items={items.filter((i) => i.date >= range[0] && i.date <= range[1])} swap={data.swap} onOpen={setOpen} />}
          {view === 'Month' && <MonthView anchor={anchor} items={items} onPick={(d) => { setAnchor(d); setView('Week') }} onOpen={setOpen} />}
          {view === 'Quarter' && <Heat from={range[0]} months={3} items={data.items} onPick={(d) => { setAnchor(d); setView('Week') }} />}
          {view === 'Year' && <Heat from={range[0]} months={12} items={data.items} onPick={(d) => { setAnchor(d); setView('Week') }} />}
          {view === 'Preview' && <Preview wk={wk} items={items} onOpen={setOpen} onWeek={step} />}
        </div>
        {rail && <Rail planId={planId} range={range} all={data} fmt={fmt} setFmt={setFmt} st={st} setSt={setSt} onPickDate={(d) => { setAnchor(d); setView('Week') }} />}
      </div>

      <PostEditor item={selected} onClose={() => setOpen(null)} onPickCreator={(it) => router.push(`/match?slot=${it.id}&format=${it.type}`)}
        neighbours={(() => { const i = items.findIndex((x) => x.id === open); return { prev: items[i - 1]?.id ?? null, next: items[i + 1]?.id ?? null } })()}
        onNav={setOpen} />
      <p className="sr-only">Plan from {fmtShort(first)} to {fmtShort(last)}</p>
      {planId && <>
        <RedoWeek planId={planId} wk={wk} open={dlg === 'redo'} onOpenChange={(o) => setDlg(o ? 'redo' : null)} />
        <Rebuild planId={planId} open={dlg === 'rebuild'} onOpenChange={(o) => setDlg(o ? 'rebuild' : null)} />
        <Changes planId={planId} open={dlg === 'changes'} onOpenChange={(o) => setDlg(o ? 'changes' : null)} />
        <AddPost planId={planId} date={dlg && typeof dlg === 'object' ? dlg.add : null} open={!!dlg && typeof dlg === 'object'} onOpenChange={(o) => { if (!o) setDlg(null) }} />
      </>}
    </div>
    </ChangedContext.Provider>
  )
}

/* ── week ──────────────────────────────────────────────────────────────── */

function WeekView({ wk, items, slots, onOpen, onMove, onAdd }: {
  wk: string; items: PlanItemV2[]; slots: Slot[]; onOpen: (id: string) => void; onMove?: (id: string, date: string, time?: string) => void
  onAdd?: (date: string) => void
}) {
  const [over, setOver] = React.useState<string | null>(null)
  const today = todayStr(), now = nowHM()
  const days = DAYS.map((d, k) => ({ name: d, date: addDays(wk, k) }))
  const drop = (date: string, time?: string) => (e: React.DragEvent) => {
    e.preventDefault(); setOver(null)
    const id = e.dataTransfer.getData('text/plain'); if (id && onMove) onMove(id, date, time)
  }
  return (
    <>
    {!items.some((i) => i.date >= wk && i.date <= addDays(wk, 6)) && (
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-[var(--stage)] px-4 py-3 text-[14px]">
        <span><b>Nothing planned this week.</b> <span className="text-[var(--mute)]">Drop a post on a day, add your own, or use a best open slot.</span></span>
        {onAdd && <button type="button" onClick={() => onAdd(wk)} className="h-9 rounded-full bg-[var(--ink)] px-4 text-[13px] font-semibold text-[var(--bg)]">Add a post</button>}
      </div>
    )}
    <div className="grid gap-3 md:grid-cols-7 md:gap-2">
      {days.map(({ name, date }) => {
        const list = items.filter((i) => i.date === date).sort((a, b) => a.time.localeCompare(b.time))
        const slot = slots.find((s) => s.date === date)
        const isToday = date === today, past = date < today
        const nowAt = isToday ? list.findIndex((i) => i.time > now) : -1
        return (
          <section key={date} onDragOver={(e) => { if (onMove) { e.preventDefault(); setOver(date) } }} onDragLeave={() => setOver((o) => (o === date ? null : o))} onDrop={drop(date)}
            className={cn('group/day grid min-h-[140px] content-start gap-2 rounded-[18px] p-2 transition-colors md:min-h-[420px]',
                          over === date ? 'bg-[var(--lime)]/40 ring-2 ring-[var(--ink)]' : isToday ? 'bg-[var(--stage)] ring-1 ring-[var(--ink)]/20' : 'bg-[var(--stage)]/60', past && 'opacity-80')}>
            <header className="flex items-baseline justify-between px-1 pt-1">
              <span className="text-[12px] font-semibold text-[var(--mute)]">{name}</span>
              <span className={cn('grid h-7 min-w-7 place-items-center rounded-full px-1.5 text-[13px] font-bold tabular-nums', isToday && 'bg-[var(--lime)] text-[#111]')}>{parse(date).getDate()}</span>
            </header>
            {list.map((it, k) => (
              <React.Fragment key={it.id}>
                {k === nowAt && <NowLine time={now} />}
                <div className="relative">
                  <PostCard it={it} onOpen={() => onOpen(it.id)} draggable={!!onMove && it.status !== 'posted'} />
                  {onMove && <CardMenu it={it} className="absolute right-1.5 top-1.5 opacity-0 transition-opacity focus:opacity-100 group-hover/day:opacity-100" />}
                </div>
              </React.Fragment>
            ))}
            {isToday && (nowAt === -1) && <NowLine time={now} />}
            {onAdd && !past && <AddDayButton onClick={() => onAdd(date)} />}
            {slot && !past && onMove && (
              <div onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setOver(date + slot.time) }} onDrop={(e) => { e.stopPropagation(); drop(date, slot.time)(e) }}
                className={cn('grid gap-1 rounded-[14px] border-2 border-dashed p-2.5 text-[12px] transition-colors',
                              over === date + slot.time ? 'border-[var(--ink)] bg-[var(--lime)]/50' : 'border-[var(--line2,var(--line))]')}>
                <span className="flex items-center gap-1.5 font-bold"><Sparkles className="size-3.5" strokeWidth={2.2} />Best open slot, {slot.time}</span>
                <span className="text-[var(--mute)]">{slot.key_date || (slot.slot_score != null ? `${FORMAT_LABEL[slot.format]}, scores ${slot.slot_score} of 100` : slot.reason)}</span>
                <span className="text-[11px] text-[var(--mute)]">Drop a post here</span>
              </div>
            )}
          </section>
        )
      })}
    </div>
    </>
  )
}

function NowLine({ time }: { time: string }) {
  return (
    <div className="relative flex items-center gap-1.5 py-0.5" aria-label={`Now, ${time}`}>
      <span className="size-2 rounded-full bg-[#e5484d]" /><span className="h-px flex-1 bg-[#e5484d]" />
      <span className="text-[10px] font-bold text-[#e5484d] tabular-nums">{time}</span>
    </div>
  )
}

export function PostCard({ it, onOpen, draggable, compact }: { it: PlanItemV2; onOpen: () => void; draggable?: boolean; compact?: boolean }) {
  const pv = it.predicted, ac = it.actual
  const fresh = React.useContext(ChangedContext).ids.has(it.id)
  const actual = pv?.metric === 'views' ? ac?.views : ac?.engagement
  const vs = actual != null && pv?.value ? Math.round(((actual - pv.value) / pv.value) * 100) : null
  return (
    <button type="button" draggable={draggable} onDragStart={(e) => { e.dataTransfer.setData('text/plain', it.id); e.dataTransfer.effectAllowed = 'move' }} onClick={onOpen}
      className={cn('group grid w-full gap-2 overflow-hidden rounded-[14px] border border-[var(--line)] bg-[var(--bg)] p-2 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all hover:-translate-y-0.5 hover:border-[var(--ink)] hover:shadow-md',
                    draggable && 'cursor-grab active:cursor-grabbing', it.key_date && 'ring-1 ring-[var(--ink)]/40', fresh && 'bg-[var(--lime)]/25 ring-2 ring-[var(--lime)]')}>
      {!compact && !it.thumb && (
        <div className="grid h-[56px] place-items-center rounded-[10px]" style={{ background: FORMAT_INK[it.type], color: FORMAT_VAR[it.type] }}>
          <FormatIcon type={it.type} className="size-5" />
        </div>
      )}
      {!compact && it.thumb && (
        <div className="relative h-[84px] overflow-hidden rounded-[10px] bg-[var(--stage)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={it.thumb.url} alt="" loading="lazy" className="size-full object-cover" />
          <span className="absolute left-1.5 top-1.5 rounded-full bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold text-white">{it.thumb.posted ? 'Posted' : 'Like this'}</span>
          {it.duration_s && <span className="absolute bottom-1.5 right-1.5 rounded-full bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white">0:{String(it.duration_s).padStart(2, '0')}</span>}
        </div>
      )}
      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--mute)]">
        <FormatDot type={it.type} /><span className="truncate">{FORMAT_LABEL[it.type]}</span><span className="ml-auto shrink-0 tabular-nums">{it.time}</span>
      </span>
      <b className="line-clamp-3 text-[13px] leading-snug">{it.locked && <Lock className="mr-1 inline size-3 -translate-y-px" aria-label="Locked" />}{it.title}</b>
      {it.hook && !compact && <span className="line-clamp-2 text-[11px] italic text-[var(--mute)]">&ldquo;{it.hook}&rdquo;</span>}
      {it.key_date && <span className="w-fit rounded-full bg-[var(--ink)] px-2 py-0.5 text-[10px] font-bold text-[var(--bg)]">{it.key_date}</span>}
      <span className="flex flex-wrap items-center gap-1.5">
        <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold', STATUS_TONE[it.status])}>{STATUS_LABEL[it.status]}</span>
        {it.creator ? <Avatar src={it.creator.avatar} name={it.creator.username} size={18} />
          : it.collab_slot || it.creator_need ? <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-[var(--ink)] px-1.5 py-0.5 text-[10px] font-bold"><UserPlus className="size-3" />Creator</span> : null}
      </span>
      {/* On its own line, so a narrow day column never clips it. */}
      {it.status === 'posted' && vs != null
        ? <span className={cn('text-[10px] font-bold tabular-nums', vs >= 0 ? 'text-[var(--good)]' : 'text-[#e5484d]')}>{vs >= 0 ? '+' : ''}{vs}% vs forecast</span>
        : pv ? <span className="text-[10px] font-semibold text-[var(--mute)] tabular-nums">About {fmtNum(pv.value)} {pv.metric === 'views' ? 'views' : 'engagements'}</span> : null}
    </button>
  )
}

/* ── month ─────────────────────────────────────────────────────────────── */

function MonthView({ anchor, items, onPick, onOpen }: { anchor: string; items: PlanItemV2[]; onPick: (d: string) => void; onOpen: (id: string) => void }) {
  const m0 = anchor.slice(0, 8) + '01'
  const start = weekStart(m0)
  const end = ymd(new Date(parse(m0).getFullYear(), parse(m0).getMonth() + 1, 0))
  const weeks: string[] = []
  for (let w = start; w <= end; w = addDays(w, 7)) weeks.push(w)
  const today = todayStr()
  return (
    <div className="card grid gap-1 p-2 sm:p-3">
      <div className="grid grid-cols-7 gap-1 px-1 text-[11px] font-semibold text-[var(--mute)]">{DAYS.map((d) => <span key={d}>{d}</span>)}</div>
      {weeks.map((w) => (
        <div key={w} className="grid grid-cols-7 gap-1">
          {DAYS.map((_, k) => {
            const d = addDays(w, k); const inMonth = d.slice(0, 7) === m0.slice(0, 7)
            const list = items.filter((i) => i.date === d).sort((a, b) => a.time.localeCompare(b.time))
            return (
              <div key={d} className={cn('grid min-h-[96px] content-start gap-1 rounded-[12px] p-1.5 sm:min-h-[112px]', inMonth ? 'bg-[var(--stage)]' : 'opacity-35', d === today && 'ring-2 ring-[var(--ink)]')}>
                <button type="button" onClick={() => onPick(d)} className="w-fit text-[12px] font-bold tabular-nums hover:underline">{parse(d).getDate()}</button>
                {list.slice(0, 3).map((it) => (
                  <button key={it.id} type="button" onClick={() => onOpen(it.id)} title={it.title}
                    className="flex min-w-0 items-center gap-1 rounded-[6px] bg-[var(--bg)] px-1 py-0.5 text-left text-[10.5px] font-semibold hover:ring-1 hover:ring-[var(--ink)]">
                    <FormatDot type={it.type} className="size-2" /><span className="hidden tabular-nums text-[var(--mute)] sm:inline">{it.time}</span><span className="truncate">{it.title}</span>
                  </button>
                ))}
                {list.length > 3 && <button type="button" onClick={() => onPick(d)} className="w-fit text-[10.5px] font-semibold text-[var(--mute)]">+{list.length - 3} more</button>}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

/* ── quarter and year: heatmaps of posts per day ───────────────────────── */

function Heat({ from, months, items, onPick }: { from: string; months: number; items: PlanItemV2[]; onPick: (d: string) => void }) {
  const per = new Map<string, PlanItemV2[]>()
  for (const i of items) per.set(i.date, [...(per.get(i.date) || []), i])
  const today = todayStr()
  const ms = Array.from({ length: months }, (_, k) => new Date(parse(from).getFullYear(), parse(from).getMonth() + k, 1))
  const shade = (n: number) => n === 0 ? 'bg-[var(--stage)]' : n === 1 ? 'bg-[var(--ink)]/25' : n === 2 ? 'bg-[var(--ink)]/50' : 'bg-[var(--ink)]/85'
  return (
    <div className="card grid gap-4 p-4 sm:p-5">
      <div className={cn('grid gap-5', months === 3 ? 'md:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4')}>
        {ms.map((m) => {
          const m0 = ymd(m); const s = weekStart(m0)
          const end = ymd(new Date(m.getFullYear(), m.getMonth() + 1, 0))
          const cells: string[] = []
          for (let d = s; d <= end || cells.length % 7; d = addDays(d, 1)) cells.push(d)
          const n = items.filter((i) => i.date.slice(0, 7) === m0.slice(0, 7) && i.type !== 'story').length
          return (
            <div key={m0} className="grid content-start gap-2">
              <div className="flex items-baseline justify-between"><b className="text-[14px]">{MONTHS[m.getMonth()]}</b><span className="text-[12px] text-[var(--mute)]">{n} feed posts</span></div>
              <div className="grid grid-cols-7 gap-[3px]">
                {cells.map((d) => {
                  const list = (per.get(d) || []).filter((i) => i.type !== 'story'); const inM = d.slice(0, 7) === m0.slice(0, 7)
                  const kd = (per.get(d) || []).find((i) => i.key_date)?.key_date
                  return <button key={d} type="button" disabled={!inM} onClick={() => onPick(d)} title={`${fmtShort(d)}: ${list.length} feed posts${kd ? `, ${kd}` : ''}`}
                    className={cn('aspect-square rounded-[4px] transition-transform hover:scale-110', inM ? shade(list.length) : 'opacity-0', kd && 'ring-2 ring-[var(--lime)] ring-offset-1 ring-offset-[var(--bg)]', d === today && 'outline outline-2 outline-[#e5484d]')} />
                })}
              </div>
            </div>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3 text-[12px] text-[var(--mute)]">
        <span>Fewer</span>{[0, 1, 2, 3].map((n) => <span key={n} className={cn('size-3 rounded-[3px]', shade(n))} />)}<span>More feed posts a day</span>
        <span className="ml-3 inline-flex items-center gap-1.5"><span className="size-3 rounded-[3px] ring-2 ring-[var(--lime)]" />Key date</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-[3px] outline outline-2 outline-[#e5484d]" />Today</span>
        <span className="ml-auto">Tap a day to open its week</span>
      </div>
    </div>
  )
}

/* ── preview: the week as it will look on Instagram, phone by phone ───── */

function Preview({ wk, items, onOpen, onWeek }: { wk: string; items: PlanItemV2[]; onOpen: (id: string) => void; onWeek: (n: number) => void }) {
  const acct = useQuery({ queryKey: ['ss', 'account', 'status'], queryFn: ssApi.account.status, staleTime: 300_000 })
  const handle = acct.data?.username || 'yourbrand'
  const list = items.filter((x) => x.week_start === wk || weekStart(x.date) === wk).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const [i, setI] = React.useState(0)
  const row = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => { setI(0); row.current?.scrollTo({ left: 0 }) }, [wk])
  const go = (k: number) => {
    const n = Math.max(0, Math.min(list.length - 1, k)); setI(n)
    const el = row.current?.children[n] as HTMLElement | undefined
    el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }
  const onScroll = () => {
    const r = row.current; if (!r) return
    const mid = r.scrollLeft + r.clientWidth / 2
    let best = 0, d = Infinity
    Array.from(r.children).forEach((c, k) => { const e = c as HTMLElement; const x = Math.abs(e.offsetLeft + e.offsetWidth / 2 - mid); if (x < d) { d = x; best = k } })
    setI(best)
  }
  const cur = list[Math.min(i, list.length - 1)]
  if (!list.length) return <div className="card grid place-items-center gap-3 p-10 text-center"><b className="text-[18px]">Nothing planned this week</b><p className="text-[14px] text-[var(--mute)]">Use the arrows to move to a week with posts.</p></div>
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <section className="card grid min-w-0 gap-4 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-semibold text-[var(--mute)]">{i + 1} of {list.length} this week, as your followers will see them</span>
          <span className="flex gap-1.5">
            <button type="button" aria-label="Previous post" onClick={() => (i > 0 ? go(i - 1) : onWeek(-1))} className="grid size-10 place-items-center rounded-full border border-[var(--line)] hover:border-[var(--ink)]"><ChevronLeft className="size-4" /></button>
            <button type="button" aria-label="Next post" onClick={() => (i < list.length - 1 ? go(i + 1) : onWeek(1))} className="grid size-10 place-items-center rounded-full border border-[var(--line)] hover:border-[var(--ink)]"><ChevronRight className="size-4" /></button>
          </span>
        </div>
        <div ref={row} onScroll={onScroll} className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-[calc(50%-150px)] pb-2 [scrollbar-width:none]">
          {list.map((p, k) => <Phone key={p.id} p={p} handle={handle} avatar={acct.data?.avatar ?? null} active={k === i} onClick={() => (k === i ? onOpen(p.id) : go(k))} />)}
        </div>
      </section>
      {cur && (
        <aside className="card grid content-start gap-3 p-5 xl:sticky xl:top-[84px]">
          <span className="flex flex-wrap items-center gap-2 text-[13px] font-semibold"><FormatDot type={cur.type} />{FORMAT_LABEL[cur.type]}, {parse(cur.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })} at {cur.time}
            <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-bold', STATUS_TONE[cur.status])}>{STATUS_LABEL[cur.status]}</span></span>
          <h3 className="disp text-[24px] font-extrabold leading-tight">{cur.title}</h3>
          {cur.why && <p className="flex gap-2 rounded-2xl bg-[var(--lime)] p-3 text-[13px] font-semibold text-[#111]"><Sparkles className="mt-0.5 size-4 shrink-0" />{cur.why}</p>}
          {cur.predicted && <p className="text-[13px] text-[var(--mute)]">Forecast <b className="text-[var(--ink)]">{fmtNum(cur.predicted.low)} to {fmtNum(cur.predicted.high)} {cur.predicted.metric}</b>, from {cur.predicted.basis || 'your own posts'}</p>}
          <div><ActionButton label="Edit this post" busyLabel="Opening" doneLabel="Opening" resetAfter={0.6} onAction={() => onOpen(cur.id)} /></div>
        </aside>
      )}
    </div>
  )
}

/** One planned post as an Instagram post on a phone: header, the image or a format tile, actions, caption. */
function Phone({ p, handle, avatar, active, onClick }: { p: PlanItemV2; handle: string; avatar: string | null; active: boolean; onClick: () => void }) {
  const tall = p.type === 'reel' || p.type === 'story'
  return (
    <button type="button" onClick={onClick} aria-current={active}
      className={cn('grid w-[300px] shrink-0 snap-center content-start overflow-hidden rounded-[30px] border-[6px] bg-[var(--bg)] text-left transition-all duration-300',
                    active ? 'border-[var(--ink)] shadow-xl' : 'scale-[0.94] border-[var(--line)] opacity-70')}>
      <span className="flex items-center gap-2 px-3 py-2.5">
        <Avatar src={avatar} name={handle} size={28} />
        <b className="truncate text-[13px]">{handle}</b>
        {p.creator && <span className="truncate text-[12px] text-[var(--mute)]">with @{p.creator.username}</span>}
        <span className="ml-auto text-[11px] font-semibold text-[var(--mute)]">{FORMAT_LABEL[p.type]}</span>
      </span>
      <span className={cn('relative block w-full overflow-hidden', tall ? 'aspect-[4/5]' : 'aspect-square')} style={{ background: FORMAT_INK[p.type] }}>
        {p.thumb
          ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.thumb.url} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
          : <span className="absolute inset-0 grid place-items-center gap-2 p-6 text-center" style={{ color: FORMAT_VAR[p.type] }}>
              <span className="grid justify-items-center gap-3"><FormatIcon type={p.type} className="size-9" /><b className="disp text-[20px] leading-tight text-[var(--ink)]">{p.title}</b></span>
            </span>}
        {!p.thumb?.posted && <span className="absolute left-2.5 top-2.5 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-bold text-white">{p.thumb ? 'Like this' : 'To shoot'}</span>}
      </span>
      <span className="flex items-center gap-3 px-3 pt-2.5 text-[var(--ink)]"><Heart className="size-5" /><MessageCircle className="size-5" /><Send className="size-5" /><Bookmark className="ml-auto size-5" /></span>
      <span className="line-clamp-3 px-3 pb-3 pt-1.5 text-[13px] leading-snug"><b>{handle}</b> {p.caption || p.title}</span>
    </button>
  )
}

/* ── plan health as a slim bar, when the side panel is closed ──────────── */

function HealthBar({ planId, onOpen }: { planId?: string; onOpen: () => void }) {
  const h = useQuery({ queryKey: ['ss', 'planner', 'v2', 'health', planId], queryFn: () => plannerApi.health(planId), enabled: !!planId, staleTime: 60_000 })
  const hd = h.data
  if (!hd) return null
  return (
    <button type="button" onClick={onOpen} className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-[18px] bg-[var(--stage)] px-4 py-2.5 text-left text-[12px] hover:ring-1 hover:ring-[var(--ink)]">
      <span className="flex items-center gap-2"><b className="text-[13px]">Plan health</b><b className="disp text-[18px] tabular-nums">{hd.score}</b><span className="text-[var(--mute)]">/100</span></span>
      <span className="hidden h-1.5 w-28 overflow-hidden rounded-full bg-[var(--bg)] sm:block"><span className="block h-full rounded-full bg-[var(--lime)]" style={{ width: `${hd.score}%` }} /></span>
      {(['reel', 'carousel', 'post'] as Format[]).map((t) => <span key={t} className="flex items-center gap-1.5 font-semibold"><FormatDot type={t} />{FORMAT_PLURAL[t]} {Math.round((hd.format_mix.plan[t] || 0) * 100)}%</span>)}
      <span className="text-[var(--mute)]"><b className="text-[var(--ink)]">{hd.cadence.plan_per_week}</b> feed posts a week</span>
      <span className="ml-auto inline-flex items-center gap-1 font-semibold text-[var(--mute)]"><PanelRightOpen className="size-4" />Filters and key dates</span>
    </button>
  )
}

/* ── the rail: plan health, filters, key dates ─────────────────────────── */

function Rail({ planId, range, all, fmt, setFmt, st, setSt, onPickDate }: {
  planId?: string; range: string[]; all: ItemsResponse
  fmt: Record<Format, boolean>; setFmt: React.Dispatch<React.SetStateAction<Record<Format, boolean>>>
  st: Record<ItemStatus, boolean>; setSt: React.Dispatch<React.SetStateAction<Record<ItemStatus, boolean>>>
  onPickDate: (d: string) => void
}) {
  const h = useQuery({ queryKey: ['ss', 'planner', 'v2', 'health', planId], queryFn: () => plannerApi.health(planId), enabled: !!planId, staleTime: 60_000 })
  const kd = useQuery({ queryKey: ['ss', 'planner', 'v2', 'kd', range[0]], queryFn: () => plannerApi.keyDates(range[0], addDays(range[1], 60)), staleTime: 300_000 })
  const hd = h.data
  return (
    <aside className="grid content-start gap-4 lg:sticky lg:top-[84px]">
      <section className="card grid gap-3 p-4">
        <div className="flex items-baseline justify-between"><b className="text-[15px]">Plan health</b>
          {hd && <span className="disp text-[28px] font-extrabold tabular-nums">{hd.score}<span className="text-[13px] font-semibold text-[var(--mute)]"> /100</span></span>}</div>
        {hd ? (
          <>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--stage)]"><div className="h-full rounded-full bg-[var(--lime)]" style={{ width: `${hd.score}%` }} /></div>
            <div className="grid gap-2 pt-1">
              <span className="text-[12px] font-semibold text-[var(--mute)]">Format mix, plan vs what works</span>
              {(['reel', 'carousel', 'post'] as Format[]).map((t) => {
                const p = Math.round((hd.format_mix.plan[t] || 0) * 100), w = hd.format_mix.works ? Math.round((hd.format_mix.works[t] || 0) * 100) : null
                return (
                  <div key={t} className="grid grid-cols-[78px_1fr_74px] items-center gap-2 text-[12px]">
                    <span className="flex items-center gap-1.5 font-semibold"><FormatDot type={t} />{FORMAT_PLURAL[t]}</span>
                    <span className="relative h-2 rounded-full bg-[var(--stage)]">
                      <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${p}%`, background: FORMAT_VAR[t] }} />
                      {w != null && <span className="absolute -inset-y-1 w-0.5 rounded bg-[var(--ink)]" style={{ left: `${w}%` }} title={`What works: ${w}%`} />}
                    </span>
                    <span className="whitespace-nowrap text-right tabular-nums text-[var(--mute)]">{p}%{w != null ? ` / ${w}%` : ''}</span>
                  </div>
                )
              })}
            </div>
            <p className="text-[12px] text-[var(--mute)]"><b className="text-[var(--ink)]">{hd.cadence.plan_per_week} feed posts a week</b>{hd.cadence.target ? `, you aim for ${hd.cadence.target}` : ''}</p>
            {hd.gaps.length > 0 && <p className="text-[12px] text-[var(--mute)]">{hd.gaps.length} gap{hd.gaps.length > 1 ? 's' : ''} of 4 days or more: {hd.gaps.slice(0, 2).map((g) => <button key={g.from} type="button" onClick={() => onPickDate(g.from)} className="font-semibold text-[var(--ink)] underline-offset-2 hover:underline">{fmtShort(g.from)}</button>).reduce<React.ReactNode[]>((a, b, k) => (k ? [...a, ', ', b] : [b]), [])}</p>}
          </>
        ) : <div className="h-28 animate-pulse rounded-xl bg-[var(--stage)]" />}
      </section>

      <section className="card grid gap-3 p-4">
        <b className="text-[15px]">Show</b>
        <div className="flex flex-wrap gap-1.5">
          {FORMATS.map((f) => (
            <button key={f} type="button" aria-pressed={fmt[f]} onClick={() => setFmt((x) => ({ ...x, [f]: !x[f] }))}
              className={cn('inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-semibold', fmt[f] ? 'border-[var(--ink)]' : 'border-[var(--line)] text-[var(--mute)] opacity-60')}>
              <FormatDot type={f} />{FORMAT_PLURAL[f]}<span className="tabular-nums text-[var(--mute)]">{all.counts[f]}</span></button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((s) => (
            <button key={s} type="button" aria-pressed={st[s]} onClick={() => setSt((x) => ({ ...x, [s]: !x[s] }))}
              className={cn('inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-semibold', st[s] ? 'border-[var(--ink)]' : 'border-[var(--line)] text-[var(--mute)] opacity-60')}>
              {STATUS_LABEL[s]}<span className="tabular-nums text-[var(--mute)]">{all.by_status[s]}</span></button>
          ))}
        </div>
      </section>

      <section className="card grid gap-2 p-4">
        <b className="text-[15px]">Key dates ahead</b>
        {(kd.data?.items || []).slice(0, 5).map((k) => (
          <button key={k.date} type="button" onClick={() => onPickDate(k.date)} className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-left text-[13px] hover:bg-[var(--stage)]">
            <span className="font-semibold">{k.name}</span><span className="shrink-0 tabular-nums text-[var(--mute)]">{fmtShort(k.date)}{k.approx ? '*' : ''}</span>
          </button>
        ))}
        {kd.data?.items.some((k) => k.approx) && <span className="text-[11px] text-[var(--mute)]">* follows the moon, can move a day or two</span>}
      </section>
    </aside>
  )
}
