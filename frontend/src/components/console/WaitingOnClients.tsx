'use client'

/** Content sent for review that a client has not answered: the chase list. */

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowUpRight, Hourglass } from 'lucide-react'
import { RoundButton } from '@/components/console/primitives'
import { Age, ReadState, SectionHead } from '@/components/console/surfaces'
import { RemindClientButton } from '@/components/content/RemindClientButton'
import { contentAdminApi, type WaitingOnClient } from '@/services/contentDeliveryApi'

export function WaitingOnClients() {
  const router = useRouter()
  const [rows, setRows] = useState<WaitingOnClient[]>([])
  const [canRemind, setCanRemind] = useState(false)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setFailed(false)
    try {
      const r = await contentAdminApi.waitingOnClients()
      setRows(r?.items ?? [])
      setCanRemind(!!r?.can_remind)
    } catch {
      setFailed(true)
      setRows([])
    } finally { setLoading(false) }
  }, [])
  useEffect(() => { void load() }, [load])

  if (!loading && !failed && rows.length === 0) return null

  return (
    <section>
      <SectionHead
        icon={Hourglass}
        title="Waiting on clients"
        count={rows.length}
        note="Content sent for review that the client has not answered, longest first"
      />
      <ReadState failed={failed} loading={loading} empty={rows.length === 0} what="the content waiting on clients" onRetry={load}>
        <div className="-mx-ds-2 space-y-ds-1">
          {rows.map(r => (
            <div key={r.campaign_id} className="flex items-center gap-3 rounded-ds-md px-ds-2 py-ds-2 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{r.client || 'Client'}</p>
                <p className="truncate text-ds-caption text-muted-foreground">
                  {r.campaign} · {r.pieces} piece{r.pieces === 1 ? '' : 's'} from {r.creators} creator{r.creators === 1 ? '' : 's'}
                  {r.last_emailed_at ? ` · last emailed ${new Date(r.last_emailed_at).toLocaleDateString()}` : ' · not emailed yet'}
                </p>
              </div>
              <Age days={r.days_waiting} />
              {canRemind && <RemindClientButton campaignId={r.campaign_id} onSent={load} />}
              <RoundButton
                icon={ArrowUpRight}
                label={`Open the content for ${r.campaign}`}
                onClick={() => router.push(`/work/campaigns/${r.campaign_id}/content`)}
              />
            </div>
          ))}
        </div>
      </ReadState>
    </section>
  )
}
