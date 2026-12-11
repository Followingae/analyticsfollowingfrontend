'use client'

import { fmtPct } from '@/components/ss/depth/charts'
/**
 * /planner/[plan]/report: every posted post from the plan against its forecast range. The
 * range is the bar, the result is the dot; a row opens the post's own deep dive.
 */
import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { cn } from '@/lib/utils'
import { plannerApi, fmtShort, FORMAT_LABEL, type PlanReportData, type ReportRow } from '@/services/ssPlanner'
import { Block, Crumbs, SortTable, type Col } from '../../depth/kit'
import { fmtNum } from '../../depth/charts'
import { FormatDot } from './bits'

const RESULT: Record<NonNullable<ReportRow['result']>, { label: string; tone: string }> = {
  above: { label: 'Above forecast', tone: 'bg-[var(--lime)] text-[#111]' },
  within: { label: 'Within forecast', tone: 'bg-[var(--stage)] text-[var(--ink)]' },
  below: { label: 'Below forecast', tone: 'bg-[#e5484d]/12 text-[#c62a2f]' },
}

export function PlanReport({ planId }: { planId: string }) {
  const router = useRouter()
  const q = useQuery({ queryKey: ['ss', 'planner', 'v2', 'report', planId], queryFn: () => plannerApi.report(planId), staleTime: 60_000 })
  const d = q.data
  const head = <Crumbs items={[{ label: 'Content Planner', href: '/planner' }, { label: 'Results' }]} />
  if (q.isError) return <div className="grid gap-4">{head}<div className="card grid gap-2 p-8"><b className="text-[18px]">We could not load this plan&apos;s results</b><p className="text-[14px] text-[var(--mute)]">Try again in a minute. If it keeps happening, the plan may have been replaced by a newer one.</p><Link href="/planner" className="text-[14px] font-semibold underline">Back to the planner</Link></div></div>
  if (!d) return <div className="grid gap-4">{head}<div className="h-[420px] animate-pulse rounded-[22px] bg-[var(--stage)]" /></div>

  /* A post with no forecast and no number (a Story) has not been read: never show it as 0. */
  const rows = d.items.map((r) => (!r.predicted && !r.actual_value ? { ...r, actual_value: null } : r))
  const charted = rows.filter((r) => r.predicted)
  const scored = rows.filter((r) => r.result)
  const max = Math.max(1, ...rows.map((r) => Math.max(r.actual_value || 0, r.predicted?.high || 0)))
  const vs = d.totals.actual != null && d.totals.predicted ? Math.round(((d.totals.actual - d.totals.predicted) / d.totals.predicted) * 100) : null
  const cols: Col<ReportRow>[] = [
    { key: 'date', label: 'Date', render: (r) => <span className="tabular-nums">{fmtShort(r.date)}</span>, sort: (r) => r.date },
    { key: 'post', label: 'Post', render: (r) => <span className="flex min-w-0 items-center gap-2"><FormatDot type={r.type} /><span className="min-w-0"><b className="line-clamp-1">{r.title}</b><span className="text-[12px] text-[var(--mute)]">{FORMAT_LABEL[r.type]}</span></span></span> },
    { key: 'fc', label: 'Forecast', render: (r) => r.predicted ? <span className="tabular-nums">{fmtNum(r.predicted.low)} to {fmtNum(r.predicted.high)}</span> : <span className="text-[var(--mute)]">None</span>, sort: (r) => r.predicted?.value ?? -1, align: 'right' },
    { key: 'act', label: 'Result', render: (r) => r.actual_value != null ? <b className="tabular-nums">{fmtNum(r.actual_value)}</b> : <span className="text-[var(--mute)]">{r.predicted ? 'Reading' : 'Not read'}</span>, sort: (r) => r.actual_value ?? -1, align: 'right' },
    { key: 'vs', label: 'Vs forecast', render: (r) => r.vs_predicted_pct != null ? <span className={cn('font-bold tabular-nums', r.vs_predicted_pct >= 0 ? 'text-[var(--good)]' : 'text-[#e5484d]')}>{r.vs_predicted_pct >= 0 ? '+' : ''}{fmtPct(r.vs_predicted_pct)}</span> : null, sort: (r) => r.vs_predicted_pct ?? -999, align: 'right' },
    { key: 'res', label: '', render: (r) => r.result ? <span className={cn('whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold', RESULT[r.result].tone)}>{RESULT[r.result].label}</span> : null },
  ]

  return (
    <div className="grid gap-6">
      {head}
      <header className="grid gap-2">
        <h1 className="disp text-[32px] font-extrabold leading-tight sm:text-[40px]">How the plan did</h1>
        <p className="max-w-[62ch] text-[15px] text-[var(--mute)]">Each posted post against the range we forecast from your own posts. Results update as the numbers come in.</p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Posted" value={`${d.posted}`} sub={`of ${d.planned} planned`} />
        <Stat label="On or above forecast" value={scored.length ? `${d.on_or_above_forecast} of ${scored.length}` : 'Not yet'} sub={scored.length ? `${Math.round((d.on_or_above_forecast / scored.length) * 100)}% of posts with a result` : 'Shows once a post has numbers'} lime />
        <Stat label="Total against forecast" value={vs != null ? `${vs >= 0 ? '+' : ''}${vs}%` : 'Not yet'} sub={d.totals.actual != null ? `${fmtNum(d.totals.actual)} against ${fmtNum(d.totals.predicted || 0)} forecast` : 'Shows once a post has numbers'} />
      </div>

      {rows.length === 0 ? (
        <div className="card grid gap-2 p-8"><b className="text-[18px]">Nothing posted from this plan yet</b><p className="text-[14px] text-[var(--mute)]">When a planned post goes live on your account, it appears here with its result against the forecast.</p></div>
      ) : (
        <>
          <Block title="Result against forecast" line={`The bar is the forecast range, the dot is what the post did.${charted.length < rows.length ? " Stories have no forecast, so they sit in the table only." : ""}`}>
            <div className="grid gap-2.5">
              {charted.map((r) => (
                <button key={r.id} type="button" onClick={() => r.shortcode && router.push(`/intelligence/post/${r.shortcode}`)} className="grid grid-cols-[minmax(0,1fr)] items-center gap-1.5 rounded-xl px-2 py-1.5 text-left hover:bg-[var(--stage)] sm:grid-cols-[220px_minmax(0,1fr)_70px] sm:gap-4">
                  <span className="flex min-w-0 items-center gap-2 text-[13px]"><FormatDot type={r.type} /><b className="truncate">{r.title}</b></span>
                  <span className="relative h-5">
                    <span className="absolute inset-x-0 top-1/2 h-px bg-[var(--line)]" />
                    {r.predicted && <span className="absolute top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-[var(--ink)]/20" style={{ left: `${(r.predicted.low / max) * 100}%`, width: `${Math.max(1, ((r.predicted.high - r.predicted.low) / max) * 100)}%` }} />}
                    {r.actual_value != null && <span className={cn('absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[var(--bg)]', r.result === 'below' ? 'bg-[#e5484d]' : r.result === 'above' ? 'bg-[var(--lime)] ring-[var(--ink)]' : 'bg-[var(--ink)]')} style={{ left: `${(r.actual_value / max) * 100}%` }} />}
                  </span>
                  <span className="text-right text-[12px] font-bold tabular-nums">{r.actual_value != null ? fmtNum(r.actual_value) : ''}</span>
                </button>
              ))}
            </div>
          </Block>
          <Block title="Every posted post" line="Tap a row for the post's deep dive.">
            <SortTable rows={rows} cols={cols} rowKey={(r) => r.id} onRow={(r) => r.shortcode && router.push(`/intelligence/post/${r.shortcode}`)} initial={{ key: 'date', dir: -1 }} />
          </Block>
        </>
      )}
    </div>
  )
}

function Stat({ label, value, sub, lime }: { label: string; value: string; sub: string; lime?: boolean }) {
  return (
    <div className={cn('grid gap-1 rounded-[22px] p-5', lime ? 'bg-[var(--lime)] text-[#111]' : 'card')}>
      <span className={cn('text-[13px] font-semibold', lime ? 'text-[#111]/70' : 'text-[var(--mute)]')}>{label}</span>
      <b className="disp text-[34px] font-extrabold leading-none tabular-nums">{value}</b>
      <span className={cn('text-[12px]', lime ? 'text-[#111]/70' : 'text-[var(--mute)]')}>{sub}</span>
    </div>
  )
}
