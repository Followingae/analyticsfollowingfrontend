'use client'

/**
 * The creator content calendar, ready: a slim totals row, the month as the hero with a moments
 * timeline, and a side sheet for one shoot (hook, script, shots, cuts, creators, tweaks).
 */
import * as React from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlarmClock, CalendarDays, Camera, ChevronLeft, ChevronRight, Info, Megaphone, RefreshCw,
  SlidersHorizontal, Sparkles, Target, Users, Wallet, X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { calendarApi, TIER_LABEL, TIER_RANGE, type Calendar, type Moment, type Shoot } from '@/services/ssCalendar'
import { compactNum, dirhams, SsCreditsError } from '@/services/ssApi'
import { followJob } from '@/services/ssDepth'
import { ActionButton, AuroraBorder, RidgeCard, Segmented, ssToast } from '../../../mf'
import { Avatar, CreditsShort, Write } from '../../../ui'
import { useNarrow } from '../../../depth/charts'

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const parse = (s: string) => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d) }
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const short = (s: string) => { const d = parse(s); return `${d.getDate()} ${MON[d.getMonth()]}` }
const range = (lo: number, hi: number) => lo === hi ? dirhams(hi, { compact: true }) : `${dirhams(lo, { compact: true })} to ${dirhams(hi, { compact: true })}`
const W_TONE: Record<Moment['weight'], string> = { ramadan: '#8b7cf6', major: '#d7f25c', standard: '#7cc4f6', light: '#d9dcd2' }

const Money = ({ v }: { v: string }) => <>{v.split('⃃').map((part, i) => i === 0 ? part : <React.Fragment key={i}><span className="mr-px text-[.7em] font-semibold">⃃</span>{part}</React.Fragment>)}</>

export function CalendarBoard({ data, initialOpen }: { data: Calendar; initialOpen?: string }) {
  const narrow = useNarrow()
  const items = data.items || []
  const moms = data.moments || []
  const [open, setOpen] = React.useState<string | null>(initialOpen ?? null)
  const months = React.useMemo(() => {
    const out: string[] = []; const s = parse(data.start!); const e = parse(data.end!)
    for (let d = new Date(s.getFullYear(), s.getMonth(), 1); d <= e; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) out.push(ymd(d).slice(0, 7))
    return out
  }, [data.start, data.end])
  const [mi, setMi] = React.useState(0)
  const month = months[Math.min(mi, months.length - 1)]
  const shoot = items.find((s) => s.id === open) || null
  const momById = Object.fromEntries(moms.map((m) => [m.id, m]))
  const monthItems = items.filter((s) => s.date.startsWith(month))
  const slots = React.useMemo(() => planSlots(month, items, data.mix?.brand || 0), [month, items, data.mix?.brand])
  const toggle = (id: string) => setOpen((o) => o === id ? null : id)
  const detail = (id: string) => {
    const x = items.find((s) => s.id === id)
    return x ? <ShootPanel key={x.id} data={data} s={x} moment={x.moment_id ? momById[x.moment_id] : undefined} onClose={() => setOpen(null)} /> : null
  }
  React.useEffect(() => {
    if (!shoot) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [shoot])

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6 overflow-x-clip py-1">
      <Overview data={data} />
      <AuroraBorder radius={28} className="min-w-0">
        <section className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 rounded-[28px] bg-[var(--bg)] p-4 sm:p-7" aria-label="Month">
          <div className="flex items-center justify-between gap-2">
            <h3 className="disp text-[26px] font-extrabold sm:text-[32px]">{MON[Number(month.slice(5)) - 1]} <span className="text-[var(--mute)]">{month.slice(0, 4)}</span></h3>
            <span className="flex gap-1.5">
              <button type="button" className="btn !p-2" aria-label="Previous month" disabled={mi === 0} onClick={() => setMi(mi - 1)}><ChevronLeft className="size-4" /></button>
              <button type="button" className="btn !p-2" aria-label="Next month" disabled={mi >= months.length - 1} onClick={() => setMi(mi + 1)}><ChevronRight className="size-4" /></button>
            </span>
          </div>
          <Timeline key={month} month={month} moms={moms} />
          {monthItems.length === 0 ? <EmptyMonth /> : (
            <>
              <Legend />
              {narrow
                ? <MonthList month={month} items={items} slots={slots} open={open} onOpen={toggle} detail={detail} />
                : <MonthGrid month={month} items={items} moms={moms} slots={slots} open={open} onOpen={toggle} detail={detail} />}
              <MonthSummary shoots={monthItems} />
            </>
          )}
          {!data.signals?.has_report && <span className="flex items-center gap-1.5 text-[12px] text-[var(--mute)]"><Info className="size-3.5 shrink-0" aria-hidden="true" />Posting hours use regional defaults until Account Intelligence runs.</span>}
        </section>
      </AuroraBorder>
    </div>
  )
}

/* ── all planned content: brand posts (suggested slots) and boosts ──── */
type Slots = Record<string, { brand?: boolean; boost?: Shoot[] }>
const addDays = (iso: string, n: number) => { const d = parse(iso); d.setDate(d.getDate() + n); return ymd(d) }
function planSlots(month: string, items: Shoot[], brand: number): Slots {
  const out: Slots = {}
  const days = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate()
  const shootDays = new Set(items.map((s) => s.date))
  for (const s of items) {
    if (!s.boost) continue
    let d = addDays(s.date, 2); if (!d.startsWith(month)) d = s.date
    if (!s.date.startsWith(month)) continue
    ;(out[d] ||= {}).boost = [...(out[d]?.boost || []), s]
  }
  const free = Array.from({ length: days }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`).filter((d) => !shootDays.has(d) && !out[d])
  const n = Math.min(brand, free.length)
  for (let i = 0; i < n; i++) (out[free[Math.floor(((i + 0.5) * free.length) / n)]] ||= {}).brand = true
  return out
}
const shortTitle = (t: string) => t.split(/\s+/).slice(0, 3).join(' ').replace(/[,.:;]$/, '')
const BOOST = '#8b7cf6'

function Legend() {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[var(--ink2)]">
      <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-[var(--ink)]" aria-hidden="true" />Creator shoot</span>
      <span className="flex items-center gap-1.5"><span className="size-2 rounded-full border border-[var(--ink2)]" aria-hidden="true" />Brand post, suggested</span>
      <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: BOOST }} aria-hidden="true" />Paid boost</span>
    </div>
  )
}

function Faces({ s, size = 16 }: { s: Shoot; size?: number }) {
  const cs = s.creators.slice(0, Math.min(3, Math.max(s.count, 1)))
  return (
    <span className="flex shrink-0">
      {cs.map((c, i) => <span key={c.username} className="rounded-full ring-2 ring-[var(--ink)]" style={{ marginLeft: i ? -size / 3 : 0 }}><Avatar src={c.avatar} name={c.username} size={size} /></span>)}
    </span>
  )
}

function MonthSummary({ shoots }: { shoots: Shoot[] }) {
  const picks = shoots.flatMap((s) => s.creators.slice(0, s.count))
  const uniq = [...new Map(picks.map((c) => [c.username, c])).values()]
  const deliv = shoots.reduce((a, s) => a + s.count * (Object.values(s.deliverables.main).reduce((x, y) => x + y, 0) + s.deliverables.stories), 0)
  const lo = shoots.reduce((a, s) => a + (s.budget?.low_cents || 0), 0); const hi = shoots.reduce((a, s) => a + (s.budget?.high_cents || 0), 0)
  return (
    <div className="grid items-center gap-4 rounded-[22px] bg-[var(--stage)] p-4 sm:grid-cols-[1fr_auto] sm:p-5">
      <div className="flex min-w-0 flex-wrap items-center gap-x-8 gap-y-3">
        <span className="flex items-center gap-3">
          <span className="flex">{uniq.slice(0, 5).map((c, i) => <span key={c.username} className="rounded-full ring-2 ring-[var(--stage)]" style={{ marginLeft: i ? -8 : 0 }}><Avatar src={c.avatar} name={c.username} size={28} /></span>)}</span>
          <Mini n={String(uniq.length)} l="creators" />
        </span>
        <Mini n={String(deliv)} l="deliverables" />
        <Mini n={hi ? range(lo, hi) : 'On request'} l="budget" money />
      </div>
      <Write>
        <ActionButton label="Get pricing for the month" busyLabel="Sending" doneLabel="Sent" tone="lime"
          onAction={async () => { await calendarApi.pricingMonth(shoots, shoots[0].date.slice(0, 7)); ssToast('Pricing request sent') }} />
      </Write>
    </div>
  )
}

function Mini({ n, l, money }: { n: string; l: string; money?: boolean }) {
  return <span className="grid leading-tight"><span className="disp text-[20px] font-extrabold tabular-nums">{money ? <Money v={n} /> : n}</span><span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--mute)]">{l}</span></span>
}

function EmptyMonth() {
  const router = useRouter()
  return (
    <div className="grid place-items-center gap-4 rounded-[22px] bg-[var(--stage)] px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-[var(--lime)]"><Sparkles className="size-5 text-[#0d0f12]" aria-hidden="true" /></span>
      <span className="text-[15px] font-semibold">Nothing planned this month</span>
      <Write><ActionButton label="New idea" busyLabel="Opening" doneLabel="Opening" resetAfter={1} onAction={() => router.push('/planner/new')} /></Write>
    </div>
  )
}

function Expand({ show, children }: { show: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ── overview: one slim row, the mix behind Adjust ───────────────────── */
function Overview({ data }: { data: Calendar }) {
  const qc = useQueryClient()
  const [mix, setMix] = React.useState(data.mix!)
  const [adj, setAdj] = React.useState(false)
  const save = async (k: 'brand' | 'ugc' | 'boost', v: number) => {
    const next = { ...mix, [k]: v }; setMix(next)
    try { await calendarApi.mix(data.plan_id!, { [k]: v }); qc.invalidateQueries({ queryKey: ['ss', 'calendar'] }) } catch { ssToast('The mix did not save. Try again.') }
  }
  const lanes = [
    { k: 'brand' as const, label: 'Brand posts', icon: Megaphone, n: mix.brand },
    { k: 'ugc' as const, label: 'Creator shoots', icon: Camera, n: mix.ugc },
    { k: 'boost' as const, label: 'Paid boosts', icon: Target, n: mix.boost },
  ]
  const budget = data.budget_total ? range(data.budget_total.low_cents, data.budget_total.high_cents) : 'On request'
  return (
    <div className="relative min-w-0">
      <RidgeCard className="h-[112px] sm:h-[124px]">
        <div className="flex h-full items-center gap-5 px-5 sm:gap-12 sm:px-8">
          <Num n={String(data.items?.length || 0)} label="shoots in plan" />
          <span className="hidden sm:contents"><Num n={String(data.moments?.length || 0)} label="moments in plan" /></span>
          <Num n={budget} label="creator budget" money />
          <button type="button" className="btn ml-auto shrink-0 !px-3" aria-expanded={adj} aria-label="Adjust the monthly mix" onClick={() => setAdj(!adj)}>
            <SlidersHorizontal className="size-4" aria-hidden="true" /><span className="hidden sm:inline">Adjust</span>
          </button>
        </div>
      </RidgeCard>
      <Expand show={adj}>
        <div className="grid gap-3 pt-3 sm:grid-cols-3">
          {lanes.map((l) => (
            <div key={l.k} className="flex items-center justify-between gap-3 rounded-[20px] bg-[var(--stage)] px-4 py-3">
              <span className="flex items-center gap-2 text-[13px] font-semibold"><l.icon className="size-4 text-[var(--mute)]" aria-hidden="true" />{l.label}</span>
              <Write><Stepper value={l.n} max={l.k === 'boost' ? mix.ugc : 30} onChange={(v) => save(l.k, v)} label={l.label} /></Write>
            </div>
          ))}
        </div>
      </Expand>
    </div>
  )
}

export function Stepper({ value, max, onChange, label }: { value: number; max: number; onChange: (v: number) => void; label: string }) {
  return (
    <span className="flex items-center justify-between gap-2">
      <button type="button" className="btn !px-3 !py-1.5" aria-label={`Fewer ${label}`} disabled={value <= 0} onClick={() => onChange(value - 1)}>-</button>
      <span className="disp text-[26px] font-extrabold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className="btn !px-3 !py-1.5" aria-label={`More ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </span>
  )
}

function Num({ n, label, money }: { n: string; label: string; money?: boolean }) {
  return (
    <div className="grid min-w-0 gap-1">
      <span className={cn('disp truncate font-extrabold leading-none tabular-nums', money && n.length > 8 ? 'text-[15px] sm:text-[30px]' : 'text-[28px] sm:text-[40px]')}>{money ? <Money v={n} /> : n}</span>
      <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-[var(--mute)]">{label}</span>
    </div>
  )
}

/* ── moments: one slim timeline for the month ────────────────────────── */
function Timeline({ month, moms }: { month: string; moms: Moment[] }) {
  const [sel, setSel] = React.useState<string | null>(null)
  const days = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate()
  const here = moms.filter((m) => m.date.startsWith(month) || (m.end && m.date.slice(0, 7) <= month && month <= m.end.slice(0, 7)))
  if (!here.length) return null
  const pos = (s: string) => s.slice(0, 7) < month ? 0 : s.slice(0, 7) > month ? 100 : ((parse(s).getDate() - 1) / (days - 1)) * 100
  const m = here.find((x) => x.id === sel)
  return (
    <div className="grid gap-2">
      <div className={cn('relative mx-1.5', here.length > 1 ? 'h-14' : 'h-10')}>
        <span className="absolute inset-x-0 top-1/2 h-px bg-[var(--line)]" aria-hidden="true" />
        {here.map((x, i) => {
          const a = pos(x.date); const b = x.end ? pos(x.end) : a
          return (
            <button key={x.id} type="button" onClick={() => setSel(sel === x.id ? null : x.id)} aria-pressed={sel === x.id}
              title={`${x.name}, book by ${short(x.book_by)}`} aria-label={`${x.name}, ${short(x.date)}`}
              className="group absolute top-[7px] h-3"
              style={x.end ? { left: `${a}%`, width: `max(12px, ${b - a}%)` } : { left: `calc(${a}% - 6px)`, width: 12 }}>
              <span className={cn('block h-3 w-full rounded-full ring-2 ring-[var(--bg)] transition group-hover:scale-110', sel === x.id && 'scale-110 ring-[var(--ink)]')} style={{ background: W_TONE[x.weight] }} />
              <span className={cn('absolute max-w-[160px] truncate whitespace-nowrap text-[11px] font-semibold text-[var(--ink2)]', i % 2 ? 'top-[34px]' : 'top-[17px]', a > 70 ? 'right-0' : a < 30 ? 'left-0' : 'left-1/2 -translate-x-1/2')}>{x.name}</span>
            </button>
          )
        })}
      </div>
      <Expand show={!!m}>
      <div className="flex flex-wrap gap-x-4 gap-y-1 rounded-[14px] bg-[var(--stage)] px-3 py-2 text-[12px]">
        {m ? (
          <>
            <span className="font-semibold">{m.name}</span>
            <span className="text-[var(--mute)]">{short(m.date)}{m.end ? ` to ${short(m.end)}` : ''}</span>
            <span className={cn('flex items-center gap-1', m.late ? 'text-[#c0392b]' : 'text-[var(--ink2)]')}><AlarmClock className="size-3.5" aria-hidden="true" />Book by {short(m.book_by)}</span>
          </>
        ) : null}
      </div>
      </Expand>
    </div>
  )
}

/* ── month grid (desktop) and list (phone) ───────────────────────────── */
function MonthGrid({ month, items, moms, slots, open, onOpen, detail }: { month: string; items: Shoot[]; moms: Moment[]; slots: Slots; open: string | null; onOpen: (id: string) => void; detail: (id: string) => React.ReactNode }) {
  const first = parse(month + '-01')
  const lead = (first.getDay() + 6) % 7
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  while (cells.length % 7) cells.push(null)
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7))
  const openDay = items.find((s) => s.id === open)?.date
  return (
    <div className="grid gap-1">
      <div className="grid grid-cols-7 gap-1">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} className="pb-1 text-center text-[11px] font-semibold text-[var(--mute)]">{d}</span>)}</div>
      {weeks.map((wk, w) => {
        const has = !!openDay && wk.some((d) => d && `${month}-${String(d).padStart(2, '0')}` === openDay)
        return (
          <React.Fragment key={w}>
      <div className="grid grid-cols-7 gap-1">
      {wk.map((d, k) => {
        if (!d) return <span key={k} />
        const iso = `${month}-${String(d).padStart(2, '0')}`
        const onDay = items.filter((s) => s.date === iso)
        const mom = moms.find((m) => m.date === iso || (m.end && m.date <= iso && iso <= m.end))
        const dead = moms.find((m) => m.book_by === iso)
        const sl = slots[iso]
        return (
          <div key={k} className={cn('relative grid min-h-[96px] min-w-0 content-start gap-1 rounded-[14px] p-1.5', onDay.length > 0 && 'bg-[var(--stage)]')}>
            <span className="flex items-center gap-1 text-[12px] tabular-nums text-[var(--mute)]">
              {d}
              {dead && <AlarmClock className="size-3" aria-label={`Book by today for ${dead.name}`} />}
            </span>
            {mom && <span className="absolute inset-x-2 bottom-1.5 h-1 rounded-full" style={{ background: W_TONE[mom.weight] }} title={mom.name} aria-hidden="true" />}
            {onDay.map((s) => (
              <button key={s.id} type="button" onClick={() => onOpen(s.id)} aria-pressed={open === s.id} title={s.pack.title} aria-label={s.pack.title}
                className={cn('flex min-w-0 items-center gap-1.5 rounded-full bg-[var(--ink)] py-0.5 pl-0.5 pr-2 text-[10px] font-semibold text-[var(--on-ink)] transition hover:-translate-y-0.5', open === s.id && 'ring-2 ring-[var(--ink)] ring-offset-2 ring-offset-[var(--stage)]')}>
                <Faces s={s} size={14} />
                <span className="min-w-0 truncate">{shortTitle(s.pack.title)}</span>
              </button>
            ))}
            {sl?.boost?.map((s) => (
              <button key={'b' + s.id} type="button" onClick={() => onOpen(s.id)} aria-pressed={open === s.id} title={`Paid boost: ${s.pack.title}`} aria-label={`Paid boost for ${s.pack.title}`}
                className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white" style={{ background: BOOST }}>
                <Target className="size-3 shrink-0" aria-hidden="true" /><span className="truncate">Boost</span>
              </button>
            ))}
            {sl?.brand && <span className="flex items-center gap-1 px-1 text-[10px] text-[var(--mute)]" title="Brand post, suggested slot"><Megaphone className="size-3 shrink-0" aria-hidden="true" />Brand</span>}
          </div>
        )
      })}
      </div>
      <Expand show={has}><div className="py-2">{has && open ? detail(open) : null}</div></Expand>
          </React.Fragment>
        )
      })}
    </div>
  )
}

function MonthList({ month, items, slots, open, onOpen, detail }: { month: string; items: Shoot[]; slots: Slots; open: string | null; onOpen: (id: string) => void; detail: (id: string) => React.ReactNode }) {
  const list = items.filter((s) => s.date.startsWith(month)).sort((a, b) => a.date.localeCompare(b.date))
  const extra = Object.entries(slots).sort(([a], [b]) => a.localeCompare(b))
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2">
      <div className="flex flex-wrap gap-1.5 text-[12px] font-semibold">
        <span className="flex items-center gap-1 rounded-full border border-dashed border-[var(--line2)] px-2.5 py-1 text-[var(--ink2)]"><Megaphone className="size-3" aria-hidden="true" />{extra.filter(([, x]) => x.brand).length} brand posts</span>
        <span className="flex items-center gap-1 rounded-full px-2.5 py-1 text-white" style={{ background: BOOST }}><Target className="size-3" aria-hidden="true" />{(() => { const n = extra.reduce((a, [, x]) => a + (x.boost?.length || 0), 0); return `${n} ${n === 1 ? 'boost' : 'boosts'}` })()}</span>
      </div>
      {list.map((s) => (
        <React.Fragment key={s.id}>
        <button type="button" onClick={() => onOpen(s.id)} aria-pressed={open === s.id} aria-expanded={open === s.id} className={cn('flex min-w-0 items-center gap-3 rounded-[18px] bg-[var(--stage)] p-3 text-left', open === s.id && 'ring-2 ring-[var(--ink)]')}>
          <span className="grid w-11 shrink-0 text-center"><span className="disp text-[22px] font-extrabold leading-none">{parse(s.date).getDate()}</span><span className="text-[11px] text-[var(--mute)]">{MON[parse(s.date).getMonth()]}</span></span>
          <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{s.pack.title}</span>
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--ink)] py-0.5 pl-0.5 pr-2 text-[11px] font-semibold text-[var(--on-ink)]"><Faces s={s} size={18} />{s.count}</span>
        </button>
        <Expand show={open === s.id}>{open === s.id ? detail(s.id) : null}</Expand>
        </React.Fragment>
      ))}
    </div>
  )
}

/* ── one shoot ───────────────────────────────────────────────────────── */
function ShootPanel({ data, s, moment, onClose }: { data: Calendar; s: Shoot; moment?: Moment; onClose: () => void }) {
  const qc = useQueryClient()
  const router = useRouter()
  const [short_, setShort] = React.useState<SsCreditsError | null>(null)
  const [tab, setTab] = React.useState('Script')
  const [date, setDate] = React.useState(s.date)
  const pillar = (data.pillars || []).find((p) => p.id === s.pillar_id)
  const refresh = () => qc.invalidateQueries({ queryKey: ['ss', 'calendar'] })
  const run = async (fn: () => Promise<unknown>, okMsg: string) => {
    try { await fn(); await refresh(); ssToast(okMsg) } catch (e) { if (e instanceof SsCreditsError) setShort(e); else { ssToast('That did not work. Try again.'); throw e } }
  }
  return (
    <article className="grid gap-5 rounded-[24px] border border-[var(--line)] bg-[var(--bg)] p-4 sm:p-6" aria-label={s.pack.title}>
      <div className="flex items-start gap-3">
        <div className="grid min-w-0 flex-1 gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-semibold">
            {moment && <span className="chip !py-1"><span className="size-2 rounded-full" style={{ background: W_TONE[moment.weight] }} aria-hidden="true" />{moment.name}</span>}
            {pillar && <span className="chip !py-1">{pillar.name}</span>}
            {s.boost && <span className="chip !py-1"><Target className="size-3" aria-hidden="true" />Boosted</span>}
          </div>
          <h3 className="disp text-[22px] font-extrabold leading-tight">{s.pack.title}</h3>
        </div>
        <button type="button" className="btn !p-2" aria-label="Close" onClick={onClose}><X className="size-4" /></button>
      </div>

      <div className="rounded-[22px] bg-[var(--lime)] p-5 on-lime">
        <span className="text-[11px] font-semibold uppercase tracking-wide">First 3 seconds</span>
        <p className="mt-1.5 text-[19px] font-semibold leading-snug">{s.pack.hook || s.hook}</p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Fact icon={CalendarDays} v={`${short(s.window.from)}${s.window.to !== s.window.from ? ` to ${short(s.window.to)}` : ''}`} sub={s.window.hours} />
        <Fact icon={Users} v={`${s.count} ${TIER_LABEL[s.tier]}`} sub={TIER_RANGE[s.tier]} />
        <Fact icon={Wallet} v={s.budget ? range(s.budget.low_cents, s.budget.high_cents) : 'On request'} sub={s.deal === 'barter' ? 'Barter' : 'Paid'} money />
      </div>

      <Segmented options={['Script', 'Shots', 'Cuts', 'Creators', 'Tweak']} value={tab} onChange={setTab} />

      {tab === 'Script' && (
        <div className="grid gap-4">
          {s.pack.concept && <p className="text-[14px] text-[var(--ink2)]">{s.pack.concept}</p>}
          <Steps items={s.pack.beats} numbered />
          {s.kpi.target != null && <span className="flex items-center gap-1.5 text-[13px] text-[var(--ink2)]"><Target className="size-4" aria-hidden="true" />Target {compactNum(s.kpi.target)} {s.kpi.label.toLowerCase()}</span>}
        </div>
      )}
      {tab === 'Shots' && <Steps items={s.pack.shots} />}
      {tab === 'Cuts' && (
        <div className="grid gap-2">
          <Cut label={s.type === 'reel' ? '1 reel' : '1 carousel'} line={s.pack.caption} />
          <Cut label={`${s.deliverables.stories} stories`} line={s.pack.story_frames.join(' · ')} />
          <Cut label={s.boost ? 'Ad cut' : 'Teaser'} line={s.pack.ad_cut || s.deliverables.cuts[1]?.label} />
        </div>
      )}

      {tab === 'Creators' && (
        <div className="grid gap-2">
          {s.creators.length === 0 && <span className="text-[14px] text-[var(--mute)]">Get pricing and our team finds them.</span>}
          {s.creators.map((c, i) => (
            <div key={c.username} className={cn('flex items-center gap-3 rounded-[18px] p-3', i < s.count ? 'bg-[var(--stage)]' : 'border border-dashed border-[var(--line2)]')}>
              <Avatar src={c.avatar} name={c.username} size={40} />
              <div className="grid min-w-0 flex-1">
                <span className="truncate text-[14px] font-semibold">@{c.username}</span>
                <span className="text-[12px] text-[var(--mute)]">{compactNum(c.followers)}{c.avg_views ? ` · ${compactNum(c.avg_views)} views` : ''}</span>
              </div>
              <span className="text-right text-[13px] font-semibold">{c.price ? <Money v={dirhams(c.price.cents, { compact: true })} /> : <span className="text-[var(--mute)]">On request</span>}</span>
              <Write>
                <button type="button" className="btn !p-2" aria-label={`Swap @${c.username}`} onClick={() => run(() => calendarApi.swap(data.plan_id!, s.id, c.username), `Swapped @${c.username}`)}><RefreshCw className="size-4" /></button>
              </Write>
            </div>
          ))}
        </div>
      )}

      {tab === 'Tweak' && (
        <Write>
          <div className="grid gap-4">
            <label className="grid gap-1.5 text-[13px] font-semibold">Move to
              <span className="flex gap-2">
                <input type="date" value={date} min={data.start} max={data.end} onChange={(e) => setDate(e.target.value)} className="h-11 min-w-0 flex-1 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-3 text-[14px]" />
                <ActionButton label="Move" busyLabel="Moving" doneLabel="Moved" onAction={() => run(() => calendarApi.move(s.id, date), `Moved to ${short(date)}`)} />
              </span>
            </label>
            <ActionButton label={data.regen_cost ? `New idea, ${data.regen_cost} credits` : 'New idea, free today'} busyLabel="Writing" doneLabel="New idea in"
              icon="none" onAction={() => run(() => calendarApi.regenerate(data.plan_id!, s.id), 'New idea written')} />
            {short_ && <CreditsShort error={short_} onDismiss={() => setShort(null)} />}
          </div>
        </Write>
      )}

      <Write>
        <div className="flex flex-wrap items-center gap-2">
          <ActionButton label="Brief it" busyLabel="Drafting" doneLabel="Opening"
            onAction={async () => {
              const { job_id } = await calendarApi.brief([s.id])
              if (job_id === 'job-brief') { ssToast('Brief drafted from this shoot'); return }
              const j = await followJob<unknown, { brief_id?: string }>(job_id, () => {})
              if (j.result?.brief_id) router.push(`/briefs/${j.result.brief_id}`)
            }} />
          <ActionButton label="Get pricing" busyLabel="Sending" doneLabel="Sent" tone="lime"
            onAction={async () => { await calendarApi.pricing(s); ssToast('Pricing request sent') }} />
        </div>
      </Write>
    </article>
  )
}

function Fact({ icon: I, v, sub, money }: { icon: typeof Users; v: string; sub?: string; money?: boolean }) {
  return (
    <div className="grid min-w-0 content-start gap-1 rounded-[18px] bg-[var(--stage)] p-3">
      <I className="size-4 text-[var(--mute)]" aria-hidden="true" />
      <span className="truncate text-[14px] font-semibold leading-tight">{money ? <Money v={v} /> : v}</span>
      {sub && <span className="truncate text-[11px] leading-tight text-[var(--mute)]">{sub}</span>}
    </div>
  )
}

function Steps({ items, numbered }: { items: string[]; numbered?: boolean }) {
  if (!items.length) return null
  return (
    <ol className="grid gap-2">
      {items.map((x, i) => (
        <li key={i} className="flex gap-3 text-[14px]">
          <span className={cn('grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold', numbered ? 'bg-[var(--ink)] text-[var(--on-ink)]' : 'bg-[var(--stage)]')}>{numbered ? i + 1 : <Camera className="size-3" aria-hidden="true" />}</span>
          <span className="pt-0.5">{x}</span>
        </li>
      ))}
    </ol>
  )
}

function Cut({ label, line }: { label: string; line?: string }) {
  return (
    <div className="grid content-start gap-1 rounded-[18px] bg-[var(--stage)] p-4">
      <span className="text-[13px] font-semibold">{label}</span>
      {line && <span className="line-clamp-3 text-[13px] text-[var(--ink2)]">{line}</span>}
    </div>
  )
}

/** Loads the latest calendar for the workspace. */
export function useCalendar() {
  return useQuery({ queryKey: ['ss', 'calendar'], queryFn: () => calendarApi.get() })
}
