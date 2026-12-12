'use client'

/**
 * HireSheet: creators who already did the work (for a rival, or for you for free), with what their
 * posts did. Pick some, Get pricing: they join the selection and the pricing sheet opens (the same
 * request, confirmation and tracking as everywhere else).
 */
import * as React from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { fixturesOn } from '@/services/ssApi'
import { selectionApi, TRAY_KEY, type SelectionSource } from '@/services/ssSelection'
import { ActionButton, ssToast } from '../mf'
import { Avatar, Icon, ssFont, useReadOnly } from '../ui'
import { fmtNum } from '../depth/charts'
import type { HireCreator } from './intel'

export function Money({ label, className }: { label: string; className?: string }) {
  return <span className={cn('inline-flex items-center gap-[1px] tabular-nums', className)}><span className="text-[.86em] leading-none">{'⃃'}</span>{label}</span>
}

/** What a creator's posts did, in one line. */
export function resultLine(c: HireCreator): string {
  if (c.worked_with?.length) {
    const bits = [`${c.posts} post${c.posts === 1 ? '' : 's'} for ${c.worked_with.map((w) => `@${w}`).slice(0, 2).join(', ')}${c.worked_with.length > 2 ? ` and ${c.worked_with.length - 2} more` : ''}`]
    if (c.views) bits.push(`${fmtNum(c.views)} views`)
    if (c.vs_brand_posts && c.vs_brand_posts >= 1.1) bits.push(`${c.vs_brand_posts.toFixed(1)}x the brand's own posts`)
    return bits.join(', ')
  }
  if (c.mentions == null) return c.price_from_label ? 'In our network, ready to book' : 'In our network'
  const bits = [`${c.mentions} mention${c.mentions === 1 ? '' : 's'}`]
  if (c.views) bits.push(`${fmtNum(c.views)} views for free`)
  else if (c.likes) bits.push(`${fmtNum(c.likes)} likes for free`)
  return bits.join(', ')
}

export function CreatorRow({ c, on, onToggle }: { c: HireCreator; on?: boolean; onToggle?: () => void }) {
  const can = !!c.profile_id && !!onToggle
  return (
    <li>
      <button type="button" disabled={!can} aria-pressed={on} onClick={onToggle}
        className={cn('grid w-full grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 rounded-[20px] border p-3 text-left transition-colors',
          on ? 'border-[var(--ink)] bg-[var(--stage)]' : 'border-[var(--line)] bg-[var(--bg)]', can && 'hover:border-[var(--ink)]', !can && 'cursor-default')}>
        <Avatar src={c.avatar_url} name={c.username} size={44} />
        <span className="grid min-w-0 gap-0.5">
          <b className="truncate text-[15px]">@{c.username}</b>
          <span className="truncate text-[12px] text-[var(--mute)]">{c.followers ? `${fmtNum(c.followers)} followers` : 'Followers not read yet'}</span>
          <span className="text-[13px] text-[var(--ink2)]">{resultLine(c)}</span>
          {!c.profile_id && <span className="text-[12px] text-[var(--mute)]">Not in our network yet. Ask our team in your note and we bring them in.</span>}
        </span>
        <span className="grid justify-items-end gap-1.5">
          {c.price_from_label ? <span className="text-[12px] text-[var(--mute)]">from <Money label={c.price_from_label} className="text-[15px] font-bold text-[var(--ink)]" /></span>
            : c.profile_id ? <span className="text-[12px] text-[var(--mute)]">Price on request</span> : null}
          {can && <span className={cn('grid size-6 place-items-center rounded-full border', on ? 'border-[var(--ink)] bg-[var(--lime)]' : 'border-[var(--line)]')}>{on && <Check className="size-3.5 text-[#111]" />}</span>}
        </span>
      </button>
    </li>
  )
}

export function HireSheet({ open, onOpenChange, title, line, creators, source, preselect }: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; line: string
  creators: HireCreator[]; source: SelectionSource; preselect?: string[]
}) {
  const qc = useQueryClient()
  const readOnly = useReadOnly()
  const [picked, setPicked] = React.useState<Set<string>>(new Set())
  React.useEffect(() => {
    if (!open) return
    const want = new Set((preselect || []).map((h) => h.toLowerCase()))
    const ids = creators.filter((c) => c.profile_id && (want.size ? want.has(c.username.toLowerCase()) : true)).slice(0, 6).map((c) => c.profile_id!)
    setPicked(new Set(ids))
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = (id: string) => setPicked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const chosen = creators.filter((c) => c.profile_id && picked.has(c.profile_id))
  const priced = chosen.filter((c) => c.price_from_aed_cents)
  const from = priced.length === chosen.length && priced.length ? priced.reduce((a, c) => a + (c.price_from_aed_cents || 0), 0) : null

  const go = async () => {
    if (!chosen.length) { ssToast('Pick at least one creator'); return }
    if (fixturesOn()) { ssToast('In review mode nothing is sent'); onOpenChange(false); return }
    const tray = await selectionApi.add(chosen.map((c) => c.profile_id!), source)
    qc.setQueryData(TRAY_KEY, tray)
    onOpenChange(false)
    setTimeout(() => window.dispatchEvent(new Event('ss:open-pricing')), 250)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-[600px]">
        <div className={cn('ss flex h-full flex-col bg-[var(--bg)]', ssFont.variable)}>
          <header className="grid gap-1 border-b border-[var(--line)] px-6 pb-5 pt-6">
            <span className="text-[12px] font-bold uppercase tracking-[.08em] text-[var(--mute)]">Hire the creators behind it</span>
            <SheetTitle className="disp text-[24px] font-bold leading-tight text-[var(--ink)]">{title}</SheetTitle>
            <SheetDescription className="text-[14px] text-[var(--ink2)]">{line}</SheetDescription>
          </header>
          <ul className="grid min-h-0 flex-1 content-start gap-2.5 overflow-y-auto px-6 py-5">
            {creators.map((c) => <CreatorRow key={c.username} c={c} on={!!c.profile_id && picked.has(c.profile_id)} onToggle={c.profile_id ? () => toggle(c.profile_id!) : undefined} />)}
          </ul>
          <footer className="grid gap-3 border-t border-[var(--line)] px-6 py-4">
            <ol className="grid grid-cols-3 gap-2 text-[12px] text-[var(--mute)]">
              {['You choose what you need from each', 'We confirm prices within a working day', 'You approve, we book and track'].map((s, i) => (
                <li key={s} className="flex items-start gap-2"><span className="grid size-5 shrink-0 place-items-center rounded-full bg-[var(--stage)] text-[11px] font-bold text-[var(--ink)]">{i + 1}</span>{s}</li>
              ))}
            </ol>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[13px] text-[var(--mute)]">
                <b className="text-[var(--ink)]">{chosen.length} selected.</b>{' '}
                {from ? <>From <Money label={Intl.NumberFormat('en').format(Math.round(from / 100))} className="font-bold text-[var(--ink)]" /> in total. </> : null}Free to ask; nothing is booked.
              </span>
              {!readOnly && <ActionButton label={`Get pricing for ${chosen.length}`} busyLabel="Adding" doneLabel="Added" tone="lime" resetAfter={0.8}
                onAction={() => go().catch(() => ssToast('Could not add them. Try again.'))} />}
            </div>
          </footer>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export function HireButton({ label = 'Get pricing', onClick }: { label?: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick}
      className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-[14px] font-semibold text-[var(--bg)] transition-transform active:scale-[.98]">
      {label}<Icon name="right" className="!size-4" />
    </button>
  )
}
