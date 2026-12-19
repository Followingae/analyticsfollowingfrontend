'use client'

/**
 * Rounds waiting for a founder, at the top of Rosters.
 *
 * A founder opens one in place, reads the whole brief, and approves, changes or sends it
 * back. Business development see the same rows: what is waiting, and what came back and why.
 * Nothing waiting, nothing on screen. Talent never see this; they see the round once it opens.
 */
import * as React from 'react'
import { Check, ChevronDown, Loader2, Pencil, Undo2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { BriefFields } from '@/components/console/BriefFields'
import { StartRound } from '@/components/console/StartRound'
import { CARD, StatusChip } from '@/components/console/primitives'
import { person } from '@/services/crmApi'
import type { AreaBrief } from '@/services/imdListsApi'
import { roundsApi, type RoundRequest } from '@/services/roundsApi'
import { cn } from '@/lib/utils'

const day = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

export function RoundRequests({ focus, reload, onOpened }: {
  /** Arriving from the email or Today, with this one already open. */
  focus?: string | null
  /** Bumped by the page when a round is sent from it. */
  reload?: number
  onOpened: (listId: string, name: string) => void
}) {
  const [rows, setRows] = React.useState<RoundRequest[]>([])
  const [founder, setFounder] = React.useState(false)
  const [openId, setOpenId] = React.useState<string | null>(focus || null)
  const [again, setAgain] = React.useState<RoundRequest | null>(null)
  const ref = React.useRef<HTMLElement>(null)
  const told = React.useRef(false)

  const load = React.useCallback(async () => {
    try {
      const d = await roundsApi.list()
      // What a founder sent back is the sender's to fix, so it leaves the founder's list.
      const mine = d.can_approve ? d.requests.filter((r) => r.status === 'pending') : d.requests
      setRows(mine)
      setFounder(d.can_approve)
      if (focus && !told.current && !mine.some((r) => r.id === focus)) {
        toast.info('That round has already been answered')
      }
      told.current = true
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Rounds waiting for approval did not load')
    }
  }, [focus])
  React.useEffect(() => { void load() }, [load, reload])
  const any = rows.length > 0
  React.useEffect(() => {
    if (focus && any) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [focus, any])

  if (!any) return null
  return (
    <section ref={ref} className="space-y-ds-2">
      <h2 className="text-ds-label font-semibold">
        {founder ? 'Waiting for your approval' : 'Your rounds'}
      </h2>
      <div className={cn(CARD, 'divide-y bg-card')}>
        {rows.map((r) => (
          <RequestRow key={r.id} r={r} founder={founder} open={openId === r.id}
                      onToggle={() => setOpenId((v) => (v === r.id ? null : r.id))}
                      onChanged={load} onAgain={() => setAgain(r)}
                      onApproved={(id, name) => { void load(); onOpened(id, name) }} />
        ))}
      </div>
      {again && (
        <StartRound open onOpenChange={(v) => { if (!v) setAgain(null) }} founder={founder}
                    target={{ kind: again.deal_id ? 'deal' : 'team', id: (again.deal_id || again.team_id)!, name: again.brand_name }}
                    initial={again.brief} initialDue={again.due_at}
                    onDone={async () => {
                      toast.success('Sent for approval')
                      await roundsApi.withdraw(again.id).catch(() => undefined)
                      void load()
                    }} />
      )}
    </section>
  )
}

function RequestRow({ r, founder, open, onToggle, onChanged, onApproved, onAgain }: {
  r: RoundRequest; founder: boolean; open: boolean
  onToggle: () => void; onChanged: () => void; onAgain: () => void
  onApproved: (listId: string, name: string) => void
}) {
  const [mode, setMode] = React.useState<'read' | 'edit' | 'reject'>('read')
  const [brief, setBrief] = React.useState<AreaBrief>(r.brief)
  const [due, setDue] = React.useState((r.due_at || '').slice(0, 10))
  const [reason, setReason] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const back = r.status === 'rejected'

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    try { await fn() } catch (e) {
      toast.error(e instanceof Error ? e.message : 'That did not work')
    } finally { setBusy(false) }
  }
  const approve = () => run(async () => {
    const d = await roundsApi.approve(r.id)
    onApproved(d.id!, d.name)
  })
  const save = () => run(async () => {
    await roundsApi.edit(r.id, { brief, due_at: due || null })
    toast.success('Brief updated'); setMode('read'); onChanged()
  })
  const reject = () => run(async () => {
    await roundsApi.reject(r.id, reason)
    toast.success(`Sent back to ${person(r.requested_by_email)}`); onChanged()
  })
  const withdraw = () => run(async () => {
    await roundsApi.withdraw(r.id)
    toast.success(back ? 'Cleared' : 'Taken back'); onChanged()
  })
  const read = () => { setBrief(r.brief); setDue((r.due_at || '').slice(0, 10)); setMode('read') }

  return (
    <div>
      <button type="button" onClick={onToggle} aria-expanded={open}
              className="flex w-full items-center gap-ds-3 px-ds-5 py-ds-4 text-left">
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{r.name}</span>
          <span className="block truncate text-ds-caption text-muted-foreground">
            {back ? r.decision_note : `${person(r.requested_by_email)} · ${day(r.created_at)}`}
          </span>
        </span>
        <StatusChip tone={back ? 'bad' : 'warn'}>{back ? 'Sent back' : 'Waiting for approval'}</StatusChip>
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="space-y-ds-4 px-ds-5 pb-ds-5">
          {mode === 'edit' ? (
            <>
              <div className="space-y-1.5">
                <Label htmlFor={`due-${r.id}`}>Wanted by</Label>
                <Input id={`due-${r.id}`} type="date" value={due} className="max-w-[220px]"
                       onChange={(e) => setDue(e.target.value)} />
              </div>
              <BriefFields brief={brief} onChange={setBrief} />
            </>
          ) : (
            <dl className="grid gap-x-ds-5 gap-y-ds-2 text-ds-body-sm sm:grid-cols-[9rem_1fr]">
              {r.rows.map(([label, value]) => (
                <React.Fragment key={label}>
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="whitespace-pre-line">{value}</dd>
                </React.Fragment>
              ))}
              {r.gaps.length > 0 && (
                <>
                  <dt className="text-muted-foreground">Missing</dt>
                  <dd className="text-[var(--tone-warn-ink)]">{r.gaps.join(', ')}</dd>
                </>
              )}
            </dl>
          )}

          {mode === 'reject' && (
            <div className="space-y-1.5">
              <Label htmlFor={`why-${r.id}`}>What needs to change?</Label>
              <Textarea id={`why-${r.id}`} autoFocus rows={2} value={reason}
                        onChange={(e) => setReason(e.target.value)} />
            </div>
          )}

          <div className="flex flex-wrap gap-ds-2">
            {mode === 'edit' ? (
              <>
                <Button onClick={save} disabled={busy}>
                  {busy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}Save the brief
                </Button>
                <Button variant="ghost" disabled={busy} onClick={read}>Cancel</Button>
              </>
            ) : mode === 'reject' ? (
              <>
                <Button onClick={reject} disabled={busy || !reason.trim()}>
                  {busy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}Send back
                </Button>
                <Button variant="ghost" onClick={read} disabled={busy}>Cancel</Button>
              </>
            ) : back ? (
              <>
                <Button onClick={onAgain} disabled={busy}>Fix and send again</Button>
                <Button variant="ghost" onClick={withdraw} disabled={busy}>Clear it</Button>
              </>
            ) : (
              <>
                {founder && (
                  <Button onClick={approve} disabled={busy}>
                    {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                      : <Check className="mr-1.5 h-4 w-4" />}Approve and tell talent
                  </Button>
                )}
                <Button variant="outline" onClick={() => setMode('edit')} disabled={busy}>
                  <Pencil className="mr-1.5 h-4 w-4" />Edit
                </Button>
                {founder ? (
                  <Button variant="outline" onClick={() => setMode('reject')} disabled={busy}>
                    <Undo2 className="mr-1.5 h-4 w-4" />Send back
                  </Button>
                ) : (
                  <Button variant="ghost" onClick={withdraw} disabled={busy}>Take it back</Button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
