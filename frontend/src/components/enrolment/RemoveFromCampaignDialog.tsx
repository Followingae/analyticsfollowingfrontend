"use client"

/**
 * Remove from campaign. One action that voids a signed agreement (or retracts an unsigned
 * link), drops them from the campaign, frees their place on the proposal and cancels unpaid
 * payments. Leadership only, and always with a reason.
 *
 * The dialog reads what will happen BEFORE anyone presses it, and if something blocks it
 * (a payment already made, content already in) it says what, plainly, and offers no button.
 */

import { useEffect, useState } from "react"
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { AlertTriangle, Loader2, UserMinus } from "lucide-react"
import { toast } from "sonner"
import { enrolmentApi, type ApiError, type VoidPreview, type VoidTarget } from "@/services/enrolmentApi"

export function RemoveFromCampaignDialog({
  target, onDone, trigger = "button", className,
}: {
  target: VoidTarget
  onDone?: () => void
  trigger?: "button" | "link"
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const [plan, setPlan] = useState<VoidPreview | null>(null)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [blockers, setBlockers] = useState<string[]>([])
  const [reason, setReason] = useState("")
  const [busy, setBusy] = useState(false)

  const key = "linkId" in target ? target.linkId : target.campaignCreatorId
  useEffect(() => {
    if (!open) return
    setPlan(null); setErr(null); setBlockers([]); setReason(""); setLoading(true)
    enrolmentApi.voidPreview(target)
      .then((p) => { setPlan(p); setBlockers(p.blockers || []) })
      .catch((e: ApiError) => setErr(e.message))
      .finally(() => setLoading(false))
  }, [open, key]) // eslint-disable-line react-hooks/exhaustive-deps

  const confirm = async () => {
    setBusy(true)
    try {
      await enrolmentApi.voidRemove(target, reason.trim())
      toast.success("Removed from the campaign.")
      setOpen(false)
      onDone?.()
    } catch (e) {
      const ae = e as ApiError
      if (ae.blockers?.length) setBlockers(ae.blockers)
      else toast.error(ae.message || "Could not remove them.")
    } finally { setBusy(false) }
  }

  const who = plan?.creator?.handle ? `@${String(plan.creator.handle).replace(/^@/, "")}` : "this creator"
  const steps: string[] = []
  if (plan) {
    const a = plan.agreement
    if (a?.action === "void") steps.push("Their signed agreement is voided. The signature is kept and the PDF is stamped VOID.")
    if (a?.action === "retract") steps.push("Their unsigned link is retracted, so it stops working.")
    if (plan.campaign && !plan.campaign.already_dropped)
      steps.push(`They are marked dropped on ${plan.campaign.campaign_name || "the campaign"}, with this reason on their record.`)
    if (plan.campaign?.open_tasks_to_close)
      steps.push(`${plan.campaign.open_tasks_to_close} open deliverable${plan.campaign.open_tasks_to_close === 1 ? "" : "s"} in the app ${plan.campaign.open_tasks_to_close === 1 ? "is" : "are"} closed.`)
    if (plan.slot) {
      let line = `Their place on ${plan.slot.proposal_title || "the proposal"} is freed, so the client sees one more remaining.`
      if (plan.slot.agreement)
        line += ` Agreement usage goes from ${plan.slot.agreement.used} to ${plan.slot.agreement.used_after} of ${plan.slot.agreement.allowance}.`
      steps.push(line)
    }
    if (plan.visit) steps.push("Their booked visit slot is released.")
    if (plan.payments_to_cancel.length)
      steps.push(`Unpaid payment${plan.payments_to_cancel.length === 1 ? "" : "s"} cancelled: ${plan.payments_to_cancel.map((p) => p.amount).join(", ")}.`)
  }

  return (
    <>
      {trigger === "link" ? (
        <button type="button" onClick={() => setOpen(true)}
                className={className ?? "text-xs text-muted-foreground hover:text-foreground hover:underline"}>
          Remove from campaign
        </button>
      ) : (
        <Button variant="outline" size="sm" className={className ?? "gap-2"} onClick={() => setOpen(true)}>
          <UserMinus className="h-4 w-4" />Remove from campaign
        </Button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Remove {who} from the campaign</DialogTitle>
            <DialogDescription>
              Nothing is deleted. Their record stays, and we keep their profile for the next one.
            </DialogDescription>
          </DialogHeader>

          {loading && (
            <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />Checking what this touches
            </div>
          )}
          {err && <p className="text-sm text-destructive">{err}</p>}

          {plan && (
            <div className="space-y-4 text-sm">
              {blockers.length > 0 ? (
                <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                  <div className="mb-1.5 flex items-center gap-2 font-medium text-destructive">
                    <AlertTriangle className="h-4 w-4" />This cannot be done yet
                  </div>
                  <ul className="list-disc space-y-1 pl-5">
                    {blockers.map((b) => <li key={b}>{b}</li>)}
                  </ul>
                </div>
              ) : plan.nothing_to_do ? (
                <p className="text-muted-foreground">They are already off this campaign. There is nothing left to undo.</p>
              ) : (
                <>
                  <div>
                    <div className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">What happens</div>
                    <ul className="list-disc space-y-1 pl-5">{steps.map((s) => <li key={s}>{s}</li>)}</ul>
                  </div>
                  {plan.shipment && (
                    <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-amber-900">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span>{plan.shipment} This one is by hand.</span>
                    </div>
                  )}
                  <div>
                    <div className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">Who hears about it</div>
                    <ul className="space-y-1 text-muted-foreground">
                      {plan.emails.creator
                        ? <li>The creator, with the voided agreement attached{plan.emails.creator_cc.length ? `, copied to ${plan.emails.creator_cc.join(", ")}` : ""}. The reason is included.</li>
                        : <li>The creator is not emailed{plan.agreement?.action === "retract" ? " (nothing was signed)" : ""}.</li>}
                      <li>The team: {plan.emails.team.length ? plan.emails.team.join(", ") : "nobody found"}.</li>
                      <li>The client is not emailed.</li>
                    </ul>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="void-reason">Reason</Label>
                    <Textarea id="void-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)}
                              placeholder="Why they are coming off. It goes on their record and in the creator's email." />
                  </div>
                </>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)} disabled={busy}>Close</Button>
            {plan && !blockers.length && !plan.nothing_to_do && (
              <Button variant="destructive" onClick={confirm} disabled={busy || !reason.trim()}>
                {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Remove from campaign
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
