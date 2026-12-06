'use client'

/** Remind client: a person checks the review email and sends it now. Agency clients too. */

import { useState } from 'react'
import { Loader2, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useConfirm } from '@/components/console/confirm'
import { contentAdminApi } from '@/services/contentDeliveryApi'

export function RemindClientButton({
  campaignId, onSent, size = 'sm',
}: { campaignId: string; onSent?: () => void; size?: 'sm' | 'default' }) {
  const confirm = useConfirm()
  const [busy, setBusy] = useState(false)

  const remind = async () => {
    setBusy(true)
    try {
      const p = await contentAdminApi.clientEmailPreview(campaignId)
      if (!p.would_send) { toast.message(p.reason || 'Nothing is waiting on the client.'); return }
      if (p.can_remind === false) { toast.error('Only a superadmin can email the client.'); return }
      if (!p.recipients?.length) { toast.error('Nobody on the client side can be emailed for this campaign.'); return }
      const ok = await confirm({
        kind: 'outbound',
        title: 'Remind the client',
        subtitle: `${p.pieces ?? 0} piece${p.pieces === 1 ? '' : 's'} from ${p.creators ?? 0} creator${p.creators === 1 ? '' : 's'} waiting for their review`,
        channel: 'email',
        preview: (
          <iframe
            title={p.subject || 'Email preview'}
            srcDoc={p.html || ''}
            sandbox=""
            className="h-[360px] w-full rounded-ds-md border bg-white"
          />
        ),
        recipients: p.recipients.map((e) => ({ name: e })),
        consequence: 'It goes as soon as you press send.',
        confirmLabel: 'Send the reminder',
      })
      if (!ok) return
      const r = await contentAdminApi.remindClient(campaignId)
      if (r?.sent) {
        toast.success(`Reminder sent to ${r.sent} ${r.sent === 1 ? 'person' : 'people'}`)
        onSent?.()
      } else {
        toast.message(r?.skipped || 'Nothing was sent.')
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not send the reminder')
    } finally { setBusy(false) }
  }

  return (
    <Button variant="outline" size={size} onClick={remind} disabled={busy} className="gap-1.5">
      {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
      Remind client
    </Button>
  )
}
