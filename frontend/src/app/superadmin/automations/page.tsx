'use client'

/** Messages > Automations: CampaignManager's switches, template checks and its queue, with a send now. */

import { useCallback, useEffect, useState } from 'react'
import { Send } from 'lucide-react'
import { toast } from 'sonner'
import { AuthGuard } from '@/components/AuthGuard'
import { SuperadminLayout } from '@/components/layouts/SuperadminLayout'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHead, Panel, Row, Stat, StatGrid } from '@/components/console/primitives'
import { ReadState } from '@/components/console/surfaces'
import { useConfirm } from '@/components/console/confirm'
import { useAdminAccess } from '@/hooks/useAdminAccess'
import { consoleToolsApi, type AgentQueue, type QueueItem } from '@/services/consoleHomesApi'

const who = (q: QueueItem) => q.name || (q.handle ? `@${q.handle}` : 'A creator')
const what = (k: string) => (k === 'visit' ? 'Visit confirmation' : k === 'welcome' ? 'Campaign welcome' : k)

export default function AutomationsPage() {
  return (
    <AuthGuard requireAuth>
      <SuperadminLayout><Automations /></SuperadminLayout>
    </AuthGuard>
  )
}

function Automations() {
  const confirm = useConfirm()
  const { canSeeMargin, loading } = useAdminAccess()
  const [q, setQ] = useState<AgentQueue | null>(null)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const load = useCallback(async () => {
    setFailed(false)
    try { setQ(await consoleToolsApi.agentQueue()) } catch { setFailed(true) }
  }, [])
  useEffect(() => { if (canSeeMargin) load() }, [canSeeMargin, load])

  if (!loading && !canSeeMargin) {
    return <div className="p-ds-4 text-sm text-muted-foreground">This screen is for leadership.</div>
  }

  const sendNow = async () => {
    if (!q || q.sendable.length === 0) return
    const ok = await confirm({
      kind: 'outbound', channel: 'whatsapp',
      title: `Send ${q.sendable.length} WhatsApp ${q.sendable.length === 1 ? 'message' : 'messages'} now`,
      subtitle: 'CampaignManager would send these on its next turn anyway; this sends them now.',
      preview: <p className="text-sm text-muted-foreground">Each creator gets the approved template for their campaign: a visit confirmation with their slot, or the campaign welcome.</p>,
      recipients: q.sendable.map(x => ({ name: who(x), detail: `${what(x.kind)} · ${x.campaign}${x.when_label ? ` · ${x.when_label}` : ''}` })),
      consequence: 'The messages go to these creators on WhatsApp straight away.',
      confirmLabel: 'Send now',
    })
    if (!ok) return
    setBusy(true)
    try {
      const r = await consoleToolsApi.sendQueued(q.sendable.map(x => x.id))
      toast.success(`${r.sent} sent`)
    } catch (e) { toast.error((e as Error).message) }
    setBusy(false)
    load()
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-ds-5 p-ds-3 md:p-ds-4">
      <PageHead title="Automations" sub="CampaignManager, the WhatsApp agent for approved creators: is it on, are its templates approved, and what is waiting to go."
        action={q && q.sendable.length > 0 && q.enabled && q.awake ? (
          <Button size="sm" disabled={busy} onClick={sendNow}><Send className="mr-1.5 h-4 w-4" />Send queued now</Button>
        ) : undefined} />
      <ReadState failed={failed} loading={q === null} empty={false} what="CampaignManager" onRetry={load}
        skeleton={<Skeleton className="h-48 w-full rounded-ds-xl" />}>
        {q && (
          <div className="space-y-ds-5">
            <StatGrid>
              <Stat label="CampaignManager" value={q.enabled ? 'On' : 'Off'} tone={q.enabled ? 'good' : 'warn'} />
              <Stat label="Sending hours" value={q.awake ? 'Now' : 'Not now'} hint="It sends in the daytime, Dubai time." />
              <Stat label="Visit template" value={q.templates.visit ? 'Approved' : 'Not ready'} tone={q.templates.visit ? 'good' : 'bad'} />
              <Stat label="Welcome template" value={q.templates.welcome ? 'Approved' : 'Not ready'} tone={q.templates.welcome ? 'good' : 'bad'} />
            </StatGrid>
            <Panel title={`Waiting to go (${q.sendable.length})`} description="These go on the agent's next turn, every two minutes in sending hours." flush>
              {q.sendable.length === 0 ? <p className="px-6 py-4 text-sm text-muted-foreground">Nothing is waiting.</p>
                : q.sendable.map(x => <Row key={x.id} tone="info" title={who(x)} meta={`${what(x.kind)} · ${x.campaign}${x.when_label ? ` · ${x.when_label}` : ''}`} />)}
            </Panel>
            {q.held.length > 0 && (
              <Panel title={`Held (${q.held.length})`} description="Their campaign is paused, or the template they need is not approved yet." flush>
                {q.held.map(x => <Row key={x.id} tone="warn" title={who(x)} meta={`${what(x.kind)} · ${x.campaign}`} />)}
              </Panel>
            )}
          </div>
        )}
      </ReadState>
    </div>
  )
}
