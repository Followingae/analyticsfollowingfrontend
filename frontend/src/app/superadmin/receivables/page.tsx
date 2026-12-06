'use client'

/** Receivables: every client invoice not fully paid, most overdue first. Leadership only. Read only. */

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AuthGuard } from '@/components/AuthGuard'
import { SuperadminLayout } from '@/components/layouts/SuperadminLayout'
import { Skeleton } from '@/components/ui/skeleton'
import { Aed, PageHead, Panel, Row, Stat, StatGrid } from '@/components/console/primitives'
import { ReadState } from '@/components/console/surfaces'
import { useAdminAccess } from '@/hooks/useAdminAccess'
import { consoleHomesApi, type Receivables } from '@/services/consoleHomesApi'

const money = (n: number | null | undefined) =>
  n == null ? '-' : <Aed>{Math.round(n).toLocaleString('en-US')}</Aed>
const day = (d: string | null) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'no due date'

export default function ReceivablesPage() {
  return (
    <AuthGuard requireAuth>
      <SuperadminLayout><ReceivablesHome /></SuperadminLayout>
    </AuthGuard>
  )
}

function ReceivablesHome() {
  const router = useRouter()
  const { canSeeMargin, loading } = useAdminAccess()
  const [d, setD] = useState<Receivables | null>(null)
  const [failed, setFailed] = useState(false)
  const load = useCallback(async () => {
    setFailed(false)
    try { setD(await consoleHomesApi.receivables()) } catch { setFailed(true) }
  }, [])
  useEffect(() => { if (canSeeMargin) load() }, [canSeeMargin, load])

  if (!loading && !canSeeMargin) {
    return <div className="p-ds-4 text-sm text-muted-foreground">This screen is for leadership.</div>
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-ds-5 p-ds-3 md:p-ds-4">
      <PageHead title="Receivables" sub="What clients owe us, the most overdue first. Mark payments on the client's Commercial tab." />
      <ReadState failed={failed} loading={d === null} empty={false} what="what clients owe" onRetry={load}
        skeleton={<Skeleton className="h-64 w-full rounded-ds-xl" />}>
        {d && (
          <div className="space-y-ds-5">
            <StatGrid>
              <Stat label="Owed in total" value={money(d.total_owed_aed)} hint={`${d.invoices.length} invoices open`} />
              <Stat label="Not due yet" value={money(d.buckets.not_due + d.buckets.no_due_date)} />
              <Stat label="1 to 30 days late" value={money(d.buckets['1_30'])} tone={d.buckets['1_30'] ? 'warn' : 'neutral'} />
              <Stat label="Over 30 days late" value={money(d.buckets['31_60'] + d.buckets.over_60)}
                tone={d.buckets['31_60'] + d.buckets.over_60 ? 'bad' : 'neutral'} />
            </StatGrid>
            <Panel title="Open invoices" flush>
              {d.invoices.length === 0 ? (
                <p className="px-6 py-4 text-sm text-muted-foreground">Every invoice is paid.</p>
              ) : d.invoices.map(i => (
                <Row key={i.id}
                  tone={i.days_overdue > 30 ? 'bad' : i.days_overdue > 0 ? 'warn' : 'neutral'}
                  title={i.client}
                  meta={[i.campaign, i.label || i.invoice_type, i.status === 'partial' ? <>part paid {money(i.paid_aed)}</> : null,
                    i.days_overdue > 0 ? `${i.days_overdue} days late` : `due ${day(i.due_date)}`]
                    .filter(Boolean).map((x, k) => <span key={k}>{k > 0 ? ' · ' : ''}{x}</span>)}
                  right={<span className="text-[13.5px] font-medium tabular-nums">{money(i.owed_aed)}</span>}
                  onClick={() => router.push(`/work/clients/${i.team_id}`)} />
              ))}
            </Panel>
          </div>
        )}
      </ReadState>
    </div>
  )
}
