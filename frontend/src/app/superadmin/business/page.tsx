'use client'

/** Business: the pipeline, what closed, what was invoiced and collected. Leadership only. */

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AuthGuard } from '@/components/AuthGuard'
import { SuperadminLayout } from '@/components/layouts/SuperadminLayout'
import { Skeleton } from '@/components/ui/skeleton'
import { Aed, MiniBar, PageHead, Panel, Row, Stat, StatGrid } from '@/components/console/primitives'
import { ReadState } from '@/components/console/surfaces'
import { useAdminAccess } from '@/hooks/useAdminAccess'
import { consoleHomesApi, type Business } from '@/services/consoleHomesApi'

const money = (n: number | null | undefined) =>
  n == null ? '-' : <Aed>{Math.round(n).toLocaleString('en-US')}</Aed>

export default function BusinessPage() {
  return (
    <AuthGuard requireAuth>
      <SuperadminLayout><BusinessHome /></SuperadminLayout>
    </AuthGuard>
  )
}

function BusinessHome() {
  const router = useRouter()
  const { canSeeMargin, loading } = useAdminAccess()
  const [d, setD] = useState<Business | null>(null)
  const [failed, setFailed] = useState(false)
  const load = useCallback(async () => {
    setFailed(false)
    try { setD(await consoleHomesApi.business()) } catch { setFailed(true) }
  }, [])
  useEffect(() => { if (canSeeMargin) load() }, [canSeeMargin, load])

  if (!loading && !canSeeMargin) {
    return <div className="p-ds-4 text-sm text-muted-foreground">This screen is for leadership.</div>
  }
  const top = Math.max(1, ...(d?.pipeline ?? []).map(p => p.value_aed ?? 0))

  return (
    <div className="mx-auto w-full max-w-5xl space-y-ds-5 p-ds-3 md:p-ds-4">
      <PageHead title="Business" sub="The pipeline, what closed in the last 90 days, and what came in." />
      <ReadState failed={failed} loading={d === null} empty={false} what="the business figures" onRetry={load}
        skeleton={<Skeleton className="h-64 w-full rounded-ds-xl" />}>
        {d && (
          <div className="space-y-ds-5">
            <StatGrid>
              <Stat label="Open pipeline" value={money(d.open_value_aed)} hint={`${d.open_deals} open deals`} onClick={() => router.push('/work/sales')} />
              <Stat label="Won, last 90 days" value={money(d.last_90_days.won_value_aed)} hint={`${d.last_90_days.won} won, ${d.last_90_days.lost} lost`} tone="good" />
              <Stat label="Collected this month" value={money(d.this_month.collected_aed)} hint={<>Invoiced this month {money(d.this_month.invoiced_aed)}</>} />
              <Stat label="Clients owe" value={money(d.outstanding_aed)} hint={<>Overdue {money(d.overdue_aed)}</>}
                tone={(d.overdue_aed ?? 0) > 0 ? 'warn' : 'neutral'} onClick={() => router.push('/work/receivables')} />
            </StatGrid>

            <Panel title="Pipeline by stage" description="Open deals only. Deals with no budget are counted, not valued." flush>
              {d.pipeline.map(p => (
                <Row key={p.stage} title={p.label}
                  meta={`${p.deals} deals${p.without_a_budget ? `, ${p.without_a_budget} without a budget` : ''}`}
                  right={<div className="flex w-56 items-center gap-3"><div className="flex-1"><MiniBar value={p.value_aed ?? 0} max={top} /></div>
                    <span className="text-[13px] tabular-nums">{money(p.value_aed)}</span></div>} />
              ))}
            </Panel>

            <Panel title="Proposals, last 90 days" flush>
              <Row title="Sent to clients" right={<span className="tabular-nums">{d.last_90_days.proposals_sent}</span>} />
              <Row title="Confirmed" right={<span className="tabular-nums">{d.last_90_days.proposals_confirmed}</span>} />
              <Row title="Confirmed value" right={money(d.last_90_days.confirmed_value_aed)} />
              <Row title="Invoiced" right={money(d.last_90_days.invoiced_aed)} />
            </Panel>

            {d.recent_wins.length > 0 && (
              <Panel title="Recent wins" flush>
                {d.recent_wins.map((w, i) => (
                  <Row key={i} tone="good" title={w.brand} meta={w.title} right={money(w.value_aed)} />
                ))}
              </Panel>
            )}
          </div>
        )}
      </ReadState>
    </div>
  )
}
