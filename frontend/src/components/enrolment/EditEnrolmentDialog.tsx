"use client"

/**
 * Edit an enrolment link before the creator signs. Once signed, the server refuses: a signed
 * agreement is frozen. Only the fields that changed are sent, so talent can fix wording
 * without touching the fee (which only leadership may move).
 */

import { useEffect, useState } from "react"
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { enrolmentApi } from "@/services/enrolmentApi"

type Rec = Record<string, unknown>
const s = (v: unknown) => (v == null ? "" : String(v))

export function EditEnrolmentDialog({
  open, onOpenChange, link, onSaved,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  link: Rec
  onSaved?: () => void
}) {
  const feeVisible = link.fee_aed_cents != null
  const initial = () => ({
    brand: s(link.brand_display_name),
    job: s(link.campaign_display_name),
    deliverables: s(link.deliverables_summary),
    fee: feeVisible ? String(Number(link.fee_aed_cents) / 100) : "",
    submitBy: s(link.submit_by).slice(0, 10),
    usage: s(link.usage_terms),
    agreement: s(link.agreement_body),
  })
  const [f, setF] = useState(initial)
  const [saving, setSaving] = useState(false)

  useEffect(() => { if (open) setF(initial()) }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k: keyof ReturnType<typeof initial>) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value })

  const save = async () => {
    const was = initial()
    const body: Rec = {}
    if (f.brand !== was.brand) body.brand_display_name = f.brand.trim()
    if (f.job !== was.job) body.campaign_display_name = f.job.trim() || null
    if (f.deliverables !== was.deliverables) body.deliverables_summary = f.deliverables.trim() || null
    if (f.submitBy !== was.submitBy) body.submit_by = f.submitBy || null
    if (f.usage !== was.usage) body.usage_terms = f.usage.trim() || null
    if (f.agreement !== was.agreement) body.agreement_body = f.agreement
    if (feeVisible && f.fee !== was.fee) {
      const cents = Math.round(parseFloat(f.fee) * 100)
      if (!Number.isFinite(cents) || cents < 0) { toast.error("The fee is not a number."); return }
      body.fee_aed_cents = cents
    }
    if (Object.keys(body).length === 0) { onOpenChange(false); return }
    setSaving(true)
    try {
      await enrolmentApi.edit(s(link.id), body)
      toast.success("Link updated. The creator sees the new version when they open it.")
      onOpenChange(false)
      onSaved?.()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save the changes.")
    } finally { setSaving(false) }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[620px]">
        <DialogHeader>
          <DialogTitle>Edit link</DialogTitle>
          <DialogDescription>
            Changes apply to the same link. Once the creator signs, nothing here can change.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ed-brand">Brand they see</Label>
              <Input id="ed-brand" value={f.brand} onChange={set("brand")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ed-job">Job name</Label>
              <Input id="ed-job" value={f.job} onChange={set("job")} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ed-dels">What they are doing</Label>
            <Input id="ed-dels" value={f.deliverables} onChange={set("deliverables")} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {feeVisible && (
              <div className="space-y-1.5">
                <Label htmlFor="ed-fee">We pay them (AED)</Label>
                <Input id="ed-fee" value={f.fee} onChange={set("fee")} inputMode="decimal" className="tabular-nums" />
                <p className="text-[11px] text-muted-foreground">Leadership only. Instalments are re-split.</p>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="ed-due">Live by</Label>
              <Input id="ed-due" type="date" value={f.submitBy} onChange={set("submitBy")} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ed-usage">Usage rights</Label>
            <Input id="ed-usage" value={f.usage} onChange={set("usage")} />
          </div>
          {feeVisible && (
            <div className="space-y-1.5">
              <Label htmlFor="ed-agreement">The agreement text</Label>
              <Textarea id="ed-agreement" value={f.agreement} onChange={set("agreement")}
                className="min-h-[240px] font-mono text-xs" />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={save} disabled={saving || !f.brand.trim()}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
