'use client'

/**
 * A brief as answers you can tap.
 *
 * Filled answers are shown, short. A tap opens one in place, under itself, and nothing else on
 * the screen changes. What is missing is one quiet row of things that can be added. Without
 * `onChange` it is the same brief, only read.
 */
import * as React from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CalendarCheck2, Check, Pencil, Plus, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ANSWERS, GROUPS, day, inPlay, type Answer } from '@/components/console/brief/answers'
import type { AreaBrief } from '@/services/imdListsApi'
import { cn } from '@/lib/utils'

const EASE = { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const }

export interface BriefAnswersProps {
  brief: AreaBrief
  onChange?: (b: AreaBrief) => void
  due?: string | null
  onDue?: (v: string) => void
  /** A founder sets what we pay and writes to talent. Nobody else is offered either. */
  founder?: boolean
  /** Read from something ambiguous: marked until somebody opens them. */
  unsure?: string[]
  hide?: string[]
}

export function BriefAnswers({ brief: b, onChange, due, onDue, founder, unsure = [], hide = [] }: BriefAnswersProps) {
  const [open, setOpen] = React.useState<string | null>(null)
  const [checked, setChecked] = React.useState<string[]>([])
  const edit = !!onChange
  const set = (p: Partial<AreaBrief>) => {
    const next = { ...b, ...p }
    for (const key of Object.keys(p) as (keyof AreaBrief)[]) if (next[key] === undefined) delete next[key]
    onChange?.(next)
  }
  const tap = (key: string) => {
    setOpen((v) => (v === key ? null : key))
    setChecked((v) => (v.includes(key) ? v : [...v, key]))
  }
  const doubtful = (a: Answer) => !checked.includes(a.key) && a.fields.some((f) => unsure.includes(f as string))

  const mine = ANSWERS.filter((a) => inPlay(a, b) && !hide.includes(a.key) && (a.group !== 'founder' || founder || a.read(b)))
  // A founder's own two are always in front of them, empty or not.
  const shown = mine.filter((a) => a.read(b) || a.key === open || (edit && founder && a.group === 'founder'))
  const missing = edit ? mine.filter((a) => !shown.includes(a)) : []
  const showDue = !!due || open === 'due'

  return (
    <div className="flex flex-col gap-ds-5">
      {GROUPS.map(([g, title]) => {
        const here = shown.filter((a) => a.group === g)
        const withDue = g === 'campaign' && showDue && !hide.includes('due')
        if (!here.length && !withDue) return null
        return (
          <section key={g} className={cn('flex flex-col gap-ds-2', g === 'founder' && edit && 'rounded-ds-2xl bg-[var(--tone-info-wash)] p-ds-3 sm:p-ds-4')}>
            <h3 className="px-ds-2 text-ds-label font-semibold">{g === 'founder' && edit ? 'Yours to set' : title}</h3>
            <div className="grid gap-x-ds-4 gap-y-ds-1 sm:grid-cols-2">
              {here.map((a) => (
                <Tile key={a.key} icon={a.icon} label={a.label} wide={a.wide} open={open === a.key}
                      check={doubtful(a)} onTap={edit && (a.group !== 'founder' || founder) ? () => tap(a.key) : undefined}
                      value={a.read(b)} empty={a.group === 'founder' ? (a.key === 'limit' ? 'Set the limit' : 'Write a note') : undefined}>
                  <a.Edit b={b} set={set} />
                </Tile>
              ))}
              {withDue && (
                <Tile icon={CalendarCheck2} label="List wanted by" value={day(due) || null} open={open === 'due'}
                      check={unsure.includes('due_at') && !checked.includes('due')} onTap={edit && onDue ? () => tap('due') : undefined}>
                  <Input type="date" value={(due || '').slice(0, 10)} aria-label="List wanted by" className="max-w-[220px]"
                         onChange={(e) => onDue?.(e.target.value)} />
                </Tile>
              )}
            </div>
          </section>
        )
      })}

      {edit && (missing.length > 0 || (!showDue && onDue)) && (
        <section className="flex flex-col gap-ds-2 px-ds-2">
          <h3 className="text-ds-label font-semibold">Add more</h3>
          <div className="flex flex-wrap gap-ds-2">
            {!showDue && onDue && <AddChip label="List wanted by" onClick={() => tap('due')} />}
            {missing.map((a) => <AddChip key={a.key} label={a.label} onClick={() => tap(a.key)} />)}
          </div>
        </section>
      )}
    </div>
  )
}

function AddChip({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick}
            className="inline-flex min-h-9 items-center gap-1 rounded-ds-full border border-dashed px-3 text-ds-body-sm text-muted-foreground transition-colors hover:border-solid hover:text-foreground">
      <Plus className="h-3.5 w-3.5" />{label}
    </button>
  )
}

function Tile({ icon: Icon, label, value, empty, wide, open, check, onTap, children }: {
  icon: LucideIcon; label: string; value: React.ReactNode | null; empty?: string; wide?: boolean
  open: boolean; check?: boolean; onTap?: () => void; children: React.ReactNode
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const face = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-ds-lg bg-muted text-muted-foreground"><Icon className="h-4 w-4" /></span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-ds-2 text-ds-caption text-muted-foreground">
          {label}
          {check && <span className="rounded-ds-full bg-[var(--tone-warn-wash)] px-2 text-[var(--tone-warn-ink)]">Please check</span>}
        </span>
        <span className={`block break-words text-ds-body-sm ${value ? 'font-medium' : 'text-muted-foreground'}`}>{value ?? empty ?? 'Not answered'}</span>
      </span>
    </>
  )
  return (
    <div ref={ref} className={cn((wide || open) && 'sm:col-span-2', open && 'rounded-ds-xl border bg-card')}>
      {onTap ? (
        <button type="button" aria-expanded={open} onClick={onTap}
                className="group flex w-full items-start gap-ds-3 rounded-ds-xl p-ds-2 text-left transition-colors hover:bg-accent/60">
          {face}
          <Pencil className={cn('mt-ds-1 h-3.5 w-3.5 shrink-0 text-muted-foreground transition-opacity sm:opacity-0 sm:group-hover:opacity-100', open && 'hidden')} />
        </button>
      ) : <div className="flex items-start gap-ds-3 p-ds-2">{face}</div>}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      transition={EASE} className="overflow-hidden"
                      onAnimationComplete={() => { if (open) ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }}>
            <div className="flex flex-col gap-ds-3 p-ds-3 pt-ds-1">
              {children}
              <Button type="button" size="sm" variant="secondary" className="self-end" onClick={onTap}>
                <Check className="mr-1.5 h-3.5 w-3.5" />Done
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** The missing few, one at a time. Every one can be skipped. */
export function QuickQuestions({ brief, onChange, ask }: {
  brief: AreaBrief; onChange: (b: AreaBrief) => void
  /** Settled when the brief is read, so answering one does not pull it out from under the hand. */
  ask: Answer[]
}) {
  const [at, setAt] = React.useState(0)
  const left = ask.slice(at).filter((a) => inPlay(a, brief))
  const a = left[0]
  if (!a?.ask) return null
  const next = () => setAt(ask.indexOf(a) + 1)
  const answered = !!a.read(brief)
  return (
    <section className="rounded-ds-2xl bg-[var(--tone-info-wash)] p-ds-3 sm:p-ds-4" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={a.key} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}
                    transition={EASE} className="flex flex-col gap-ds-3">
          <div className="flex items-start justify-between gap-ds-3">
            <div>
              <p className="text-ds-label font-semibold">{a.ask.question}</p>
              {a.ask.hint && <p className="text-ds-caption text-muted-foreground">{a.ask.hint}</p>}
            </div>
            <span className="shrink-0 text-ds-caption text-muted-foreground">{left.length === 1 ? 'Last one' : `${left.length} quick ones`}</span>
          </div>
          <a.Edit b={brief} set={(p) => onChange({ ...brief, ...p })} />
          <div className="flex justify-end gap-ds-2">
            {!answered && <Button type="button" size="sm" variant="ghost" onClick={next}>Skip</Button>}
            {answered && <Button type="button" size="sm" onClick={next}>{left.length === 1 ? 'Done' : 'Next'}</Button>}
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  )
}

/** The four things talent need before anything else, then the rest. */
export function RoundBrief({ brief: b, due }: { brief: AreaBrief; due?: string | null }) {
  const get = (key: string) => ANSWERS.find((a) => a.key === key)!
  const firsts: [string, LucideIcon, React.ReactNode | null][] = [
    ['Find', get('count').icon, get('count').read(b) ?? get('kinds').read(b)],
    ['Each creator posts', get('posts').icon, get('posts').read(b)],
    ...(get('limit').read(b) ? [['Pay per creator', get('limit').icon, get('limit').read(b)] as [string, LucideIcon, React.ReactNode]] : []),
    ...(get('gift').read(b) && inPlay(get('gift'), b) ? [['Barter creators get', get('gift').icon, get('gift').read(b)] as [string, LucideIcon, React.ReactNode]] : []),
    ['Send the list by', CalendarCheck2, day(due) || null],
  ]
  const top = firsts.filter(([, , v]) => v)
  if (!ANSWERS.some((a) => a.read(b))) {
    return <p className="text-ds-body-sm text-muted-foreground">No brief was written. Ask a founder what they are looking for before you contact anyone.</p>
  }
  return (
    <div className="flex flex-col gap-ds-5">
      {b.founder_note && (
        <div className="rounded-ds-2xl bg-[var(--tone-info-wash)] p-ds-4">
          <p className="text-ds-caption text-muted-foreground">From the founder</p>
          <div className="text-ds-body font-medium">{get('founder_note').read(b)}</div>
        </div>
      )}
      {top.length > 0 && (
        <dl className="grid grid-cols-2 gap-ds-4 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
          {top.map(([label, Icon, v]) => (
            <div key={label} className="flex flex-col gap-ds-1">
              <dt className="flex items-center gap-1.5 text-ds-caption text-muted-foreground"><Icon className="h-3.5 w-3.5" />{label}</dt>
              <dd className="text-ds-body font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <BriefAnswers brief={b} hide={['founder_note', 'limit', 'posts', 'gift', 'due', ...(get('count').read(b) ? ['count'] : ['kinds'])]} />
    </div>
  )
}
