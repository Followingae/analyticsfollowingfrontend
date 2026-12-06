'use client'

/**
 * Onboard many partner leads at once. Each gets a merchant account and the welcome email,
 * so the confirm lists every business and address first. One at a time, so one failure
 * stops nothing else and is reported by name.
 */

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useConfirm } from '@/components/console/confirm'
import { categoryFromBusinessType, merchantAdminApi } from '@/services/merchantAdminApi'
import type { PartnerLead } from '@/services/partnerLeadsApi'

/** Only a lead with an email, not lost and not already on the platform can be picked. */
export const canBulkOnboard = (l: PartnerLead) => !!l.email && !l.merchant_id && l.status !== 'lost'

export function BulkOnboardBar({ picked, onClear, onDone }: {
  picked: PartnerLead[]; onClear: () => void; onDone: (ids: string[]) => void
}) {
  const confirm = useConfirm()
  const [busy, setBusy] = useState(false)
  if (picked.length === 0) return null

  const run = async () => {
    const ok = await confirm({
      kind: 'outbound', channel: 'email',
      title: `Onboard ${picked.length} ${picked.length === 1 ? 'merchant' : 'merchants'}`,
      subtitle: 'Each gets a merchant trial account and the welcome email with their set-password link.',
      preview: <p className="text-sm text-muted-foreground">The standard merchant welcome email, one per business, to the address on their application.</p>,
      recipients: picked.map(l => ({
        name: l.business_name || 'Unnamed business',
        detail: `${l.email} · ${categoryFromBusinessType(l.business_type) || 'Other'}`,
      })),
      consequence: 'Accounts are created and the welcome emails go now.',
      confirmLabel: `Onboard and email ${picked.length}`,
    })
    if (!ok) return
    setBusy(true)
    const done: string[] = []
    const failed: string[] = []
    for (const l of picked) {
      try {
        await merchantAdminApi.onboard({
          email: l.email!, business_name: l.business_name || l.email!,
          category: categoryFromBusinessType(l.business_type) || 'Other',
          contact_name: l.contact_name || undefined, phone: l.phone || undefined,
          partner_lead_id: l.id, send_email: true,
        })
        done.push(l.id)
      } catch (e) {
        failed.push(`${l.business_name || l.email}: ${(e as Error).message}`)
      }
    }
    setBusy(false)
    onDone(done)
    if (done.length) toast.success(`${done.length} onboarded and emailed`)
    if (failed.length) toast.error(`${failed.length} did not go through`, { description: failed.join('\n') })
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-ds-lg bg-black/[0.035] px-4 py-2.5 dark:bg-white/[0.05]">
      <span className="text-sm">{picked.length} selected</span>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" disabled={busy} onClick={onClear}>Clear</Button>
        <Button size="sm" disabled={busy} onClick={run}>{busy ? 'Onboarding...' : 'Onboard selected'}</Button>
      </div>
    </div>
  )
}
