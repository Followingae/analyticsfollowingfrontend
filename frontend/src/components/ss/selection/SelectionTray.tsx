'use client'

import { fmtFollowers } from '@/components/ss/depth/charts'
/**
 * The selection tray: one bar at the bottom of every self-serve page, holding the creators picked
 * anywhere (Match, competitors, mentions, deep dives, planner slots). Its one action is
 * "Get pricing for N creators", which opens the review sheet. The tray lives on the server.
 */
import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { Minus, Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import {
  pricingApi, selectionApi, useToggleSelect, useTray, TRAY_KEY, USAGE_HINT, USAGE_SHORT,
  type Deliverable, type PricingLine, type SelectedCreator, type SelectionSource, type Usage,
} from '@/services/ssSelection'
import { ActionButton, HoldToConfirm, PaperEnvelope, Segmented, ToggleSave, ssToast } from '../mf'
import { Avatar, ssFont, useOverview, useReadOnly } from '../ui'
import { fmtNum } from '../depth/charts'

const DELIVERABLES: { key: Deliverable; label: string }[] = [{ key: 'reel', label: 'Reels' }, { key: 'story', label: 'Stories' }, { key: 'post', label: 'Posts' }, { key: 'carousel', label: 'Carousels' }]
const MONTH_OPTS = ['2027-01', '2027-02', '2027-03', '2027-04']
const monthName = (m: string) => new Date(`${m}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })

/** "Add to selection" for one creator, anywhere. Shows its state from the tray. */
export function SelectToggle({ profileId, source, compact }: { profileId: string; source: SelectionSource; compact?: boolean }) {
  const tray = useTray()
  const t = useToggleSelect()
  const readOnly = useReadOnly()
  const on = !!tray.data?.items.some((x) => x.profile_id === profileId)
  if (readOnly) return null
  if (compact) {
    return (
      <button type="button" aria-pressed={on} onClick={() => t.mutate({ id: profileId, on: !on, source })}
        className={cn('inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[12px] font-bold transition-colors',
                      on ? 'border-[var(--ink)] bg-[var(--lime)] text-[#111]' : 'border-[var(--line)] hover:border-[var(--ink)]')}>
        {on ? <><X className="size-3.5" />Selected</> : <><Plus className="size-3.5" />Select</>}
      </button>
    )
  }
  return <ToggleSave key={String(on)} saveLabel="Add to selection" savedLabel="In your selection" on={on} onChange={(v: boolean) => { if (v !== on) t.mutate({ id: profileId, on: v, source }) }} />
}

export function SelectionTray() {
  const tray = useTray()
  const qc = useQueryClient()
  const readOnly = useReadOnly()
  const [open, setOpen] = React.useState(false)
  // Any page can open the pricing sheet after adding creators: window.dispatchEvent(new Event('ss:open-pricing'))
  React.useEffect(() => {
    const f = () => setOpen(true)
    window.addEventListener('ss:open-pricing', f)
    return () => window.removeEventListener('ss:open-pricing', f)
  }, [])
  const items = tray.data?.items || []
  if (readOnly || (!items.length && !open)) return null
  const n = items.length
  return (
    <>
      {n > 0 && !open && (
        <div role="region" aria-label="Your selection" className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 animate-in fade-in slide-in-from-bottom-4 duration-500 print:hidden">
          <div className="flex w-full max-w-[720px] items-center gap-3 rounded-full bg-[#111] py-2 pl-3 pr-2 text-white shadow-[0_18px_50px_-12px_rgba(0,0,0,0.55)] ring-1 ring-white/10">
            <div className="flex -space-x-2.5">
              {items.slice(0, 5).map((c) => <Avatar key={c.profile_id} src={c.avatar} name={c.username || '?'} size={34} className="ring-2 ring-[#111]" />)}
            </div>
            <span className="min-w-0 flex-1 leading-tight">
              <b className="block text-[14px]">{n} creator{n === 1 ? '' : 's'} selected</b>
              <span className="hidden truncate text-[12px] text-white/60 sm:block">{items.slice(0, 3).map((c) => `@${c.username}`).join(', ')}{n > 3 ? ` and ${n - 3} more` : ''}</span>
            </span>
            <button type="button" onClick={async () => { qc.setQueryData(TRAY_KEY, await selectionApi.clear()); ssToast('Selection cleared') }}
              className="hidden h-10 rounded-full px-3 text-[13px] font-semibold text-white/70 hover:text-white sm:block">Clear</button>
            <ActionButton label={`Get pricing for ${n}`} busyLabel="Opening" doneLabel="Opening" tone="lime" resetAfter={0.6} onAction={() => setOpen(true)} />
          </div>
        </div>
      )}
      <PricingSheet open={open} onClose={() => setOpen(false)} items={items} />
    </>
  )
}

type Line = Required<Pick<PricingLine, 'profile_id' | 'deliverables'>> & { month: string; usage_rights: Usage; notes: string }

function PricingSheet({ open, onClose, items }: { open: boolean; onClose: () => void; items: SelectedCreator[] }) {
  const managed = useOverview().data?.plan.key === 'managed'
  const router = useRouter()
  const qc = useQueryClient()
  const [lines, setLines] = React.useState<Record<string, Line>>({})
  const [note, setNote] = React.useState('')
  const [sent, setSent] = React.useState<{ id: string; names: string; by: string } | null>(null)
  const [play, setPlay] = React.useState(0)
  React.useEffect(() => {
    if (!open) return
    setLines((cur) => Object.fromEntries(items.map((c) => [c.profile_id, cur[c.profile_id] || { profile_id: c.profile_id, deliverables: { reel: 1, story: 2 }, month: MONTH_OPTS[0], usage_rights: 'organic_30d', notes: '' }])))
  }, [open, items])
  const set = (id: string, patch: Partial<Line>) => setLines((l) => ({ ...l, [id]: { ...l[id], ...patch } }))
  const count = Object.values(lines).reduce((a, l) => a + Object.values(l.deliverables).reduce((x, y) => x + (y || 0), 0), 0)
  const send = async () => {
    const r = await pricingApi.create(Object.values(lines).map((l) => ({ ...l, notes: l.notes || null })), note || undefined)
    qc.setQueryData(TRAY_KEY, { items: [], count: r.count })
    qc.invalidateQueries({ queryKey: TRAY_KEY })
    qc.invalidateQueries({ queryKey: ['ss', 'pricing'] })
    setSent({ id: r.id, names: items.map((c) => `@${c.username}`).join(', '), by: new Date(r.expected_by).toLocaleString('en-GB', { weekday: 'long', hour: '2-digit', minute: '2-digit' }) })
    setPlay((p) => p + 1)
    ssToast('Sent to Following. Your quote within 24 hours.')
  }
  const close = () => { onClose(); setTimeout(() => setSent(null), 400) }
  return (
    <Sheet open={open} onOpenChange={(o: boolean) => { if (!o) close() }}>
      <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-[640px] [&>button]:hidden">
        <div className={cn('ss h-full overflow-y-auto bg-[var(--bg)]', ssFont.variable)}>
          <div className="grid gap-5 p-5 sm:p-7">
            <header className="flex items-start justify-between gap-3">
              <div className="grid gap-1">
                <SheetTitle className="disp text-[26px] font-extrabold leading-tight">{sent ? 'Sent to Following' : `Get pricing for ${items.length || 'your'} creator${items.length === 1 ? '' : 's'}`}</SheetTitle>
                <SheetDescription className="text-[14px] text-[var(--mute)]">{sent ? `Your quote by ${sent.by}.` : 'Tell us what you need from each. Our team checks availability and sends one quote.'}</SheetDescription>
              </div>
              <button type="button" aria-label="Close" onClick={close} className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--stage)]"><X className="size-4" /></button>
            </header>

            {sent ? (
              <div className="grid gap-5">
                <div className="h-[340px] overflow-hidden rounded-[24px]"><PaperEnvelope heading="Pricing request" names={sent.names} playKey={play} /></div>
                <ol className="grid gap-2 text-[14px]">
                  {['Sent', 'Our team is on it', 'Quote ready', 'You accept'].map((s, k) => (
                    <li key={s} className="flex items-center gap-3"><span className={cn('grid size-7 place-items-center rounded-full text-[12px] font-bold', k === 0 ? 'bg-[var(--lime)] text-[#111]' : 'bg-[var(--stage)] text-[var(--mute)]')}>{k + 1}</span>{s}</li>
                  ))}
                </ol>
                <div className="flex flex-wrap gap-3">
                  <ActionButton label="Track this request" busyLabel="Opening" doneLabel="Opening" resetAfter={1} onAction={() => { close(); router.push(`/match/requests/${sent.id}`) }} />
                  <Link href="/match" onClick={close} className="inline-flex h-11 items-center rounded-full px-4 text-[14px] font-semibold text-[var(--mute)] hover:text-[var(--ink)]">Keep finding creators</Link>
                </div>
              </div>
            ) : (
              <>
                <ul className="grid gap-3">
                  {items.map((c) => {
                    const l = lines[c.profile_id]; if (!l) return null
                    return (
                      <li key={c.profile_id} className="card grid gap-4 p-4">
                        <div className="flex items-center gap-3">
                          <Avatar src={c.avatar} name={c.username || '?'} size={44} />
                          <span className="min-w-0 flex-1"><b className="block truncate text-[15px]">@{c.username}</b><span className="text-[12px] text-[var(--mute)]">{fmtFollowers(c.followers)}{c.source ? `, from ${c.source === 'match' ? 'Creator Match' : c.source === 'competitor' ? 'a competitor' : c.source === 'mention' ? 'your mentions' : c.source}` : ''}</span></span>
                          <button type="button" aria-label={`Remove @${c.username}`} onClick={async () => qc.setQueryData(TRAY_KEY, await selectionApi.remove(c.profile_id))} className="grid size-8 place-items-center rounded-full text-[var(--mute)] hover:bg-[var(--stage)]"><X className="size-4" /></button>
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {DELIVERABLES.map((d) => {
                            const v = l.deliverables[d.key] || 0
                            return (
                              <div key={d.key} className={cn('grid gap-1.5 rounded-2xl p-2.5', v ? 'bg-[var(--stage)]' : 'border border-dashed border-[var(--line)]')}>
                                <span className="text-[12px] font-semibold text-[var(--mute)]">{d.label}</span>
                                <span className="flex items-center justify-between">
                                  <button type="button" aria-label={`Fewer ${d.label}`} disabled={!v} onClick={() => set(c.profile_id, { deliverables: { ...l.deliverables, [d.key]: v - 1 } })} className="grid size-7 place-items-center rounded-full bg-[var(--bg)] disabled:opacity-30"><Minus className="size-3.5" /></button>
                                  <b className="text-[18px] tabular-nums">{v}</b>
                                  <button type="button" aria-label={`More ${d.label}`} disabled={v >= 20} onClick={() => set(c.profile_id, { deliverables: { ...l.deliverables, [d.key]: v + 1 } })} className="grid size-7 place-items-center rounded-full bg-[var(--bg)]"><Plus className="size-3.5" /></button>
                                </span>
                              </div>
                            )
                          })}
                        </div>
                        <div className="grid gap-3 sm:grid-cols-[auto_1fr]">
                          <label className="grid gap-1 text-[12px] font-semibold text-[var(--mute)]">When
                            <select value={l.month} onChange={(e) => set(c.profile_id, { month: e.target.value })} className="h-10 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 text-[13px] text-[var(--ink)]">
                              {MONTH_OPTS.map((m) => <option key={m} value={m}>{monthName(m)}</option>)}</select></label>
                          <div className="grid min-w-0 gap-1 text-[12px] font-semibold text-[var(--mute)]">Usage rights
                            <div className="min-w-0 max-w-full flex-1"><Segmented key={l.usage_rights} options={Object.values(USAGE_SHORT)} value={USAGE_SHORT[l.usage_rights]} onChange={(v: string) => set(c.profile_id, { usage_rights: (Object.keys(USAGE_SHORT) as Usage[]).find((k) => USAGE_SHORT[k] === v)! })} /></div>
                            <span className="text-[11px] font-normal">{USAGE_HINT[l.usage_rights]}</span></div>
                        </div>
                        <input value={l.notes} onChange={(e) => set(c.profile_id, { notes: e.target.value })} maxLength={500} placeholder="A note for this creator (optional)"
                          className="h-10 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 text-[13px] outline-none focus:border-[var(--ink)]" />
                      </li>
                    )
                  })}
                </ul>
                <label className="grid gap-1.5 text-[13px] font-semibold">Anything else for our team
                  <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} placeholder="Launch on 15 January; Arabic and English captions"
                    className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-[14px] outline-none focus:border-[var(--ink)]" /></label>
                <footer className="sticky bottom-0 -mx-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] bg-[var(--bg)] px-5 py-4 sm:-mx-7 sm:px-7">
                  <span className="text-[13px] text-[var(--mute)]"><b className="text-[var(--ink)]">{items.length} creators, {count} pieces of content.</b> {managed ? '' : '10 credits. '}Quote within 24 hours.</span>
                  <HoldToConfirm label="Hold to send" doneLabel="Sent" undoSeconds={0} onConfirm={() => { send().catch(() => ssToast('Could not send. Try again.')) }} />
                </footer>
              </>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
