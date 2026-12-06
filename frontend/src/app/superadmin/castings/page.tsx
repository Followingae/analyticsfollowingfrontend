'use client'

/** Castings: every WhatsApp open call and who answered it. Read only; the work happens on the roster. */

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { AuthGuard } from '@/components/AuthGuard'
import { SuperadminLayout } from '@/components/layouts/SuperadminLayout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHead, Panel, Row, Stat, StatGrid, type Tone } from '@/components/console/primitives'
import { ReadState } from '@/components/console/surfaces'
import { consoleHomesApi, type Casting } from '@/services/consoleHomesApi'
import { openCallsApi, type Applicant } from '@/services/openCallsApi'

const STATUS_TONE: Record<Casting['status'], Tone> = { live: 'good', draft: 'neutral', closed: 'neutral' }
const REVIEW: Record<string, string> = { shortlisted: 'Shortlisted', approved: 'Approved', passed: 'Passed' }
const ago = (at: string | null) => {
  if (!at) return 'no replies yet'
  const h = Math.round((Date.now() - new Date(at).getTime()) / 36e5)
  return h < 1 ? 'just now' : h < 48 ? `${h}h ago` : `${Math.round(h / 24)} days ago`
}

export default function CastingsPage() {
  return (
    <AuthGuard requireAuth>
      <SuperadminLayout><Castings /></SuperadminLayout>
    </AuthGuard>
  )
}

function Castings() {
  const [rows, setRows] = useState<Casting[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState<string | null>(null)

  const load = useCallback(async () => {
    setFailed(false)
    try { setRows((await consoleHomesApi.castings()).castings) } catch { setFailed(true) }
  }, [])
  useEffect(() => { load() }, [load])

  const live = (rows ?? []).filter(r => r.status === 'live')
  const sum = (k: 'applicants' | 'with_team' | 'talking') => live.reduce((s, r) => s + r[k], 0)

  return (
    <div className="mx-auto w-full max-w-5xl space-y-ds-5 p-ds-3 md:p-ds-4">
      <PageHead title="Castings" sub="Every brand's WhatsApp casting, who answered, and who is waiting on us." />
      {rows && (
        <StatGrid>
          <Stat label="Live castings" value={live.length} />
          <Stat label="Applicants on live castings" value={sum('applicants')} />
          <Stat label="Still talking to the agent" value={sum('talking')} />
          <Stat label="Waiting on the team" value={sum('with_team')} tone={sum('with_team') ? 'warn' : 'neutral'} />
        </StatGrid>
      )}
      <ReadState failed={failed} loading={rows === null} empty={(rows ?? []).length === 0} what="the castings"
        onRetry={load} nothing={<Panel title="No castings"><p className="text-sm text-muted-foreground">No open call has been made from a client list yet.</p></Panel>}
        skeleton={<Skeleton className="h-64 w-full rounded-ds-xl" />}>
        <Panel title="Castings" description="Open one to see its applicants. Shortlisting and approving happen on the client list." flush>
          {(rows ?? []).map(r => (
            <div key={r.id}>
              <Row tone={STATUS_TONE[r.status]}
                title={<>{r.title} <span className="text-muted-foreground">· {r.status}</span></>}
                meta={[r.list_name, r.location, r.dates, `last reply ${ago(r.last_activity)}`].filter(Boolean).join(' · ')}
                right={<span className="text-[12.5px] tabular-nums text-muted-foreground">
                  {r.applicants} applied{r.with_team ? ` · ${r.with_team} for the team` : ''}</span>}
                onClick={() => setOpen(open === r.id ? null : r.id)}
                actions={<Button asChild variant="ghost" size="sm"><Link href={`/work/areas/${r.list_id}`}>Roster<ArrowUpRight className="ml-1 h-3.5 w-3.5" /></Link></Button>} />
              {open === r.id && <Applicants id={r.id} />}
            </div>
          ))}
        </Panel>
      </ReadState>
    </div>
  )
}

function Applicants({ id }: { id: string }) {
  const [list, setList] = useState<Applicant[] | null>(null)
  const [failed, setFailed] = useState(false)
  const load = useCallback(async () => {
    setFailed(false)
    try { setList((await openCallsApi.applicants(id)).data.applicants) } catch { setFailed(true) }
  }, [id])
  useEffect(() => { load() }, [load])

  return (
    <div className="mx-6 mb-3 rounded-ds-lg bg-black/[0.025] py-1 dark:bg-white/[0.04]">
      <ReadState failed={failed} loading={list === null} empty={(list ?? []).length === 0} what="the applicants"
        onRetry={load} nothing={<p className="px-4 py-3 text-sm text-muted-foreground">Nobody has answered yet.</p>}
        skeleton={<Skeleton className="m-3 h-16 rounded-ds-lg" />}>
        {(list ?? []).map(a => (
          <Row key={a.id} tone={a.review === 'approved' ? 'good' : a.fit === 'screened_out' ? 'neutral' : 'info'}
            title={a.handle ? `@${a.handle}` : a.name || 'Not given yet'}
            meta={[a.name, a.followers ? `${a.followers.toLocaleString()} followers` : null, a.slot, a.state].filter(Boolean).join(' · ')}
            right={a.review ? <Badge variant="secondary">{REVIEW[a.review]}</Badge> : undefined} />
        ))}
      </ReadState>
    </div>
  )
}
