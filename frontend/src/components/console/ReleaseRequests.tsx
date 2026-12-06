'use client'

/** Release requests and venue no-show reports waiting on a founder. */

import { useCallback, useEffect, useState } from 'react'
import { Check, Loader2, LogOut, X } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CARD } from '@/components/console/primitives'
import { ReadState, SectionHead } from '@/components/console/surfaces'
import { useConfirm } from '@/components/console/confirm'
import { API_CONFIG, getAuthHeaders } from '@/config/api'
import { fetchWithAuth } from '@/utils/apiInterceptor'
import { cn } from '@/lib/utils'

interface ReleaseRequest {
  participant_id: string
  campaign_id: string
  campaign_name: string | null
  handle: string | null
  release_requested_at: string | null
  release_requested_by: string | null
  release_request_kind: string | null
  release_request_reason: string | null
  no_show_reported_at: string | null
  no_show_note: string | null
  visited_at: string | null
}

const KIND: Record<string, string> = {
  cancel: 'Cancel', decline: 'Decline', back_out: 'Backed out', no_show: 'No-show', timeout: 'Visit window passed',
}

const ago = (iso?: string | null) => {
  if (!iso) return ''
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)
  return d < 1 ? 'today' : `${d}d ago`
}

export function ReleaseRequests() {
  const confirm = useConfirm()
  const [rows, setRows] = useState<ReleaseRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setFailed(false)
    try {
      const res = await fetchWithAuth(`${API_CONFIG.BASE_URL}/api/v1/admin/fa/release-requests`)
      if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.detail || 'Could not load')
      const j = await res.json()
      setRows(j?.data ?? [])
    } catch {
      setFailed(true)
      setRows([])
    } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])

  const post = async (r: ReleaseRequest, path: string, ok: string) => {
    setBusy(r.participant_id)
    try {
      const res = await fetchWithAuth(
        `${API_CONFIG.BASE_URL}/api/v1/admin/fa/participants/${r.participant_id}/${path}`,
        { method: 'POST', headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' }, body: '{}' },
      )
      if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.detail || 'Something went wrong')
      toast.success(ok)
      load()
    } catch (e) {
      toast.error((e as Error).message)
    } finally { setBusy(null) }
  }

  const release = async (r: ReleaseRequest) => {
    const ok = await confirm({
      kind: 'destructive',
      title: `Release @${r.handle ?? 'creator'}`,
      body: <>{r.release_request_reason || r.no_show_note || 'No reason given.'}</>,
      losses: [{ label: `Their seat on ${r.campaign_name ?? 'the campaign'} is freed` }],
      confirmLabel: 'Release',
    })
    if (ok) post(r, 'release', 'Released')
  }

  const keep = (r: ReleaseRequest) =>
    post(r, r.release_requested_at ? 'release-request/dismiss' : 'no-show/dismiss', 'Kept on the campaign')

  return (
    <section className="space-y-3">
      <SectionHead
        icon={LogOut}
        title="Release requests"
        count={rows.length}
        note="Creators the team or a venue asked to take off a campaign. A founder decides."
      />
      <ReadState failed={failed} loading={loading} empty={rows.length === 0} what="the release requests" onRetry={load}>
        <div className="space-y-2">
          {rows.map((r) => {
            const reported = !r.release_requested_at && !!r.no_show_reported_at
            const kind = reported ? 'no_show' : (r.release_request_kind ?? 'cancel')
            return (
              <div key={r.participant_id} className={cn(CARD, 'flex items-start justify-between gap-3 p-4')}>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-ds-label font-semibold">@{r.handle ?? 'creator'}</span>
                    <Badge variant="outline">{KIND[kind] ?? kind}</Badge>
                    <Link href={`/work/fa/campaigns/${r.campaign_id}`} className="truncate text-ds-caption text-muted-foreground hover:underline">
                      {r.campaign_name ?? 'Campaign'}
                    </Link>
                  </div>
                  <p className="text-ds-caption text-muted-foreground">
                    {(r.release_request_reason || r.no_show_note) ?? ''}
                  </p>
                  <p className="text-ds-caption text-muted-foreground">
                    {reported ? 'Reported by the venue' : `Asked by ${r.release_requested_by ?? 'the team'}`}
                    {' · '}{ago(r.release_requested_at ?? r.no_show_reported_at)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button size="sm" disabled={busy === r.participant_id} onClick={() => release(r)}>
                    {busy === r.participant_id
                      ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      : <Check className="mr-1.5 h-3.5 w-3.5" />}
                    Release
                  </Button>
                  <Button variant="ghost" size="sm" disabled={busy === r.participant_id} onClick={() => keep(r)}>
                    <X className="mr-1.5 h-3.5 w-3.5" />
                    Keep
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      </ReadState>
    </section>
  )
}
