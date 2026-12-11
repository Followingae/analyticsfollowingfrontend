'use client'

/** /planner: the approved calendar. Month, quarter, year; type filters; drag to move; detail panel. */
import * as React from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ssApi, SsCreditsError, type ContentType, type PlanItem, type PlanPeriod, type PlannerResponse } from '@/services/ssApi'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { ActionButton, CardCarousel, CopyButton, ProgressButton, Segmented, ssToast } from '../mf'
import { CONTENT_TYPES, TONE } from '../catalogue'
import { planCardImage } from '../canvasCards'
import { useIsDark } from '../mf/theme'
import { CreditsShort, EmptyState, ErrorState, Icon, ModuleGate, UpsellCard, handleSsError, useSsInvalidate, Write, useReadOnly } from '../ui'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const VIEWS = ['Month', 'Quarter', 'Year'] as const
type View = typeof VIEWS[number]
const COST: Record<PlanPeriod, number> = { month: 40, quarter: 100, year: 300 }
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const KEY = ['ss', 'planner', 'items']

export function PlannerModule() {
  return <ModuleGate moduleKey="planner">{() => <PlannerBody />}</ModuleGate>
}

function PlannerBody() {
  const q = useQuery({ queryKey: KEY, queryFn: () => ssApi.planner.items() })
  if (q.isLoading) return <Skeleton className="h-[640px] rounded-[32px]" />
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  if (!q.data!.items.length) return <Generate first />
  return <Calendar data={q.data!} />
}

/* ── generate ──────────────────────────────────────────────────────────── */

function Generate({ first }: { first?: boolean }) {
  const [period, setPeriod] = React.useState<PlanPeriod>('quarter')
  const [short, setShort] = React.useState<SsCreditsError | null>(null)
  const qc = useQueryClient()
  const invalidate = useSsInvalidate()
  const body = (
    <div className="grid justify-items-center gap-4">
      <Segmented options={['Month', 'Quarter', 'Year']} value={period[0].toUpperCase() + period.slice(1)} onChange={(v: string) => setPeriod(v.toLowerCase() as PlanPeriod)} />
      <Write><ActionButton label={`Draft a ${period}, ${COST[period]} credits`} busyLabel="Drafting your posts" doneLabel="Plan ready" icon="check" resetAfter={0}
        onAction={async () => {
          try { const r = await ssApi.planner.generate(period); qc.setQueryData(KEY, r) } catch (e) { handleSsError(e, setShort) }
          invalidate()
        }} /></Write>
      {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
    </div>
  )
  if (!first) return body
  return (
    <EmptyState icon="cal" title="Plan your posts" line="We draft each post from what works on your account: the format, the day, the hour, and why. Drafts only; nothing is posted.">
      {body}
    </EmptyState>
  )
}

/* ── calendar ──────────────────────────────────────────────────────────── */

function Calendar({ data }: { data: PlannerResponse }) {
  const qc = useQueryClient()
  const items = data.items
  const first = React.useMemo(() => new Date(`${[...items].sort((a, b) => a.date.localeCompare(b.date))[0].date}T12:00:00`), [items])
  const last = React.useMemo(() => new Date(`${[...items].sort((a, b) => b.date.localeCompare(a.date))[0].date}T12:00:00`), [items])
  const [anchor, setAnchor] = React.useState(() => new Date(first.getFullYear(), first.getMonth(), 1))
  const [view, setView] = React.useState<View>('Month')
  const [on, setOn] = React.useState<Record<ContentType, boolean>>({ Reel: true, Carousel: true, Story: true, Post: true })
  const [sel, setSel] = React.useState<string | null>(items[0]?.id ?? null)
  const [over, setOver] = React.useState<string | null>(null)

  const vis = items.filter((p) => on[p.type])
  const minM = new Date(first.getFullYear(), first.getMonth(), 1)
  const maxM = new Date(last.getFullYear(), last.getMonth(), 1)
  const selected = items.find((p) => p.id === sel) || null

  const move = async (id: string, date: string) => {
    const prev = qc.getQueryData<PlannerResponse>(KEY)
    qc.setQueryData<PlannerResponse>(KEY, (d) => d && { ...d, items: d.items.map((p) => (p.id === id ? { ...p, date } : p)) })
    setSel(id)
    try { await ssApi.planner.update(id, { date }) } catch { qc.setQueryData(KEY, prev); ssToast('Could not move that post') }
  }

  const title = view === 'Month' ? `${MONTHS[anchor.getMonth()]} ${anchor.getFullYear()}`
    : view === 'Quarter' ? `${MONTHS[minM.getMonth()].slice(0, 3)} to ${MONTHS[new Date(minM.getFullYear(), minM.getMonth() + 2, 1).getMonth()].slice(0, 3)} ${minM.getFullYear()}`
      : String(minM.getFullYear())

  const monthItems = vis.filter((p) => p.date.startsWith(ymd(anchor).slice(0, 7)))
  const dark = useIsDark()
  const images = React.useMemo(() => (typeof document === 'undefined' ? [] : monthItems.slice(0, 12).map((p) => planCardImage(p, dark))),
    [monthItems.map((m) => `${m.id}${m.date}${m.title}`).join('|'), dark]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="grid gap-8">
      <section className="stage grid gap-6 p-3 sm:p-6">
        <div className="card grid gap-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Previous month" className="grid size-10 place-items-center rounded-full border border-[var(--line)] bg-[var(--bg)] disabled:opacity-35"
                disabled={view !== 'Month' || anchor <= minM} onClick={() => setAnchor((a) => new Date(a.getFullYear(), a.getMonth() - 1, 1))}><Icon name="left" /></button>
              <h2 className="min-w-[8.5ch] text-[22px] font-bold sm:text-[26px]">{title}</h2>
              <button type="button" aria-label="Next month" className="grid size-10 place-items-center rounded-full border border-[var(--line)] bg-[var(--bg)] disabled:opacity-35"
                disabled={view !== 'Month' || anchor >= maxM} onClick={() => setAnchor((a) => new Date(a.getFullYear(), a.getMonth() + 1, 1))}><Icon name="right" /></button>
            </div>
            <Segmented options={[...VIEWS]} value={view} onChange={(v: string) => setView(v as View)} />
          </div>

          <div className="flex flex-wrap gap-2">
            {CONTENT_TYPES.map((t) => (
              <button key={t} type="button" className="tf" aria-pressed={on[t]} onClick={() => setOn((o) => ({ ...o, [t]: !o[t] }))}>
                <span className="ti" style={{ background: TONE[t][1], color: TONE[t][0] }}><Icon name={t} /></span>{t}<small>{items.filter((p) => p.type === t).length}</small>
              </button>
            ))}
          </div>

          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_290px]">
            <div>
              {view === 'Month' && <MonthGrid anchor={anchor} items={vis} sel={sel} over={over} setOver={setOver} onSelect={setSel} onMove={move} />}
              {view === 'Quarter' && (
                <div className="grid gap-3 md:grid-cols-3">
                  {[0, 1, 2].map((k) => {
                    const m = new Date(minM.getFullYear(), minM.getMonth() + k, 1)
                    return <MiniMonth key={k} month={m} items={vis} onPick={(p) => { setSel(p.id); setAnchor(m); setView('Month') }} />
                  })}
                </div>
              )}
              {view === 'Year' && (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                  {Array.from({ length: 12 }, (_, k) => {
                    const m = new Date(minM.getFullYear(), k, 1)
                    const ps = vis.filter((p) => p.date.startsWith(ymd(m).slice(0, 7)))
                    return (
                      <button key={k} type="button" disabled={!ps.length} onClick={() => { setAnchor(m); setView('Month') }}
                        className={cn('grid gap-2 rounded-2xl border border-[var(--line)] p-3 text-left', !ps.length && 'opacity-55')}>
                        <b className="disp text-[14px] font-bold">{MONTHS[k]}</b>
                        <span className="flex flex-wrap gap-1">{ps.map((p) => <i key={p.id} className="size-2.5 rounded-[3px]" style={{ background: TONE[p.type][0] }} title={p.title} />)}</span>
                        <small className="text-[12px] text-[var(--mute)]">{ps.length ? `${ps.length} posts` : 'Plan a year: 300 credits'}</small>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
            <Detail item={selected} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
            <div className="flex flex-wrap items-center gap-3">
              <ProgressButton label="Download calendar" detail=".ics file" openLabel="Saved"
                task={async (progress: (p: number) => void) => {
                  progress(0.3)
                  const blob = await ssApi.planner.exportIcs()
                  progress(0.9)
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a'); a.href = url; a.download = 'following-plan.ics'; a.click()
                  setTimeout(() => URL.revokeObjectURL(url), 2000)
                }} />
              <CopyButton value={typeof window !== 'undefined' ? `${window.location.origin}/planner` : '/planner'} label="Copy plan link" doneLabel="Copied" />
            </div>
            <Write><ActionButton label="Have Following produce these" busyLabel="Sending" doneLabel="Plan sent to our team" icon="send" resetAfter={0}
              onAction={async () => { try { await ssApi.upsell('planner', { item_ids: vis.map((p) => p.id) }) } catch (e) { handleSsError(e) } }} /></Write>
          </div>
        </div>

        {images.length > 0 && (
          <>
            <div className="flex items-center justify-between gap-3 px-1">
              <h3 className="text-[20px] font-bold">{MONTHS[anchor.getMonth()]} drafts</h3>
              <small className="text-[14px] text-[var(--mute)]">Swipe or drag</small>
            </div>
            <div className="h-[460px] w-full sm:h-[540px]"><CardCarousel images={images} /></div>
          </>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <UpsellCard moment="planner" eyebrow="Planner" icon="cal" title={`Have Following produce these ${items.length} posts`}
          line="Creators, shoots and posting, from the plan." cta="Send us the plan" doneLabel="Plan sent" payload={{ item_ids: items.map((p) => p.id) }} />
        <div className="card grid content-start gap-4 p-6">
          <span className="flex items-center gap-2.5 text-[13px] font-semibold text-[var(--mute)]"><Icon name="plus" className="!size-[18px]" />Plan another period</span>
          <p className="text-[14px] text-[var(--mute)]">A new plan starts after your last planned post. Month 40, quarter 100, year 300 credits.</p>
          <Generate />
        </div>
      </section>
    </div>
  )
}

function MonthGrid({ anchor, items, sel, over, setOver, onSelect, onMove }: {
  anchor: Date; items: PlanItem[]; sel: string | null; over: string | null
  setOver: (d: string | null) => void; onSelect: (id: string) => void; onMove: (id: string, date: string) => void
}) {
  const ro = useReadOnly()
  const offset = (anchor.getDay() + 6) % 7
  const days = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0).getDate()
  const cells = Math.ceil((offset + days) / 7) * 7
  const today = ymd(new Date())
  return (
    <div className="cal" onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null) }}>
      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d} className="dow">{d}</div>)}
      {Array.from({ length: cells }, (_, c) => {
        const dt = new Date(anchor.getFullYear(), anchor.getMonth(), c - offset + 1)
        const key = ymd(dt)
        const inMonth = dt.getMonth() === anchor.getMonth()
        const ps = items.filter((p) => p.date === key)
        return (
          <div key={key} className={cn('day', !inMonth && 'out', key === today && 'today', over === key && 'over')}
            onDragOver={(e) => { e.preventDefault(); if (over !== key) setOver(key) }}
            onDrop={(e) => { e.preventDefault(); setOver(null); if (ro) return; const id = e.dataTransfer.getData('text/plain'); if (id) onMove(id, key) }}>
            <span className="dn">{dt.getDate()}</span>
            {ps.map((p) => (
              <button key={p.id} type="button" draggable={!ro} className={cn('pc', p.id === sel && 'sel')} style={{ background: TONE[p.type][1] }}
                aria-label={`${p.type}: ${p.title}`} onClick={() => onSelect(p.id)}
                onDragStart={(e) => { e.dataTransfer.setData('text/plain', p.id); e.dataTransfer.effectAllowed = 'move' }}>
                <span className="flex flex-none" style={{ color: TONE[p.type][0] }}><Icon name={p.type} /></span>
                <span className="tx">{p.title}</span>
              </button>
            ))}
          </div>
        )
      })}
    </div>
  )
}

function MiniMonth({ month, items, onPick }: { month: Date; items: PlanItem[]; onPick: (p: PlanItem) => void }) {
  const off = (month.getDay() + 6) % 7
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  return (
    <div className="rounded-[18px] border border-[var(--line)] p-3.5">
      <h4 className="disp mb-2.5 text-[16px] font-bold">{MONTHS[month.getMonth()]}</h4>
      <div className="mini">
        {Array.from({ length: off }, (_, i) => <div key={`o${i}`} className="o">.</div>)}
        {Array.from({ length: days }, (_, i) => {
          const key = ymd(new Date(month.getFullYear(), month.getMonth(), i + 1))
          const p = items.find((x) => x.date === key)
          return p
            ? <button key={key} type="button" className="h" style={{ background: TONE[p.type][0] }} title={p.title} onClick={() => onPick(p)}>{i + 1}</button>
            : <div key={key}>{i + 1}</div>
        })}
      </div>
    </div>
  )
}

function Detail({ item }: { item: PlanItem | null }) {
  const qc = useQueryClient()
  if (!item) return <aside className="rounded-[20px] border border-[var(--line)] p-5 text-[14px] text-[var(--mute)]">Tap a post to open it.</aside>
  const [c, t] = TONE[item.type]
  const dt = new Date(`${item.date}T12:00:00`)
  return (
    <aside className="sticky top-20 grid gap-3.5 rounded-[20px] border border-[var(--line)] bg-[var(--bg)] p-[18px]" aria-live="polite">
      <span className="inline-flex items-center gap-2 justify-self-start rounded-full py-1.5 pl-2 pr-3 text-[13px] font-semibold" style={{ background: t, color: c }}><Icon name={item.type} />{item.type}</span>
      <div className="grid aspect-[4/3] place-items-center rounded-2xl" style={{ background: t, color: c }}><Icon name={item.type} className="!size-16 [stroke-width:1.2]" /></div>
      <div>
        <div className="text-[14px] font-semibold text-[var(--mute)]">{dt.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}{item.time ? `, ${item.time}` : ''}</div>
        <h3 className="mt-1.5 text-[22px] font-bold leading-[1.1]">{item.title}</h3>
      </div>
      {item.why && <div className="rounded-xl bg-[var(--stage)] px-3 py-2.5 text-[14px] text-[var(--ink2)]"><b className="text-[var(--ink)]">Why this post</b><br />{item.why}</div>}
      {item.caption && <p className="text-[14px] text-[var(--ink2)]">{item.caption}</p>}
      <div className="flex flex-wrap items-center gap-2">
        {item.status === 'in_brief' ? <span className="chip l">In the brief</span> : (
          <Write><ActionButton key={item.id} label="Add to brief" busyLabel="Adding" doneLabel="In the brief" icon="check" resetAfter={0} size={40}
            onAction={async () => {
              try { await ssApi.planner.toBrief(item.id) } catch (e) { handleSsError(e) }
              qc.setQueryData<PlannerResponse>(KEY, (d) => d && { ...d, items: d.items.map((p) => (p.id === item.id ? { ...p, status: 'in_brief' } : p)) })
            }} /></Write>
        )}
        <CopyButton key={`c${item.id}`} value={item.caption || item.title} label="Copy caption" doneLabel="Copied" size={40} />
      </div>
<Write><button type="button" className="justify-self-start text-[13px] font-semibold underline underline-offset-[3px]"
        onClick={async () => { try { await ssApi.upsell('planner', { item_ids: [item.id] }); ssToast('Sent to our team. We reply within a day.') } catch { ssToast('Could not send') } }}>
        Have Following produce this post
      </button></Write>
    </aside>
  )
}
