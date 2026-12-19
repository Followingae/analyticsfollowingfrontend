"use client"

/** Short of credits in the middle of a task: pick a top-up (or, without a plan, a plan) and pay, without leaving for Billing first. */
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, Loader2, Zap } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { formatCredits } from "@/utils/creditUtils"
import { ssApi } from "@/services/ssApi"
import { fetchPrices, money } from "@/services/pricesApi"
import { PLANS_URL, useNeedsPlan } from "@/hooks/useNeedsPlan"
import { PlanPicker } from "@/components/plans/PlanPicker"

interface InsufficientCreditsModalProps {
  isOpen: boolean
  onClose: () => void
  creditsRequired?: number
  creditsAvailable?: number
  creditsNeeded?: number
  actionName?: string
  message?: string
}

export function InsufficientCreditsModal({
  isOpen, onClose, creditsRequired = 0, creditsAvailable = 0, creditsNeeded = 0, actionName = "this", message,
}: InsufficientCreditsModalProps) {
  const router = useRouter()
  const noPlan = useNeedsPlan()
  const prices = useQuery({ queryKey: ["prices"], queryFn: fetchPrices, staleTime: 300_000, enabled: isOpen })
  const [buying, setBuying] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => { if (isOpen) { setBuying(null); setError(null) } }, [isOpen])

  const buy = async (key: string) => {
    setError(null); setBuying(key)
    try { window.location.href = (await ssApi.billing.topup(key)).url }
    catch (e) { setError(e instanceof Error ? e.message : "The payment page did not open. Please try again."); setBuying(null) }
  }
  const short = creditsNeeded || Math.max(0, creditsRequired - creditsAvailable)
  const go = (to: string) => { router.push(to); onClose() }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={noPlan ? "sm:max-w-4xl" : "sm:max-w-lg"}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5">
            <Zap className="h-5 w-5 text-primary" />
            {short > 0 ? `You need ${formatCredits(short)} more credits` : "You are out of credits"}
          </DialogTitle>
          <DialogDescription>
            {message || `${actionName === "this" ? "This" : actionName} costs ${formatCredits(creditsRequired)} credits. You have ${formatCredits(creditsAvailable)}.`}
          </DialogDescription>
        </DialogHeader>

        {noPlan ? <PlanPicker title={<p className="m-0 text-sm text-muted-foreground">Credits come with a plan.</p>} /> : prices.isError ? (
          <div className="rounded-xl border p-4 text-sm">The top-ups did not load.
            <Button className="mt-3 block" variant="outline" onClick={() => void prices.refetch()}>Try again</Button></div>
        ) : !prices.data ? (
          <div className="grid gap-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
        ) : (
          <div className="grid gap-2">
            {prices.data.topups.map((o) => (
              <button key={o.key} type="button" disabled={Boolean(buying)} onClick={() => void buy(o.key)}
                className="group flex items-center justify-between gap-4 rounded-xl border px-4 py-3.5 text-left transition-colors hover:border-primary/50 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <span className="font-medium tabular-nums">{formatCredits(o.credits)} credits</span>
                <span className="flex items-center gap-2 text-sm font-semibold tabular-nums">{money(o.price_aed)}
                  {buying === o.key ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}</span>
              </button>
            ))}
            <p className="text-xs text-muted-foreground">Plus {prices.data.vat_percent}% VAT. Credits last 12 months.</p>
          </div>
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

        <div className="flex justify-end gap-2 border-t pt-4">
          <Button variant="ghost" size="sm" onClick={onClose}>Not now</Button>
          <Button variant="outline" size="sm" onClick={() => go(PLANS_URL)}>See plans</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
