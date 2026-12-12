'use client'

import { fmtPct } from '@/components/ss/depth/charts'
/**
 * Building blocks of the depth pages: the range control, export, KPI cards (MetalForge
 * ridge-card), delta chips, the "after Instagram approval" tiles, the block frame (title, one
 * line, one action), a sortable table, and post thumbnails that tilt under the pointer.
 */
import * as React from 'react'
import { motion } from 'motion/react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { RANGES, type Kpi, type Post, type Range } from '@/services/ssDepth'
import { fetchWithAuth } from '@/utils/apiInterceptor'
import { API_CONFIG } from '@/config/api'
import { fixturesOn } from '@/services/ssApi'
import { RidgeCard, Segmented, SelectMenu, ssToast } from '../mf'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Icon, TypeBadge } from '../ui'
import { Spark, fmtNum, usePalette } from './charts'
import { FormatIcon, FORMAT_INK, FORMAT_VAR } from '../modules/planner/bits'

const RANGE_LABEL: Record<Range, string> = { '7d': '7 days', '30d': '30 days', '90d': '90 days', '12m': '12 months' }

/** Date range: one control per page, kept in the URL (?range=) so links and reloads keep it. */
export function useRange(initial: Range = '30d'): [Range, (r: Range) => void] {
  const [r, setR] = React.useState<Range>(initial)
  React.useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('range') as Range | null
    if (q && RANGES.includes(q)) setR(q)
  }, [])
  const set = React.useCallback((v: Range) => {
    setR(v)
    const u = new URL(window.location.href); u.searchParams.set('range', v); window.history.replaceState(null, '', u)
  }, [])
  return [r, set]
}

export function RangeControl({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  const labels = RANGES.map((r) => RANGE_LABEL[r])
  return <Segmented options={labels} value={RANGE_LABEL[value]} onChange={(l: string) => onChange(RANGES[labels.indexOf(l)] ?? '30d')} />
}

/** The date range as one compact pill (MetalForge select), so it never competes with the page's tabs. */
export function RangeSelect({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  const labels = RANGES.map((r) => RANGE_LABEL[r])
  return <SelectMenu label="Period" options={labels} value={RANGE_LABEL[value]} onChange={(l: string) => onChange(RANGES[labels.indexOf(l)] ?? '30d')} />
}

/** Export: CSV comes from the server (same query). PDF is the designed report drawn by the server
 *  (pdfPath, e.g. /ss/report/competitors.pdf?range=30d); without one it prints the page. */
export function ExportMenu({ csvPath, pdfPath, filename, items = ['CSV', 'PDF'] }: { csvPath?: string; pdfPath?: string; filename: string; items?: string[] }) {
  const run = async (v: string) => {
    if (v === 'PDF' && !pdfPath) { window.print(); return }
    if (v === 'PDF' && pdfPath) {
      if (fixturesOn()) { ssToast('The PDF report is drawn from live data, not the fixtures'); return }
      ssToast('Preparing your report')
      try {
        const res = await fetchWithAuth(`${API_CONFIG.BASE_URL}/api/v1${pdfPath}`)
        if (!res.ok) throw new Error(String(res.status))
        const blob = await res.blob()
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${filename}.pdf`; a.click()
        URL.revokeObjectURL(a.href)
        ssToast('Report downloaded')
      } catch { ssToast('The report did not download. Try again.') }
      return
    }
    if (v === 'CSV' && csvPath) {
      try {
        if (fixturesOn()) { ssToast('CSV export works against the server, not the fixtures'); return }
        const res = await fetchWithAuth(`${API_CONFIG.BASE_URL}/api/v1${csvPath}`)
        if (!res.ok) throw new Error(String(res.status))
        const blob = await res.blob()
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${filename}.csv`; a.click()
        URL.revokeObjectURL(a.href)
        ssToast('Exported')
      } catch { ssToast('The export did not download. Try again.') }
    }
  }
  const LABEL: Record<string, string> = { CSV: 'Download CSV', PDF: pdfPath ? 'Download PDF report' : 'Save as PDF', PNG: 'Save chart as PNG' }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-full border border-[var(--line2)] bg-[var(--ink)] px-4 text-[13px] font-semibold text-[var(--bg)] transition-opacity hover:opacity-90">
          <Icon name="download" className="size-4" />Export
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[180px]">
        {items.map((v) => <DropdownMenuItem key={v} onSelect={() => { void run(v) }} className="whitespace-nowrap text-[13px]">{LABEL[v] ?? v}</DropdownMenuItem>)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Change vs the previous period: green up, red down, a dash when it cannot be measured. */
export function Delta({ pct, invert = false, className }: { pct: number | null | undefined; invert?: boolean; className?: string }) {
  if (pct == null) return <span className={cn('text-[12px] font-semibold text-[var(--mute)]', className)}>–</span>
  const good = invert ? pct < 0 : pct > 0
  const flat = Math.abs(pct) < 0.05
  return (
    <span className={cn('inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[12px] font-bold tabular-nums',
      flat ? 'bg-[var(--stage)] text-[var(--mute)]' : good ? 'bg-[color-mix(in_oklab,var(--good)_14%,transparent)] text-[var(--good)]' : 'bg-[var(--warn-t)] text-[#d4483b]', className)}>
      {flat ? '' : pct > 0 ? '▲' : '▼'} {Math.abs(pct).toFixed(Math.abs(pct) < 10 ? 1 : 0)}%
    </span>
  )
}

export function fmtKpi(k: Pick<Kpi, 'value' | 'unit'>) {
  if (k.value == null) return 'Not yet'
  switch (k.unit) {
    case 'pct': return fmtPct(k.value)
    case 'per_week': return k.value.toFixed(1)
    case 'score': return `${k.value > 0 ? '+' : ''}${Math.round(k.value)}`
    case 'aed_cents': return `${'⃃'}${fmtNum(k.value / 100)}`
    default: return fmtNum(k.value)
  }
}

const REASON: Record<string, string> = { no_reels_in_period: 'No Reels in this period', no_video_mentions: 'No video mentions in this period', no_comments_read: 'Comments are read weekly', comments_not_collected_for_tagged_posts: 'Comment sentiment not collected for tagged posts' }

/** KPI on a MetalForge ridge-card: value, change, percentile among peers, sparkline. */
export function KpiCard({ k, lime = false, sub }: { k: Kpi; lime?: boolean; sub?: string }) {
  const p = usePalette()
  return (
    <RidgeCard lime={lime} className="h-[176px]">
      <div className="flex h-full flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[13px] font-semibold text-[var(--ink2)]">{k.label}</span>
          <Delta pct={k.delta_pct} />
        </div>
        <b className="disp mt-2 text-[32px] font-extrabold leading-none tabular-nums">{fmtKpi(k)}</b>
        <span className="mt-1 text-[12px] font-semibold text-[var(--mute)]">
          {k.value == null ? REASON[k.reason || ''] || 'Not measurable yet' : sub ?? (k.percentile != null ? `Better than ${k.percentile}% of similar brands` : 'vs previous period')}
        </span>
        <div className="mt-auto"><Spark data={k.spark} color={lime ? '#0d0f12' : p.ink} height={34} /></div>
      </div>
    </RidgeCard>
  )
}

/** A metric only Instagram can give us: in place, never blank. */
export function OAuthTile({ label, className }: { label: string; className?: string }) {
  return (
    <div className={cn('grid content-between gap-3 rounded-[22px] border border-dashed border-[var(--line2)] p-5', className)}>
      <span className="text-[13px] font-semibold text-[var(--ink2)]">{label}</span>
      <span className="flex items-center gap-2 text-[12px] font-semibold text-[var(--mute)]"><Icon name="lock" className="!size-4" />After Instagram approval</span>
    </div>
  )
}

/** Every block: a title, at most one line, the content, and at most one next step. */
export function Block({ title, line, right, action, children, className, id, expandable }: {
  title: string; line?: string; right?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string; id?: string; expandable?: boolean
}) {
  // Bento tile: grows to the full row and back, with a layout animation; neighbours glide out of the way.
  const [big, setBig] = React.useState(false)
  return (
    <motion.section layout transition={{ type: 'spring', stiffness: 260, damping: 30 }} id={id}
      className={cn('card grid grid-cols-[minmax(0,1fr)] content-start gap-4 p-5 sm:p-6', big && 'col-span-full', className)}>
      <motion.header layout="position" className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[19px] font-bold leading-tight">{title}</h3>
          {line && <p className="mt-1 text-[13px] text-[var(--mute)]">{line}</p>}
        </div>
        <div className="flex items-center gap-2">
          {right}
          {expandable && (
            <button type="button" onClick={() => setBig((v) => !v)} aria-label={big ? 'Make smaller' : 'Make bigger'} aria-pressed={big}
              className="grid size-8 place-items-center rounded-full text-[var(--mute)] transition-colors hover:bg-[var(--stage)] hover:text-[var(--ink)]">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                {big ? <path d="M9 4v5H4M15 20v-5h5M9 9 4 4M15 15l5 5" /> : <path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6" />}
              </svg>
            </button>
          )}
        </div>
      </motion.header>
      <motion.div layout="position" className="grid grid-cols-[minmax(0,1fr)] gap-4">{children}</motion.div>
      {action && <div className="flex flex-wrap items-center gap-3 pt-1">{action}</div>}
    </motion.section>
  )
}

export type Col<T> = { key: string; label: string; render: (r: T) => React.ReactNode; sort?: (r: T) => number | string; align?: 'right'; className?: string }

/** Sortable table: click a header to sort, again to flip. Rows can open a deep dive. */
export function SortTable<T>({ rows, cols, rowKey, onRow, initial, dense }: {
  rows: T[]; cols: Col<T>[]; rowKey: (r: T) => string; onRow?: (r: T) => void; initial?: { key: string; dir: 1 | -1 }; dense?: boolean
}) {
  const [s, setS] = React.useState(initial ?? { key: '', dir: -1 as 1 | -1 })
  const col = cols.find((c) => c.key === s.key)
  const sorted = col?.sort ? [...rows].sort((a, b) => ((col.sort!(a) > col.sort!(b) ? 1 : -1) * s.dir)) : rows
  return (
    <div className="-mx-2 overflow-x-auto">
      <table className={cn("w-full border-separate border-spacing-0 text-[13px]", dense ? 'min-w-0' : 'min-w-[640px]')}>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c.key} className={cn('sticky top-0 border-b border-[var(--line)] bg-[var(--bg)] px-2 pb-2 text-left text-[12px] font-semibold text-[var(--mute)]', c.align === 'right' && 'text-right')}>
                {c.sort ? (
                  <button type="button" className="inline-flex items-center gap-1 hover:text-[var(--ink)]"
                    onClick={() => setS({ key: c.key, dir: s.key === c.key ? (s.dir === 1 ? -1 : 1) : -1 })}>
                    {c.label}<span className="text-[10px]">{s.key === c.key ? (s.dir === 1 ? '▲' : '▼') : ''}</span>
                  </button>
                ) : c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={rowKey(r)} onClick={onRow ? () => onRow(r) : undefined} className={cn(onRow && 'cursor-pointer', 'transition-colors hover:bg-[var(--stage)]')}>
              {cols.map((c) => (
                <td key={c.key} className={cn('border-b border-[var(--line)] px-2 tabular-nums', dense ? 'py-1.5' : 'py-2.5', c.align === 'right' && 'text-right', c.className)}>{c.render(r)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const TYPE_LABEL = { reel: 'Reel', carousel: 'Carousel', post: 'Post' } as const

/** A post thumbnail that tilts toward the pointer (hovercard), opening its deep dive. */
export function PostThumb({ post, href, metric = 'er', className, preview }: { post: Post; href: string; metric?: 'er' | 'views'; className?: string; preview?: boolean }) {
  const ref = React.useRef<HTMLAnchorElement>(null)
  const move = (e: React.PointerEvent) => {
    const el = ref.current; if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5; const y = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(6px)`
  }
  return (
    <Link ref={ref} href={href} onPointerMove={move} onPointerLeave={() => { if (ref.current) ref.current.style.transform = '' }}
      className={cn('group relative block aspect-[4/5] overflow-hidden rounded-[18px] bg-[var(--stage)] transition-transform duration-200 will-change-transform', className)}>
      <Thumb src={post.thumb} type={post.type} className="absolute inset-0 size-full" />
      <span className="absolute left-2 top-2"><TypeBadge type={TYPE_LABEL[post.type]} /></span>
      <span className="absolute bottom-2 left-2 rounded-full bg-black/70 px-2.5 py-1 text-[12px] font-bold text-white tabular-nums backdrop-blur">
        {metric === 'views' && post.views != null ? `${fmtNum(post.views)} views` : `${fmtPct(post.er_pct)}`}
      </span>
      {preview && (
        <span className="absolute inset-0 flex flex-col justify-end gap-2 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="line-clamp-2 text-[12px] font-semibold leading-snug">{post.caption}</span>
          <span className="flex gap-3 text-[12px] font-bold tabular-nums">
            <span>{fmtNum(post.likes)} likes</span><span>{fmtNum(post.comments)} comments</span>{post.views != null && <span>{fmtNum(post.views)} views</span>}
          </span>
          <span className="w-fit rounded-full bg-white px-3 py-1 text-[12px] font-bold text-black">View post</span>
        </span>
      )}
    </Link>
  )
}

/** Breadcrumbs for deep dives. */
export function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-[var(--mute)]">
      {items.map((c, i) => (
        <React.Fragment key={c.label}>
          {i > 0 && <span aria-hidden="true">/</span>}
          {c.href ? <Link href={c.href} className="hover:text-[var(--ink)]">{c.label}</Link> : <span className="text-[var(--ink)]">{c.label}</span>}
        </React.Fragment>
      ))}
    </nav>
  )
}

/** A post image, or the format-tinted tile with its icon when there is none or it fails to load. Never a blank. */
export function Thumb({ src, type, className }: { src?: string | null; type?: string | null; className?: string }) {
  const [bad, setBad] = React.useState(false)
  const f = (type === 'reel' || type === 'carousel' || type === 'story' ? type : 'post') as 'reel' | 'carousel' | 'story' | 'post'
  if (!src || bad) return <span className={cn('ss-tones grid place-items-center', className)} style={{ background: FORMAT_INK[f], color: FORMAT_VAR[f] }}><FormatIcon type={f} className="size-[40%] max-h-8 max-w-8" /></span>
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" onError={() => setBad(true)} className={cn('object-cover', className)} />
}
