'use client'

/**
 * Start a sourcing round: the one form, wherever it is opened from.
 *
 * Deals had a two-field popup of its own ("Ask talent") that skipped the brief and the
 * founder. Deals, Rosters and the brand record all open this now (founder, 19 Dec 2026).
 * A founder's round opens at once; business development's goes to a founder first, and the
 * button says which of the two is about to happen.
 */
import * as React from 'react'
import { Building2, Loader2, Rocket, Send } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { BriefFields } from '@/components/console/BriefFields'
import { clientApi } from '@/services/clientManagementApi'
import { crmApi, type Deal } from '@/services/crmApi'
import type { AreaBrief } from '@/services/imdListsApi'
import { roundsApi, type SentRound } from '@/services/roundsApi'

export type RoundFor = { kind: 'deal' | 'team'; id: string; name: string }

/** A deal already says whether it is paid or barter, and what the client has. */
export function briefFromDeal(d: Deal): AreaBrief {
  const taken = d.rounds.map((r) => r.mode)
  const mode = taken.includes('cash') ? 'barter' : taken.includes('barter') ? 'cash'
    : d.model === 'barter' ? 'barter' : 'cash'
  return {
    comp_mode: mode,
    ...(mode === 'cash' && d.budget_aed ? { client_budget: Number(d.budget_aed) } : {}),
  }
}

export function StartRound({ open, onOpenChange, target, initial, initialDue, founder, onDone }: {
  open: boolean
  onOpenChange: (v: boolean) => void
  /** Known already when it is opened from a deal or a brand; asked for otherwise. */
  target?: RoundFor | null
  initial?: AreaBrief
  initialDue?: string | null
  founder: boolean
  onDone: (r: SentRound) => void
}) {
  const [picked, setPicked] = React.useState('')
  const [due, setDue] = React.useState((initialDue || '').slice(0, 10))
  const [brief, setBrief] = React.useState<AreaBrief>(initial || {})
  const [busy, setBusy] = React.useState(false)
  const [deals, setDeals] = React.useState<Deal[]>([])
  const [clients, setClients] = React.useState<{ id: string; name: string }[]>([])

  React.useEffect(() => {
    if (!open) return
    setPicked(''); setDue((initialDue || '').slice(0, 10)); setBrief(initial || {})
    if (target) return
    // Most brands we are selling to have no account yet, so the deals are offered as well.
    crmApi.board().then((b) => setDeals(b.stages.flatMap((s) => s.deals))).catch(() => setDeals([]))
    clientApi.list({ limit: 200, scope: 'all' })
      .then((r: any) => setClients(r?.data?.clients ?? r?.data ?? []))
      .catch(() => setClients([]))
    // Filled in when it opens, and the writer's own from then on.
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const onDeal = new Set(deals.map((d) => d.team_id).filter(Boolean))

  const pick = (v: string) => {
    setPicked(v)
    const d = v.startsWith('deal:') ? deals.find((x) => `deal:${x.id}` === v) : null
    if (d && Object.keys(brief).length === 0) setBrief(briefFromDeal(d))
  }

  const go = async () => {
    const [kind, id] = target ? [target.kind, target.id] : picked.split(':')
    if (!id) { toast.error('Pick the brand'); return }
    setBusy(true)
    try {
      const r = await roundsApi.send({
        [kind === 'deal' ? 'deal_id' : 'team_id']: id, brief, due_at: due || null })
      onOpenChange(false)
      onDone(r)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not send it')
    } finally { setBusy(false) }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{target ? `Start sourcing for ${target.name}` : 'Start sourcing for a brand'}</DialogTitle>
          <DialogDescription>
            {founder ? 'Talent get this brief the moment you open the round.'
              : 'A founder approves it, then talent get this brief.'}
          </DialogDescription>
        </DialogHeader>
        <div className="flex max-h-[62vh] flex-col gap-ds-3 overflow-y-auto pr-1">
          {target ? (
            <div className="flex items-center gap-ds-2 text-sm font-medium">
              <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />{target.name}
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label>Brand *</Label>
              <Select value={picked} onValueChange={pick}>
                <SelectTrigger><SelectValue placeholder="Pick the brand" /></SelectTrigger>
                <SelectContent>
                  {deals.length > 0 && (
                    <SelectGroup>
                      <SelectLabel>Open deals</SelectLabel>
                      {deals.map((d) => (
                        <SelectItem key={d.id} value={`deal:${d.id}`}>
                          {d.brand}{d.title && d.title !== 'First campaign' ? ` · ${d.title}` : ''}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  )}
                  <SelectGroup>
                    <SelectLabel>Clients</SelectLabel>
                    {clients.filter((c) => !onDeal.has(c.id)).map((c) => (
                      <SelectItem key={c.id} value={`team:${c.id}`}>{c.name}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="round-due">Wanted by</Label>
            <Input id="round-due" type="date" value={due} onChange={(e) => setDue(e.target.value)}
                   className="max-w-[220px]" />
          </div>
          <BriefFields brief={brief} onChange={setBrief} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>Cancel</Button>
          <Button onClick={go} disabled={busy}>
            {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              : founder ? <Rocket className="mr-1.5 h-4 w-4" /> : <Send className="mr-1.5 h-4 w-4" />}
            {founder ? 'Open the round' : 'Send for approval'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
