'use client'

/**
 * The one chart system for the self-serve modules (recharts, the app's chart library).
 * Rules: one palette (ink for the brand's own series, the four content-type tones for formats,
 * lime only as a highlight surface), hairline grid, no chart junk, tabular numbers, the same
 * tooltip everywhere, light and dark from the same hex pairs (SVG cannot read CSS variables).
 * Every mark that stands for posts takes an onPick so the chart drills down to them.
 */
import * as React from 'react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, LabelList, Line, LineChart, ResponsiveContainer, Scatter, ScatterChart,
  Tooltip, XAxis, YAxis, ZAxis,
} from 'recharts'
import { useIsDark } from '../mf/theme'

/** True below 640px, for chart heights that must shrink on phones. */
export function useNarrow() {
  const [n, setN] = React.useState(false)
  React.useEffect(() => {
    const m = window.matchMedia('(max-width: 639px)'); const on = () => setN(m.matches); on()
    m.addEventListener('change', on); return () => m.removeEventListener('change', on)
  }, [])
  return n
}

export function usePalette() {
  const dark = useIsDark()
  return dark
    ? { ink: '#f2f2ef', ink2: '#b9bbb4', mute: '#8b8e87', grid: '#2c2c2c', axis: '#3a3a3a', bg: '#1c1c1c', lime: '#d7f25c', limeInk: '#0d0f12',
        good: '#5fd08a', bad: '#f0857c', neutral: '#5b5e58', reel: '#7d9bf5', carousel: '#3fd0b8', post: '#f39a55', story: '#ec7cc2',
        series: ['#f2f2ef', '#7d9bf5', '#3fd0b8', '#f39a55', '#ec7cc2', '#b9a4f5', '#d7f25c', '#8b8e87', '#f5d06f'], dark }
    : { ink: '#0d0f12', ink2: '#3a3f47', mute: '#6b7078', grid: '#ecece8', axis: '#d9dcd2', bg: '#ffffff', lime: '#d7f25c', limeInk: '#0d0f12',
        good: '#12924a', bad: '#d4483b', neutral: '#c4c6ca', reel: '#3e63dd', carousel: '#12a594', post: '#e5701a', story: '#d6409f',
        series: ['#0d0f12', '#3e63dd', '#12a594', '#e5701a', '#d6409f', '#7c5cd6', '#9ab820', '#8b8e87', '#c79a16'], dark }
}
export type Palette = ReturnType<typeof usePalette>

export const fmtNum = (n: number | null | undefined, d = 1) =>
  n == null ? '–' : Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: d }).format(n)
/** "12K followers" plus an optional separator, or nothing at all when the count is unknown. */
export const fmtFollowers = (n: number | null | undefined, sep = '') => (n == null ? '' : `${fmtNum(n)} followers${sep}`)
/** One rate format everywhere: one decimal under 10%, none above (1.196 -> 1.2%, 17.9 -> 18%). */
export const fmtPct = (n: number | null | undefined) => (n == null ? '–' : `${Math.abs(n) < 10 ? (Math.round(n * 10) / 10).toString() : Math.round(n).toString()}%`)
export const fmtDay = (s: string) => new Date(`${s.slice(0, 10)}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
export const fmtMonth = (s: string) => new Date(`${s.slice(0, 10)}T00:00:00`).toLocaleDateString('en-GB', { month: 'short' })

const axisTick = (p: Palette) => ({ fill: p.mute, fontSize: 11, fontFamily: 'inherit' })

/** The one tooltip. */
function Tip({ active, payload, label, fmt, labelFmt }: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-[12px] shadow-lg">
      {label != null && <div className="mb-1 font-semibold text-[var(--mute)]">{labelFmt ? labelFmt(label) : label}</div>}
      {payload.map((x: any) => ( // eslint-disable-line @typescript-eslint/no-explicit-any
        <div key={x.dataKey} className="flex items-center gap-2 tabular-nums">
          <span className="size-2 rounded-full" style={{ background: x.color || x.payload?.fill }} />
          <span className="text-[var(--mute)]">{x.name}</span>
          <b className="ml-auto pl-3">{fmt ? fmt(x.value, x.dataKey) : fmtNum(x.value)}</b>
        </div>
      ))}
    </div>
  )
}

/** Sparkline: no axes. Only real points, joined; with four or fewer, every point is a dot. Never fragments. */
export function Spark({ data, color, height = 36 }: { data: { d: string; v: number | null }[]; color?: string; height?: number }) {
  const p = usePalette()
  const pts = (data || []).filter((x) => x.v != null && Number.isFinite(x.v)) as { d: string; v: number }[]
  if (pts.length < 2) return <div style={{ height }} />
  const c = color || p.ink
  const few = pts.length <= 4
  return (
    <ResponsiveContainer width="99%" height={height}>
      <LineChart data={pts} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
        <Line type={few ? 'linear' : 'monotone'} dataKey="v" stroke={c} strokeWidth={1.75} isAnimationActive={false} connectNulls
          dot={(d: any) => few || d.index === pts.length - 1 ? <circle key={d.index} cx={d.cx} cy={d.cy} r={2.5} fill={c} /> : <g key={d.index} />} /> {/* eslint-disable-line @typescript-eslint/no-explicit-any */}
      </LineChart>
    </ResponsiveContainer>
  )
}

/** A single series over time, area under the brand ink. */
export function TrendArea({ data, height = 220, fmt, labelFmt = fmtDay }: {
  data: { d: string; v: number }[]; height?: number; fmt?: (v: number) => string; labelFmt?: (s: string) => string
}) {
  const p = usePalette()
  return (
    <ResponsiveContainer width="99%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
        <CartesianGrid vertical={false} stroke={p.grid} />
        <XAxis dataKey="d" tickFormatter={labelFmt} tick={axisTick(p)} axisLine={false} tickLine={false} minTickGap={24} />
        <YAxis tickFormatter={(v: number) => (fmt ? fmt(v) : fmtNum(v))} tick={axisTick(p)} axisLine={false} tickLine={false} width={52} domain={['auto', 'auto']} />
        <Tooltip content={<Tip fmt={fmt ? (v: number) => fmt(v) : undefined} labelFmt={labelFmt} />} cursor={{ stroke: p.axis }} />
        <Area type="monotone" dataKey="v" name="Followers" stroke={p.ink} strokeWidth={2} fill={p.ink} fillOpacity={0.06} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}


/** Follower growth from real readings only: a dot per reading on an axis that spans only the
 *  real dates; the line breaks across any gap over 45 days, never drawn through empty months. */
export function ReportPoints({ data, height = 260 }: { data: { d: string; v: number }[]; height?: number }) {
  const p = usePalette()
  const rows: { d: string; v: number | null }[] = []
  data.forEach((x, i) => {
    if (i > 0 && (+new Date(x.d) - +new Date(data[i - 1].d)) / 86_400_000 > 45) rows.push({ d: '', v: null })
    rows.push(x)
  })
  const lbl = (s: string) => (s ? new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '')
  return (
    <ResponsiveContainer width="99%" height={height}>
      <LineChart data={rows} margin={{ top: 12, right: 16, bottom: 0, left: -8 }}>
        <CartesianGrid vertical={false} stroke={p.grid} />
        <XAxis dataKey="d" tickFormatter={lbl} tick={axisTick(p)} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={16} />
        <YAxis tickFormatter={(v: number) => fmtNum(v)} tick={axisTick(p)} axisLine={false} tickLine={false} width={52} domain={['auto', 'auto']} />
        <Tooltip content={<Tip labelFmt={lbl} />} cursor={{ stroke: p.axis }} />
        <Line type="linear" dataKey="v" name="Followers" stroke={p.ink} strokeWidth={2} connectNulls={false} isAnimationActive={false}
          dot={{ r: 5, fill: p.lime, stroke: p.ink, strokeWidth: 2 }} activeDot={{ r: 7, fill: p.lime, stroke: p.ink }} />
      </LineChart>
    </ResponsiveContainer>
  )
}

/** Horizontal ranked bars with the value at the end; negative values run left in the bad tone. */
export function RankBars({ rows, fmt = (v) => `${v > 0 ? '+' : ''}${v}%`, onPick, height }: {
  rows: { key: string; label: string; value: number; sub?: string; small?: boolean }[]; fmt?: (v: number) => string; onPick?: (key: string) => void; height?: number
}) {
  const p = usePalette()
  const max = Math.max(...rows.map((r) => Math.abs(r.value)), 1)
  return (
    <ul className="grid gap-1.5" style={height ? { minHeight: height } : undefined}>
      {rows.map((r, i) => (
        <li key={r.key}>
          <button type="button" onClick={onPick ? () => onPick(r.key) : undefined} disabled={!onPick}
            className="group grid w-full grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_56px] items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors enabled:hover:bg-[var(--stage)]">
            <span className="min-w-0">
              <span className="block truncate text-[14px] font-semibold">{r.label}</span>
              {r.sub && <span className="block truncate text-[12px] text-[var(--mute)]">{r.sub}</span>}
            </span>
            <span className="relative h-2.5 overflow-hidden rounded-full bg-[var(--stage)]">
              <span className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-700"
                style={{ width: r.small ? '0%' : `${(Math.abs(r.value) / max) * 100}%`, background: r.value < 0 ? p.bad : i === 0 ? p.lime : p.ink }} />
            </span>
            {r.small ? <span className="text-right text-[11px] font-semibold text-[var(--mute)]">Few posts</span>
              : <b className="text-right text-[14px] tabular-nums" style={{ color: r.value < 0 ? p.bad : undefined }}>{fmt(r.value)}</b>}
          </button>
        </li>
      ))}
    </ul>
  )
}

const TYPE_KEY = { reel: 'reel', carousel: 'carousel', post: 'post', story: 'story' } as const

/** Grouped bars per format (ER and views share a category axis, two small charts side by side). */
export function FormatBars({ rows, metric, fmt, onPick, height = 180 }: {
  rows: { type: 'reel' | 'carousel' | 'post'; value: number | null }[]; metric: string; fmt?: (v: number) => string; onPick?: (t: string) => void; height?: number
}) {
  const p = usePalette()
  const data = rows.filter((r) => r.value != null).map((r) => ({ ...r, name: r.type[0].toUpperCase() + r.type.slice(1) }))
  return (
    <ResponsiveContainer width="99%" height={height}>
      <BarChart data={data} margin={{ top: 20, right: 4, bottom: 0, left: 4 }}>
        <XAxis dataKey="name" tick={axisTick(p)} axisLine={{ stroke: p.axis }} tickLine={false} />
        <YAxis hide domain={[0, 'dataMax']} />
        <Tooltip content={<Tip fmt={fmt ? (v: number) => fmt(v) : undefined} />} cursor={{ fill: p.grid, opacity: 0.5 }} />
        <Bar dataKey="value" name={metric} radius={[8, 8, 8, 8]} maxBarSize={56} isAnimationActive={false}
          onClick={onPick ? (d: any) => onPick(d.type) : undefined} cursor={onPick ? 'pointer' : undefined}> {/* eslint-disable-line @typescript-eslint/no-explicit-any */}
          {data.map((d) => <Cell key={d.type} fill={p[TYPE_KEY[d.type]]} />)}
          <LabelList dataKey="value" position="top" formatter={(v: number) => (fmt ? fmt(v) : fmtNum(v))} style={{ fill: p.ink, fontSize: 12, fontWeight: 600 }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

/** Post time against engagement; bubble = views; outliers labelled. */
export function TimeScatter({ points, onPick, height = 300 }: {
  points: { shortcode: string; hour: number; er_pct: number; views: number; outlier: boolean; label?: string | null; type?: string }[]
  onPick?: (shortcode: string) => void; height?: number
}) {
  const p = usePalette()
  const norm = points.filter((x) => !x.outlier); const out = points.filter((x) => x.outlier)
  return (
    <ResponsiveContainer width="99%" height={height}>
      <ScatterChart margin={{ top: 16, right: 16, bottom: 4, left: -8 }}>
        <CartesianGrid stroke={p.grid} />
        <XAxis type="number" dataKey="hour" domain={[0, 24]} ticks={[0, 6, 9, 12, 15, 18, 21, 24]} tickFormatter={(h: number) => `${String(h % 24).padStart(2, '0')}:00`}
          tick={axisTick(p)} axisLine={false} tickLine={false} name="Posted at" />
        <YAxis type="number" dataKey="er_pct" tickFormatter={(v: number) => `${v}%`} tick={axisTick(p)} axisLine={false} tickLine={false} width={44} name="Engagement" />
        <ZAxis type="number" dataKey="views" range={[30, 420]} name="Views" />
        <Tooltip cursor={{ strokeDasharray: '3 3', stroke: p.axis }} content={({ active, payload }: any) => active && payload?.length ? ( // eslint-disable-line @typescript-eslint/no-explicit-any
          <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-[12px] shadow-lg tabular-nums">
            <div className="font-semibold">{payload[0].payload.label || `${String(Math.floor(payload[0].payload.hour)).padStart(2, '0')}:00`}</div>
            <div className="text-[var(--mute)]">{fmtPct(payload[0].payload.er_pct)} engagement · {fmtNum(payload[0].payload.views)} views</div>
          </div>) : null} />
        <Scatter data={norm} fill={p.ink} fillOpacity={0.28} stroke={p.ink} strokeOpacity={0.5} isAnimationActive={false}
          onClick={onPick ? (d: any) => onPick(d.shortcode) : undefined} cursor={onPick ? 'pointer' : undefined} /> {/* eslint-disable-line @typescript-eslint/no-explicit-any */}
        <Scatter data={out} fill={p.lime} stroke={p.ink} strokeWidth={1.5} isAnimationActive={false}
          onClick={onPick ? (d: any) => onPick(d.shortcode) : undefined} cursor={onPick ? 'pointer' : undefined}> {/* eslint-disable-line @typescript-eslint/no-explicit-any */}
          <LabelList dataKey="label" position="top" offset={12} style={{ fill: p.ink, fontSize: 11, fontWeight: 600 }} />
        </Scatter>
      </ScatterChart>
    </ResponsiveContainer>
  )
}

/** Posts per week as bars, engagement as a line on its own axis. */
export function CadenceChart({ rows, height = 220 }: { rows: { week: string; posts: number; avg_er: number | null }[]; height?: number }) {
  const p = usePalette()
  return (
    <ResponsiveContainer width="99%" height={height}>
      <ComposedChart data={rows} margin={{ top: 8, right: 0, bottom: 0, left: -16 }}>
        <CartesianGrid vertical={false} stroke={p.grid} />
        <XAxis dataKey="week" tickFormatter={fmtDay} tick={axisTick(p)} axisLine={false} tickLine={false} minTickGap={20} />
        <YAxis yAxisId="n" allowDecimals={false} tick={axisTick(p)} axisLine={false} tickLine={false} width={36} />
        <YAxis yAxisId="er" orientation="right" tickFormatter={(v: number) => `${v}%`} tick={axisTick(p)} axisLine={false} tickLine={false} width={40} />
        <Tooltip content={<Tip labelFmt={fmtDay} fmt={(v: number, k: string) => (k === 'avg_er' ? `${v}%` : String(v))} />} cursor={{ fill: p.grid, opacity: 0.5 }} />
        <Bar yAxisId="n" dataKey="posts" name="Posts" fill={p.neutral} radius={[6, 6, 0, 0]} maxBarSize={22} isAnimationActive={false} />
        <Line yAxisId="er" dataKey="avg_er" name="Engagement" stroke={p.ink} strokeWidth={2} dot={false} connectNulls isAnimationActive={false} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

/** Stacked share over time (sentiment, formats, share of voice). */
export function StackedArea({ rows, keys, height = 220, pct = true, bars = false }: {
  rows: Record<string, number | string>[]; keys: { key: string; label: string; color: string }[]; height?: number; pct?: boolean; bars?: boolean
}) {
  const p = usePalette()
  if (bars) return (
    <ResponsiveContainer width="99%" height={height}>
      <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke={p.grid} />
        <XAxis dataKey="week" tickFormatter={fmtDay} tick={axisTick(p)} axisLine={false} tickLine={false} minTickGap={24} />
        <YAxis allowDecimals={false} tickFormatter={(v: number) => fmtNum(v)} tick={axisTick(p)} axisLine={false} tickLine={false} width={32} />
        <Tooltip content={<Tip labelFmt={fmtDay} fmt={(v: number) => fmtNum(v)} />} cursor={{ fill: p.grid }} />
        {keys.map((k, i) => <Bar key={k.key} dataKey={k.key} name={k.label} stackId="1" fill={k.color} radius={i === keys.length - 1 ? [6, 6, 0, 0] : 0} maxBarSize={28} isAnimationActive={false} />)}
      </BarChart>
    </ResponsiveContainer>
  )
  return (
    <ResponsiveContainer width="99%" height={height}>
      <AreaChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} stackOffset={pct ? 'expand' : 'none'}>
        <CartesianGrid vertical={false} stroke={p.grid} />
        <XAxis dataKey="week" tickFormatter={fmtDay} tick={axisTick(p)} axisLine={false} tickLine={false} minTickGap={24} />
        <YAxis tickFormatter={(v: number) => (pct ? `${Math.round(v * 100)}%` : fmtNum(v))} tick={axisTick(p)} axisLine={false} tickLine={false} width={44} />
        <Tooltip content={<Tip labelFmt={fmtDay} fmt={(v: number) => (pct ? `${v}%` : fmtNum(v))} />} cursor={{ stroke: p.axis }} />
        {keys.map((k) => <Area key={k.key} type="monotone" dataKey={k.key} name={k.label} stackId="1" stroke={k.color} fill={k.color} fillOpacity={0.85} isAnimationActive={false} />)}
      </AreaChart>
    </ResponsiveContainer>
  )
}

const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** 7x24 heatmap: empty cells stay empty (no posts there), never a 0. */
export function Heatmap({ grid, counts, best, onPick }: {
  grid: (number | null)[][]; counts?: number[][]; best?: { weekday: number; hour: number }[]; onPick?: (wd: number, h: number) => void
}) {
  const p = usePalette()
  const vals = grid.flat().filter((v): v is number => v != null)
  const lo = Math.min(...vals); const hi = Math.max(...vals)
  const isBest = (w: number, h: number) => best?.some((b) => b.weekday === w && b.hour === h)
  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[620px] gap-[3px]" style={{ gridTemplateColumns: '36px repeat(24, minmax(0, 1fr))' }}>
        <span />
        {Array.from({ length: 24 }, (_, h) => <span key={h} className="text-center text-[10px] tabular-nums text-[var(--mute)]">{h % 3 === 0 ? h : ''}</span>)}
        {grid.map((row, w) => (
          <React.Fragment key={w}>
            <span className="self-center text-[11px] font-semibold text-[var(--mute)]">{WD[w]}</span>
            {row.map((v, h) => {
              const t = v == null ? 0 : (v - lo) / Math.max(0.01, hi - lo)
              return (
                <button key={h} type="button" disabled={v == null || !onPick} onClick={() => onPick?.(w, h)}
                  title={v == null ? `${WD[w]} ${h}:00, no posts` : `${WD[w]} ${h}:00, ${v}% engagement${counts ? `, ${counts[w][h]} post${counts[w][h] === 1 ? '' : 's'}` : ''}`}
                  className={'aspect-square rounded-[5px] transition-transform enabled:hover:scale-110 ' + (isBest(w, h) ? 'ring-2 ring-offset-1 ring-offset-[var(--bg)]' : '')}
                  style={{ background: v == null ? (p.dark ? '#222' : '#f3f3f0') : isBest(w, h) ? p.lime : p.ink, opacity: v == null || isBest(w, h) ? 1 : 0.12 + t * 0.88,
                           ['--tw-ring-color' as string]: p.ink }} />
              )
            })}
          </React.Fragment>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2 text-[11px] text-[var(--mute)]">
        <span>Lower</span>
        {[0.15, 0.35, 0.55, 0.75, 1].map((o) => <span key={o} className="size-3 rounded-[3px]" style={{ background: p.ink, opacity: o }} />)}
        <span>Higher engagement</span>
        <span className="ml-3 size-3 rounded-[3px]" style={{ background: p.lime }} /><span>Best slots</span>
      </div>
    </div>
  )
}

/** Percentile gauge: a half ring, the peer median as a tick. */
export function Gauge({ percentile, label, value, median, rankLine }: { percentile: number | null; label: string; value: string; median: string; rankLine?: string | null }) {
  const p = usePalette()
  const r = 64; const c = Math.PI * r
  const pct = percentile ?? 0
  return (
    <div className="grid justify-items-center gap-1">
      <svg viewBox="0 0 160 92" className="w-full max-w-[200px]">
        <path d="M16 84 A64 64 0 0 1 144 84" fill="none" stroke={p.grid} strokeWidth="14" strokeLinecap="round" />
        <path d="M16 84 A64 64 0 0 1 144 84" fill="none" stroke={pct >= 50 ? p.lime : p.ink} strokeWidth="14" strokeLinecap="round"
          strokeDasharray={`${(pct / 100) * c} ${c}`} style={{ transition: 'stroke-dasharray .8s' }} />
        <line x1="80" y1="14" x2="80" y2="30" stroke={p.mute} strokeWidth="2" />
        <text x="80" y="74" textAnchor="middle" fontSize="26" fontWeight="700" fill={p.ink} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {percentile == null ? '' : <>{percentile}<tspan fontSize="12" fill={p.mute}>th</tspan></>}</text>
      </svg>
      <span className="text-[14px] font-semibold">{label}</span>
      <span className="text-[12px] tabular-nums text-[var(--mute)]">{percentile == null && rankLine ? rankLine : `You ${value} · peers ${median}`}</span>
    </div>
  )
}

/** A 100% bar split into segments with a legend under it. */
export function SplitBar({ parts }: { parts: { label: string; value: number; color: string }[] }) {
  const total = parts.reduce((s, x) => s + x.value, 0) || 1
  return (
    <div className="grid gap-2">
      <div className="flex h-3 overflow-hidden rounded-full">
        {parts.map((x) => <span key={x.label} style={{ width: `${(x.value / total) * 100}%`, background: x.color }} />)}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {parts.map((x) => (
          <span key={x.label} className="inline-flex items-center gap-1.5 text-[12px] text-[var(--mute)]">
            <span className="size-2 rounded-full" style={{ background: x.color }} />{x.label} <b className="tabular-nums text-[var(--ink)]">{Math.round((x.value / total) * 100)}%</b>
          </span>
        ))}
      </div>
    </div>
  )
}
