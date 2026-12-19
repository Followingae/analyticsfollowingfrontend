'use client'

/**
 * Rounds waiting for a founder, at the top of Rosters.
 *
 * A founder opens one in place, taps any answer to change or add to it, sets what we pay, sees
 * who we already hold for it, and approves or sends it back. Business development see the same rows: what is waiting, and what came back and why.
 * Nothing waiting, nothing on screen. Talent never see this; they see the round once it opens.
 */
import * as React from 'react'
import { Check, ChevronDown, Loader2, Undo2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { BriefAnswers } from '@/components/console/brief/BriefAnswers'
import { RoundMatches } from '@/components/console/brief/RoundMatches'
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
                    initial={again.brief} initialDue={again.due_at} replaces={again.id}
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
  const [rejecting, setRejecting] = React.useState(false)
  const [more, setMore] = React.useState<'matches' | 'words' | null>(null)
  const [brief, setBrief] = React.useState<AreaBrief>(r.brief)
  const [due, setDue] = React.useState((r.due_at || '').slice(0, 10))
  const [reason, setReason] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const back = r.status === 'rejected'
  const saved = same(r.brief)
  const changed = same(brief) !== saved || due !== (r.due_at || '').slice(0, 10)
  // What the server kept is what is on the screen, so nothing looks unsaved after a save.
  React.useEffect(() => { setBrief(r.brief); setDue((r.due_at || '').slice(0, 10)) }, [saved, r.due_at]) // eslint-disable-line react-hooks/exhaustive-deps
  const load = React.useCallback((q: { ai?: boolean; limit?: number }) => roundsApi.matches(r.id, q), [r.id])

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    try { await fn() } catch (e) {
      toast.error(e instanceof Error ? e.message : 'That did not work')
    } finally { setBusy(false) }
  }
  const approve = () => run(async () => {
    const d = await roundsApi.approve(r.id, { brief, due_at: due || null })
    onApproved(d.id!, d.name)
  })
  const save = () => run(async () => {
    await roundsApi.edit(r.id, { brief, due_at: due || null })
    toast.success('Brief updated'); onChanged()
  })
  const reject = () => run(async () => {
    await roundsApi.reject(r.id, reason)
    toast.success(`Sent back to ${person(r.requested_by_email)}`); onChanged()
  })
  const withdraw = () => run(async () => {
    await roundsApi.withdraw(r.id)
    toast.success(back ? 'Cleared' : 'Taken back'); onChanged()
  })

  return (
    <div>
      <button type="button" onClick={onToggle} aria-expanded={open}
              className="flex w-full items-center gap-ds-3 px-ds-3 py-ds-4 text-left sm:px-ds-5">
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{r.name}</span>
          <span className="block truncate text-ds-caption text-muted-foreground">
            {back ? r.decision_note : `${person(r.requested_by_email)} · ${day(r.created_at)}`}
          </span>
        </span>
        {/* A founder's list is already titled "Waiting for your approval". */}
        {(back || !founder) && <StatusChip tone={back ? 'bad' : 'warn'}>{back ? 'Sent back' : 'Waiting'}</StatusChip>}
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="space-y-ds-5 px-ds-3 pb-ds-5 sm:px-ds-5">
          <BriefAnswers brief={brief} due={due} founder={founder} {...(back ? {} : { onChange: setBrief, onDue: setDue })} />

          {!back && (
            <div className="divide-y border-y">
              <More open={more === 'matches'} title="Creators we already have for this"
                    onToggle={() => setMore((v) => (v === 'matches' ? null : 'matches'))}>
                {changed && <p className="pb-ds-3 text-ds-caption text-muted-foreground">Save your changes to match against them.</p>}
                <RoundMatches key={saved} load={load} />
              </More>
              {r.brief.source_text && (
                <More open={more === 'words'} title="What the client told us, word for word"
                      onToggle={() => setMore((v) => (v === 'words' ? null : 'words'))}>
                  <p className="max-h-72 overflow-y-auto whitespace-pre-wrap text-ds-body-sm text-muted-foreground">{r.brief.source_text}</p>
                </More>
              )}
            </div>
          )}

          {rejecting && (
            <div className="space-y-1.5">
              <Label htmlFor={`why-${r.id}`}>What needs to change?</Label>
              <Textarea id={`why-${r.id}`} autoFocus rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
            </div>
          )}

          <div className="flex flex-wrap gap-ds-2">
            {rejecting ? (
              <>
                <Button onClick={reject} disabled={busy || !reason.trim()}>
                  {busy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}Send back
                </Button>
                <Button variant="ghost" onClick={() => setRejecting(false)} disabled={busy}>Cancel</Button>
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
                    {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Check className="mr-1.5 h-4 w-4" />}
                    Approve and tell talent
                  </Button>
                )}
                {changed && (
                  <Button variant={founder ? 'outline' : 'default'} onClick={save} disabled={busy}>
                    {founder ? 'Save, approve later' : 'Save changes'}
                  </Button>
                )}
                {founder ? (
                  <Button variant="outline" onClick={() => setRejecting(true)} disabled={busy}>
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

/** One brief written two ways round is still one brief. */
const same = (b: AreaBrief) => JSON.stringify(Object.entries(b).sort(([x], [y]) => x.localeCompare(y)))

function More({ title, open, onToggle, children }: {
  title: string; open: boolean; onToggle: () => void; children: React.ReactNode
}) {
  return (
    <div>
      <button type="button" aria-expanded={open} onClick={onToggle}
              className="flex w-full items-center justify-between gap-ds-3 py-ds-3 text-left text-ds-body-sm font-medium">
        {title}<ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
      {open && <div className="pb-ds-4">{children}</div>}
    </div>
  )
}
