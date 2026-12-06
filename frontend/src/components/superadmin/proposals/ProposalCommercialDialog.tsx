'use client'

/**
 * Proposal Commercial: fit the roster to a budget, then lock it for the client.
 * The fit keeps booked creators, then recommended ones, then the rest in roster order,
 * skipping anyone who would go over. Applying it marks the fit as recommended; nothing is
 * sent to anyone. Locking opens the existing confirm-on-their-behalf screen.
 */

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Lock } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { useConfirm } from '@/components/console/confirm'
import { Aed } from '@/components/console/primitives'
import { adminProposalApi, type AdminProposalInfluencer } from '@/services/adminProposalMasterApi'
import { sellFor } from '@/components/proposals/proposal-utils'

const n0 = (n: number) => Math.round(n).toLocaleString('en-US')

export function ProposalCommercialDialog({ proposalId, open, onOpenChange, influencers, budget, onChanged }: {
  proposalId: string
  open: boolean
  onOpenChange: (o: boolean) => void
  influencers: AdminProposalInfluencer[]
  budget: number | null
  onChanged: () => void
}) {
  const confirm = useConfirm()
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const target = Number((typed || String(budget ?? '')).replace(/[^0-9.]/g, '')) || 0

  const fit = useMemo(() => {
    const rows = influencers.map(i => ({ i, sell: sellFor(i) }))
    const order = [
      ...rows.filter(r => r.i.locked),
      ...rows.filter(r => !r.i.locked && r.i.recommended),
      ...rows.filter(r => !r.i.locked && !r.i.recommended),
    ]
    let total = 0
    const inFit: typeof rows = []
    const out: typeof rows = []
    for (const r of order) {
      if (r.i.locked) { total += r.sell; inFit.push(r); continue }
      if (r.sell > 0 && total + r.sell <= target) { total += r.sell; inFit.push(r) } else out.push(r)
    }
    return { inFit, out, total }
  }, [influencers, target])

  const toRecommend = fit.inFit.filter(r => !r.i.locked && !r.i.recommended)
  const toDrop = influencers.filter(i => !i.locked && i.recommended && !fit.inFit.some(r => r.i.id === i.id))

  const apply = async () => {
    const ok = await confirm({
      kind: 'routine', title: 'Recommend the creators that fit',
      body: `${toRecommend.length} become recommended${toDrop.length ? ` and ${toDrop.length} stop being recommended` : ''}. The client sees the recommended mark on the proposal; no message is sent.`,
      confirmLabel: 'Apply the fit',
    })
    if (!ok) return
    setBusy(true)
    try {
      for (const r of toRecommend) await adminProposalApi.setRecommended(proposalId, r.i.id, { recommended: true })
      for (const i of toDrop) await adminProposalApi.setRecommended(proposalId, i.id, { recommended: false })
      toast.success('The fit is applied')
      onChanged()
    } catch (e) { toast.error((e as Error).message) }
    setBusy(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Commercial</DialogTitle>
          <DialogDescription>Fit the roster to a budget at sell price, then lock it for the client.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Budget</Label>
            <Input inputMode="numeric" placeholder={budget ? n0(budget) : 'Type a budget'} value={typed}
              onChange={e => setTyped(e.target.value)} />
          </div>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div><div className="text-muted-foreground">Fits</div><div className="text-lg font-semibold tabular-nums">{fit.inFit.length}</div></div>
            <div><div className="text-muted-foreground">Total</div><div className="text-lg font-semibold tabular-nums"><Aed>{n0(fit.total)}</Aed></div></div>
            <div><div className="text-muted-foreground">Left</div><div className="text-lg font-semibold tabular-nums"><Aed>{n0(Math.max(0, target - fit.total))}</Aed></div></div>
          </div>
          <div className="max-h-64 overflow-y-auto rounded-ds-lg border">
            {fit.inFit.map(r => (
              <div key={r.i.id} className="flex items-center justify-between px-3 py-1.5 text-sm">
                <span>@{r.i.username || 'creator'}{r.i.locked ? <span className="text-muted-foreground"> · booked</span> : r.i.recommended ? <span className="text-muted-foreground"> · recommended</span> : null}</span>
                <span className="tabular-nums"><Aed>{n0(r.sell)}</Aed></span>
              </div>
            ))}
            {fit.out.length > 0 && <div className="border-t px-3 py-1.5 text-[12.5px] text-muted-foreground">{fit.out.length} do not fit or have no sell price</div>}
          </div>
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          <Button asChild variant="outline"><Link href={`/work/proposals/${proposalId}/confirm`}><Lock className="mr-1.5 h-4 w-4" />Lock for the client</Link></Button>
          <Button disabled={busy || target <= 0 || (toRecommend.length === 0 && toDrop.length === 0)} onClick={apply}>
            {busy ? 'Applying...' : 'Recommend the fit'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
