'use client'

/**
 * Tweaking a plan: lock, swap, delete a post; add your own; redo a week with a note; change goals
 * and rebuild (locked posts stay); what changed. Plus the Ideas view, where each idea that suits
 * creators carries "Creators for this idea".
 */
import * as React from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { History, Lock, LockOpen, MoreHorizontal, Plus, RefreshCw, Shuffle, Sparkles, Target, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SsCreditsError } from '@/services/ssApi'
import {
  plannerApi, fmtShort, parse, FORMAT_LABEL, GOALS,
  type Format, type Goal, type PlanItemV2,
} from '@/services/ssPlanner'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { ActionButton, Segmented, ssToast } from '../../mf'
import { CreditsShort } from '../../ui'
import { FormatDot } from './bits'
import { CreatorsForIdea } from './CreatorsForIdea'

const ALL = ['ss', 'planner', 'v2']
const GOAL_LABEL: Record<Goal, string> = { awareness: 'Awareness', launches: 'Launches', footfall: 'Footfall', sales: 'Sales', community: 'Community' }
const FORMATS: Format[] = ['reel', 'carousel', 'post', 'story']
const field = 'w-full rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-[14px]'

/** Changed post ids, so the calendar can mark what just moved. */
export const ChangedContext = React.createContext<{ ids: Set<string>; mark: (ids: string[]) => void }>({ ids: new Set(), mark: () => {} })
export function useChangedState() {
  const [ids, setIds] = React.useState<Set<string>>(new Set())
  const mark = React.useCallback((x: string[]) => { setIds(new Set(x)); window.setTimeout(() => setIds(new Set()), 12_000) }, [])
  return { ids, mark }
}

function useRefresh() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: ALL })
}

/** The three-dot menu on a post card. */
export function CardMenu({ it, className }: { it: PlanItemV2; className?: string }) {
  const refresh = useRefresh()
  const { mark } = React.useContext(ChangedContext)
  const [short, setShort] = React.useState<SsCreditsError | null>(null)
  const moving = it.status !== 'draft' && it.status !== 'approved'
  const run = async (f: () => Promise<unknown>, ok: string, ids: string[] = [it.id]) => {
    try { await f(); mark(ids); ssToast(ok); await refresh() } catch (e) { if (e instanceof SsCreditsError) setShort(e); else ssToast('That did not go through. Try again.') }
  }
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" aria-label={`Options for ${it.title}`} onClick={(e) => e.stopPropagation()}
            className={cn('grid size-7 place-items-center rounded-full bg-[var(--bg)]/90 text-[var(--ink)] shadow-sm ring-1 ring-[var(--line)] hover:ring-[var(--ink)]', className)}>
            <MoreHorizontal className="size-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="ss w-56">
          <DropdownMenuItem onSelect={() => run(() => plannerApi.lock(it.id, !it.locked), it.locked ? 'Unlocked. A rebuild can rewrite it.' : 'Locked. Rebuilds keep this post as it is.')}>
            {it.locked ? <LockOpen className="size-4" /> : <Lock className="size-4" />}{it.locked ? 'Unlock' : 'Lock this post'}
          </DropdownMenuItem>
          <DropdownMenuItem disabled={moving || it.locked} onSelect={() => run(async () => { const r = await plannerApi.regenerate(it.id); mark(r.items.map((x) => x.id)) }, 'Swapped for a new idea')}>
            <Shuffle className="size-4" />Swap for a new idea
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={moving} className="text-[#c4373b] focus:text-[#c4373b]" onSelect={() => run(() => plannerApi.remove(it.id), 'Post removed', [])}>
            <Trash2 className="size-4" />Remove
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {short && <Dialog open onOpenChange={() => setShort(null)}><DialogContent className="ss"><CreditsShort error={short} onDismiss={() => setShort(null)} /></DialogContent></Dialog>}
    </>
  )
}

/** "Add your own" for a day. Your posts are locked, so rebuilds never touch them. */
export function AddPost({ planId, date, open, onOpenChange }: { planId: string; date: string | null; open: boolean; onOpenChange: (o: boolean) => void }) {
  const refresh = useRefresh()
  const { mark } = React.useContext(ChangedContext)
  const [type, setType] = React.useState<Format>('reel')
  const [title, setTitle] = React.useState(''); const [hook, setHook] = React.useState(''); const [time, setTime] = React.useState('19:00')
  React.useEffect(() => { if (open) { setTitle(''); setHook('') } }, [open])
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="ss grid gap-5 sm:max-w-[520px]">
        <DialogHeader><DialogTitle className="disp text-[22px] font-extrabold">Add your own post</DialogTitle>
          <DialogDescription>{date ? parse(date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : ''}. Your posts stay locked through any rebuild.</DialogDescription></DialogHeader>
        <Segmented options={FORMATS.map((f) => FORMAT_LABEL[f])} value={FORMAT_LABEL[type]} onChange={(v: string) => setType(FORMATS.find((f) => FORMAT_LABEL[f] === v) || 'post')} />
        <label className="grid gap-1.5 text-[13px] font-semibold">What is it<input autoFocus className={field} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Behind the scenes at the new branch" /></label>
        <label className="grid gap-1.5 text-[13px] font-semibold">Opening line, optional<input className={field} value={hook} onChange={(e) => setHook(e.target.value)} placeholder="You have never seen our kitchen at 6am" /></label>
        <label className="grid w-40 gap-1.5 text-[13px] font-semibold">Time<input type="time" className={field} value={time} onChange={(e) => setTime(e.target.value)} /></label>
        <ActionButton label="Add to the plan" busyLabel="Adding" doneLabel="Added" onAction={async () => {
          if (!title.trim() || !date) { ssToast('Give the post a title'); throw new Error('no title') }
          const r = await plannerApi.add({ plan_id: planId, date, time, type, title: title.trim(), hook: hook.trim() || undefined })
          mark([r.item.id]); await refresh(); onOpenChange(false); ssToast(`Added on ${fmtShort(date)}`)
        }} />
      </DialogContent>
    </Dialog>
  )
}

/** Redo a week, with a note the writer follows. Locked posts are kept. */
export function RedoWeek({ planId, wk, open, onOpenChange }: { planId: string; wk: string; open: boolean; onOpenChange: (o: boolean) => void }) {
  const refresh = useRefresh()
  const { mark } = React.useContext(ChangedContext)
  const [note, setNote] = React.useState('')
  const [short, setShort] = React.useState<SsCreditsError | null>(null)
  const chips = ['More product close-ups', 'Fewer offers', 'More behind the scenes', 'Arabic first', 'Shorter captions']
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="ss grid gap-5 sm:max-w-[560px]">
        <DialogHeader><DialogTitle className="disp text-[22px] font-extrabold">Redo the week of {fmtShort(wk)}</DialogTitle>
          <DialogDescription>We rewrite the unlocked drafts this week and keep the days and formats. Locked posts stay as they are.</DialogDescription></DialogHeader>
        <textarea rows={3} className={field} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What should change? e.g. lean on the winter menu, less about delivery" aria-label="Note" />
        <div className="flex flex-wrap gap-1.5">{chips.map((c) => <button key={c} type="button" onClick={() => setNote((n) => [n, c].filter(Boolean).join('. '))} className="h-8 rounded-full border border-[var(--line)] px-3 text-[12px] font-semibold hover:border-[var(--ink)]">{c}</button>)}</div>
        <ActionButton label="Redo this week" busyLabel="Rewriting" doneLabel="Done" onAction={async () => {
          try {
            const r = await plannerApi.regenerateWeek(planId, wk, note.trim())
            mark(r.items.map((x) => x.id)); await refresh(); onOpenChange(false); setNote('')
            ssToast(`${r.items.length} post${r.items.length === 1 ? '' : 's'} rewritten, marked in lime`)
          } catch (e) { if (e instanceof SsCreditsError) setShort(e); else ssToast('Nothing to redo: every post this week is locked or moving'); throw e }
        }} />
        {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
      </DialogContent>
    </Dialog>
  )
}

/** Change goals (or add a note) and rebuild every unlocked draft. */
export function Rebuild({ planId, open, onOpenChange }: { planId: string; open: boolean; onOpenChange: (o: boolean) => void }) {
  const refresh = useRefresh()
  const { mark } = React.useContext(ChangedContext)
  const [goals, setGoals] = React.useState<Goal[]>([])
  const [note, setNote] = React.useState('')
  const [short, setShort] = React.useState<SsCreditsError | null>(null)
  const toggle = (g: Goal) => setGoals((x) => (x.includes(g) ? x.filter((y) => y !== g) : x.length >= 2 ? [x[1], g] : [...x, g]))
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="ss grid gap-5 sm:max-w-[560px]">
        <DialogHeader><DialogTitle className="disp text-[22px] font-extrabold">Change goals and rebuild</DialogTitle>
          <DialogDescription>Every unlocked draft is rewritten for the new goals. Locked, approved and briefed posts stay.</DialogDescription></DialogHeader>
        <div className="flex flex-wrap gap-2">
          {GOALS.map((g) => <button key={g} type="button" aria-pressed={goals.includes(g)} onClick={() => toggle(g)}
            className={cn('h-10 rounded-full border px-4 text-[14px] font-semibold', goals.includes(g) ? 'border-[var(--ink)] bg-[var(--lime)] text-[#111]' : 'border-[var(--line)] text-[var(--mute)] hover:border-[var(--ink)]')}>{GOAL_LABEL[g]}</button>)}
        </div>
        <textarea rows={2} className={field} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything else, e.g. the launch moved to February" aria-label="Note" />
        <ActionButton label="Rebuild the plan" busyLabel="Rebuilding" doneLabel="Rebuilt" onAction={async () => {
          if (!goals.length && !note.trim()) { ssToast('Pick a goal or write a note'); throw new Error('empty') }
          try {
            const r = await plannerApi.rebuild(planId, { goals: goals.length ? goals : undefined, note: note.trim() || undefined })
            mark(r.items.map((x) => x.id)); await refresh(); onOpenChange(false)
            ssToast(`${r.rewritten} posts rewritten, ${r.kept} kept`)
          } catch (e) { if (e instanceof SsCreditsError) setShort(e); else ssToast('Nothing to rebuild: every post is locked or moving'); throw e }
        }} />
        {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
      </DialogContent>
    </Dialog>
  )
}

/** What changed on this plan, newest first. */
export function Changes({ planId, open, onOpenChange }: { planId: string; open: boolean; onOpenChange: (o: boolean) => void }) {
  const q = useQuery({ queryKey: [...ALL, 'changes', planId], queryFn: () => plannerApi.changes(planId), enabled: open })
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="ss grid w-full content-start gap-4 overflow-y-auto p-6 sm:max-w-[420px]">
        <SheetHeader className="p-0 text-left"><SheetTitle className="disp text-[22px] font-extrabold">What changed</SheetTitle></SheetHeader>
        {q.isLoading ? <div className="h-40 animate-pulse rounded-2xl bg-[var(--stage)]" /> : (
          <ol className="grid gap-1">
            {(q.data?.items || []).map((c, k) => (
              <li key={k} className="grid gap-0.5 rounded-xl px-3 py-2 hover:bg-[var(--stage)]">
                <span className="text-[14px] font-semibold">{c.what}</span>
                <span className="text-[12px] text-[var(--mute)]">{c.who.split('@')[0]}, {new Date(c.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
              </li>
            ))}
            {!q.data?.items.length && <li className="text-[14px] text-[var(--mute)]">No edits yet.</li>}
          </ol>
        )}
      </SheetContent>
    </Sheet>
  )
}

/** Toolbar buttons for the tweaks. */
export function TweakBar({ onRedo, onRebuild, onChanges }: { onRedo?: () => void; onRebuild: () => void; onChanges: () => void }) {
  const b = 'inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--line)] px-3.5 text-[13px] font-semibold hover:border-[var(--ink)]'
  return (
    <>
      {onRedo && <button type="button" onClick={onRedo} className={cn(b, 'hidden sm:inline-flex')}><RefreshCw className="size-3.5" strokeWidth={2.2} />Redo this week</button>}
      <button type="button" onClick={onRebuild} className={cn(b, 'hidden md:inline-flex')}><Target className="size-3.5" strokeWidth={2.2} />Change goals</button>
      <button type="button" onClick={onChanges} aria-label="What changed" className={cn(b, 'px-3')}><History className="size-4" /></button>
    </>
  )
}

export function AddDayButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex h-9 items-center justify-center gap-1 rounded-[12px] text-[12px] font-semibold text-[var(--mute)] opacity-0 transition-opacity hover:bg-[var(--bg)] hover:text-[var(--ink)] focus:opacity-100 group-hover/day:opacity-100">
      <Plus className="size-3.5" />Add
    </button>
  )
}

/* ── ideas: every idea in the range, with creators where they suit ──── */

export function IdeasView({ items, onOpen, country }: { items: PlanItemV2[]; onOpen: (id: string) => void; country?: string }) {
  const list = items.filter((i) => i.type !== 'story').sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  if (!list.length) return <div className="card grid place-items-center gap-2 p-10 text-center"><b className="text-[18px]">No ideas in this month</b><p className="text-[14px] text-[var(--mute)]">Move to a month with posts, or add your own from the week view.</p></div>
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {list.map((it) => {
        const forCreators = !!(it.creator_need || it.collab_slot)
        return (
          <article key={it.id} className="card relative grid content-start gap-3 p-5">
            <div className="flex items-center gap-2 text-[12px] font-semibold text-[var(--mute)]">
              <FormatDot type={it.type} />{FORMAT_LABEL[it.type]}, {parse(it.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
              {it.key_date && <span className="rounded-full bg-[var(--ink)] px-2 py-0.5 text-[10px] font-bold text-[var(--bg)]">{it.key_date}</span>}
              {it.locked && <Lock className="size-3.5" aria-label="Locked" />}
              <span className="ml-auto"><CardMenu it={it} /></span>
            </div>
            <button type="button" onClick={() => onOpen(it.id)} className="grid gap-2 text-left">
              <h3 className="disp text-[20px] font-extrabold leading-tight">{it.title}</h3>
              {it.hook && <p className="border-l-2 border-[var(--ink)] pl-3 text-[15px] font-semibold">&ldquo;{it.hook}&rdquo;</p>}
              {it.why && <p className="flex gap-2 text-[13px] text-[var(--mute)]"><Sparkles className="mt-0.5 size-3.5 shrink-0" />{it.why}</p>}
            </button>
            {forCreators && !it.creator && <CreatorsForIdea need={it.creator_need || `${FORMAT_LABEL[it.type]}: ${it.title}`} format={it.type} country={country} />}
          </article>
        )
      })}
    </div>
  )
}
