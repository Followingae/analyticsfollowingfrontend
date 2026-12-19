'use client'

/**
 * Start a sourcing round: the one form, wherever it is opened from.
 *
 * Paste what the client said, or attach it, and the brief is filled in. What comes back is
 * short and every answer can be tapped and changed; the few that are missing are asked one at
 * a time and can be skipped. Filling it in by hand is the same screen, started empty
 * (founder, 19 Dec 2026: "this is toooo much to fill").
 *
 * Deals, Rosters and the brand record all open this. A founder's round opens at once; business
 * development's goes to a founder first, and the button says which is about to happen.
 */
import * as React from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Building2, FileText, Loader2, Paperclip, PencilLine, Rocket, Send, Sparkles, X } from 'lucide-react'
import { toast } from 'sonner'
import { BorderBeam } from '@/components/ui/border-beam'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { BriefAnswers, QuickQuestions } from '@/components/console/brief/BriefAnswers'
import { canSend, openQuestions, type Answer } from '@/components/console/brief/answers'
import { clientApi } from '@/services/clientManagementApi'
import { crmApi, type Deal } from '@/services/crmApi'
import type { AreaBrief } from '@/services/imdListsApi'
import { roundsApi, type SentRound } from '@/services/roundsApi'
import { cn } from '@/lib/utils'

export type RoundFor = { kind: 'deal' | 'team'; id: string; name: string }

const FILES = '.pdf,.docx,.pptx,.xlsx,.txt,.md,.csv,.png,.jpg,.jpeg,.webp'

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

/** More than a deal's own two facts: somebody has already written this one. */
const written = (b?: AreaBrief) => !!b && Object.keys(b).some((k) => !['comp_mode', 'client_budget', 'client_budget_kind'].includes(k))

export function StartRound({ open, onOpenChange, target, initial, initialDue, replaces, founder, onDone }: {
  open: boolean
  onOpenChange: (v: boolean) => void
  /** Known already when it is opened from a deal or a brand; asked for otherwise. */
  target?: RoundFor | null
  initial?: AreaBrief
  initialDue?: string | null
  /** The request that was sent back, when this is its second go: what a founder set on it is kept. */
  replaces?: string
  founder: boolean
  onDone: (r: SentRound) => void
}) {
  const [step, setStep] = React.useState<'tell' | 'reading' | 'check'>('tell')
  const [words, setWords] = React.useState('')
  const [files, setFiles] = React.useState<File[]>([])
  const [drag, setDrag] = React.useState(false)
  const [picked, setPicked] = React.useState('')
  const [brief, setBrief] = React.useState<AreaBrief>(initial || {})
  const [due, setDue] = React.useState((initialDue || '').slice(0, 10))
  const [unsure, setUnsure] = React.useState<string[]>([])
  const [costLeftOut, setCostLeftOut] = React.useState(false)
  const [ask, setAsk] = React.useState<Answer[]>([])
  const [busy, setBusy] = React.useState(false)
  const [deals, setDeals] = React.useState<Deal[]>([])
  const [clients, setClients] = React.useState<{ id: string; name: string }[]>([])
  const picker = React.useRef<HTMLInputElement>(null)
  const run = React.useRef(0)

  React.useEffect(() => {
    run.current += 1                       // an answer still on its way belongs to the last opening
    if (!open) return
    setPicked(''); setDue((initialDue || '').slice(0, 10)); setBrief(initial || {})
    setWords(''); setFiles([]); setUnsure([]); setCostLeftOut(false); setBusy(false)
    setAsk([]); setStep(written(initial) ? 'check' : 'tell')
    if (target) return
    // Most brands we are selling to have no account yet, so the deals are offered as well.
    crmApi.board().then((b) => setDeals(b.stages.flatMap((s) => s.deals))).catch(() => setDeals([]))
    clientApi.list({ limit: 200, scope: 'all' })
      .then((r: any) => setClients(r?.data?.clients ?? r?.data ?? []))
      .catch(() => setClients([]))
    // Filled in when it opens, and the writer's own from then on.
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const onDeal = new Set(deals.map((d) => d.team_id).filter(Boolean))
  const brandName = target?.name || (picked.startsWith('deal:')
    ? deals.find((d) => `deal:${d.id}` === picked)?.brand : clients.find((c) => `team:${c.id}` === picked)?.name) || ''

  const pick = (v: string) => {
    setPicked(v)
    const d = v.startsWith('deal:') ? deals.find((x) => `deal:${x.id}` === v) : null
    if (d) setBrief((b) => ({ ...briefFromDeal(d), ...b }))
  }
  const attach = (list: FileList | null) => {
    const next = [...files, ...Array.from(list || [])]
    if (next.length > 5) toast.info('Five files at a time')
    setFiles(next.slice(0, 5))
  }
  const toCheck = (b: AreaBrief) => { setAsk(openQuestions(b, [])); setStep('check') }

  const read = async () => {
    const mine = ++run.current
    setStep('reading')
    try {
      const d = await roundsApi.draft(words, files, brandName)
      if (run.current !== mine) return
      // What they told us now wins over what the deal already said.
      const next = { ...brief, ...d.brief }
      setBrief(next)
      if (d.due_at) setDue(d.due_at)
      setUnsure(d.unsure); setCostLeftOut(d.creator_cost_left_out && !founder)
      if (d.private_doc) toast.info('The Google Doc is private, so only the rest was read')
      toCheck(next)
    } catch (e) {
      if (run.current !== mine) return
      setStep('tell')
      toast.error(e instanceof Error ? e.message : 'That could not be read just now')
    }
  }

  const go = async () => {
    const [kind, id] = target ? [target.kind, target.id] : picked.split(':')
    if (!id) { toast.error('Pick the brand'); return }
    setBusy(true)
    try {
      const r = await roundsApi.send({
        [kind === 'deal' ? 'deal_id' : 'team_id']: id, brief, due_at: due || null, replaces })
      onOpenChange(false)
      onDone(r)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not send it')
    } finally { setBusy(false) }
  }

  const ready = words.trim().length >= 8 || files.length > 0
  const brand = target ? (
    <p className="flex items-center gap-ds-2 text-ds-body-sm font-medium"><Building2 className="h-4 w-4 text-muted-foreground" />{target.name}</p>
  ) : (
    <Select value={picked} onValueChange={pick}>
      <SelectTrigger aria-label="Brand" className="w-full sm:w-72"><SelectValue placeholder="Which brand?" /></SelectTrigger>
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
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Portalled out of the console, so it carries the console's own tones with it. */}
      <DialogContent className="console-shell flex max-h-[92dvh] flex-col gap-0 overflow-hidden rounded-ds-2xl bg-card p-0 sm:max-w-3xl">
        <DialogHeader className="shrink-0 px-ds-3 sm:px-ds-5 pb-ds-3 pt-ds-5 text-left">
          <DialogTitle>{step === 'check' ? 'Is this right?' : 'What does the client want?'}</DialogTitle>
          <DialogDescription>
            {step === 'check' ? 'Tap anything to change it.' : 'Paste what they told us. The brief fills itself in.'}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-ds-3 sm:px-ds-5 pb-ds-5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step === 'check' ? 'check' : 'tell'} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="flex flex-col gap-ds-4">
              {brand}
              {step !== 'check' ? (
                <div className={cn('relative overflow-hidden rounded-ds-2xl border bg-background transition-colors focus-within:border-ring', drag && 'border-foreground bg-accent')}
                     onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
                     onDrop={(e) => { e.preventDefault(); setDrag(false); attach(e.dataTransfer.files) }}>
                  <Textarea value={words} disabled={step === 'reading'} rows={9} aria-label="What the client told us"
                            placeholder="Your notes, their WhatsApp or email, or a Google Doc link"
                            onChange={(e) => setWords(e.target.value)}
                            className="min-h-[220px] resize-none border-0 bg-transparent p-ds-4 text-ds-body shadow-none focus-visible:ring-0 focus-visible:ring-offset-0" />
                  <div className="flex flex-wrap items-center gap-ds-2 p-ds-3">
                    <input ref={picker} type="file" multiple accept={FILES} className="hidden"
                           onChange={(e) => { attach(e.target.files); e.target.value = '' }} />
                    <Button type="button" size="sm" variant="ghost" disabled={step === 'reading'} onClick={() => picker.current?.click()}>
                      <Paperclip className="mr-1.5 h-4 w-4" />Attach
                    </Button>
                    {files.map((f, i) => (
                      <span key={i} className="inline-flex max-w-[200px] items-center gap-1.5 rounded-ds-full bg-muted px-3 py-1.5 text-ds-caption">
                        <FileText className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{f.name}</span>
                        <button type="button" aria-label={`Remove ${f.name}`} disabled={step === 'reading'}
                                onClick={() => setFiles(files.filter((_, j) => j !== i))}><X className="h-3.5 w-3.5" /></button>
                      </span>
                    ))}
                  </div>
                  {step === 'reading' && <BorderBeam size={120} duration={4} />}
                </div>
              ) : (
                <>
                  {ask.length > 0 && <QuickQuestions brief={brief} onChange={setBrief} ask={ask} />}
                  {costLeftOut && (
                    <p className="text-ds-body-sm text-muted-foreground">What we pay each creator is left out. A founder sets it.</p>
                  )}
                  <BriefAnswers brief={brief} onChange={setBrief} due={due} onDue={setDue} founder={founder} unsure={unsure} />
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-ds-2 border-t px-ds-3 sm:px-ds-5 py-ds-3">
          {step === 'check' ? (
            <>
              <Button variant="ghost" onClick={() => setStep('tell')} disabled={busy}><ArrowLeft className="mr-1.5 h-4 w-4" />Back</Button>
              <Button onClick={go} disabled={busy || !canSend(brief)}>
                {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                  : founder ? <Rocket className="mr-1.5 h-4 w-4" /> : <Send className="mr-1.5 h-4 w-4" />}
                {founder ? 'Open the round' : 'Send for approval'}
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => { run.current += 1; toCheck(brief) }}>
                <PencilLine className="mr-1.5 h-4 w-4" />Fill it in by hand
              </Button>
              <Button onClick={read} disabled={!ready || step === 'reading'}>
                {step === 'reading' ? <><Loader2 className="mr-1.5 h-4 w-4 animate-spin" />Reading</>
                  : <><Sparkles className="mr-1.5 h-4 w-4" />Fill the brief</>}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
