'use client'

import { fmtPct } from '@/components/ss/depth/charts'
import { fmtFollowers } from '@/components/ss/depth/charts'
/**
 * The post editor drawer: caption with a live count, hashtags, format and slot, the reference
 * post, the creator, status, the forecast, the team's comments, regenerate, and approve with
 * hold-to-confirm. Portalled, so it carries its own .ss scope.
 */
import * as React from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, RefreshCw, Send, Sparkles, UserPlus, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import {
  plannerApi, parse, FORMAT_LABEL, STATUSES, STATUS_LABEL, type Format, type ItemStatus, type PlanItemV2,
} from '@/services/ssPlanner'
import { ActionButton, HoldToConfirm, Segmented, ssToast } from '../../mf'
import { fmtNum } from '../../depth/charts'
import { Avatar, ssFont, useReadOnly } from '../../ui'
import { FormatDot } from './bits'

const LIMIT = 2200
const FORMATS: Format[] = ['reel', 'carousel', 'post', 'story']

export function PostEditor({ item, onClose, onPickCreator, neighbours, onNav }: {
  item: PlanItemV2 | null; onClose: () => void; onPickCreator: (it: PlanItemV2) => void
  neighbours: { prev: string | null; next: string | null }; onNav: (id: string) => void
}) {
  return (
    <Sheet open={!!item} onOpenChange={(o: boolean) => { if (!o) onClose() }}>
      <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-[600px] [&>button]:hidden">
        <div className={cn('ss h-full overflow-y-auto bg-[var(--bg)]', ssFont.variable)}>
          {item && <Body key={item.id} it={item} onClose={onClose} onPickCreator={onPickCreator} neighbours={neighbours} onNav={onNav} />}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function Body({ it, onClose, onPickCreator, neighbours, onNav }: {
  it: PlanItemV2; onClose: () => void; onPickCreator: (it: PlanItemV2) => void
  neighbours: { prev: string | null; next: string | null }; onNav: (id: string) => void
}) {
  const qc = useQueryClient()
  const readOnly = useReadOnly()
  const [d, setD] = React.useState({ title: it.title, caption: it.caption, hashtags: it.hashtags, date: it.date, time: it.time, type: it.type })
  const [tag, setTag] = React.useState('')
  const [note, setNote] = React.useState('')
  const dirty = d.title !== it.title || d.caption !== it.caption || d.date !== it.date || d.time !== it.time || d.type !== it.type || d.hashtags.join() !== it.hashtags.join()
  const comments = useQuery({ queryKey: ['ss', 'planner', 'v2', 'comments', it.id], queryFn: () => plannerApi.comments(it.id) })
  const refresh = () => qc.invalidateQueries({ queryKey: ['ss', 'planner', 'v2'] })
  const save = async (extra: Partial<{ status: ItemStatus }> = {}) => {
    await plannerApi.patch(it.id, { ...(dirty ? d : {}), ...extra })
    refresh()
  }
  const posted = it.status === 'posted'
  const pv = it.predicted, ac = it.actual
  const actual = pv?.metric === 'views' ? ac?.views : ac?.engagement
  const field = 'w-full rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-[14px] outline-none focus:border-[var(--ink)]'
  const chars = d.caption.length

  return (
    <div className="grid gap-5 p-5 sm:p-6">
      <header className="flex items-center gap-2">
        <span className="flex items-center gap-2 text-[13px] font-semibold text-[var(--mute)]"><FormatDot type={d.type} />{FORMAT_LABEL[d.type]}, {parse(d.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} {d.time}</span>
        <span className="ml-auto flex items-center gap-1">
          <button type="button" aria-label="Previous post" disabled={!neighbours.prev} onClick={() => neighbours.prev && onNav(neighbours.prev)} className="grid size-9 place-items-center rounded-full border border-[var(--line)] disabled:opacity-30"><ChevronLeft className="size-4" /></button>
          <button type="button" aria-label="Next post" disabled={!neighbours.next} onClick={() => neighbours.next && onNav(neighbours.next)} className="grid size-9 place-items-center rounded-full border border-[var(--line)] disabled:opacity-30"><ChevronRight className="size-4" /></button>
          <button type="button" aria-label="Close" onClick={onClose} className="grid size-9 place-items-center rounded-full bg-[var(--stage)]"><X className="size-4" /></button>
        </span>
      </header>
      <SheetTitle className="sr-only">{it.title}</SheetTitle>
      <SheetDescription className="sr-only">Edit this planned post</SheetDescription>

      <input value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} disabled={readOnly || posted} aria-label="Title"
        className="disp w-full bg-transparent text-[26px] font-extrabold leading-tight outline-none" />

      <div className="grid gap-2">
        <span className="text-[12px] font-semibold text-[var(--mute)]">Status</span>
        <div className="max-w-full overflow-x-auto">
          <Segmented options={STATUSES.map((s) => STATUS_LABEL[s])} value={STATUS_LABEL[it.status]}
            onChange={(v: string) => { const s = STATUSES.find((x) => STATUS_LABEL[x] === v)!; if (s !== it.status && !readOnly) save({ status: s }).then(() => ssToast(`Marked ${v.toLowerCase()}`)) }} />
        </div>
      </div>

      <p className="flex gap-2 rounded-2xl bg-[var(--lime)] p-3 text-[13px] font-semibold text-[#111]"><Sparkles className="mt-0.5 size-4 shrink-0" />{it.why}</p>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <label className="grid gap-1 text-[12px] font-semibold text-[var(--mute)]">Format
          <select value={d.type} onChange={(e) => setD({ ...d, type: e.target.value as Format })} disabled={readOnly || posted} className={cn(field, 'h-11 py-0')}>
            {FORMATS.map((f) => <option key={f} value={f}>{FORMAT_LABEL[f]}</option>)}</select></label>
        <label className="grid gap-1 text-[12px] font-semibold text-[var(--mute)]">Day<input type="date" value={d.date} onChange={(e) => setD({ ...d, date: e.target.value })} disabled={readOnly || posted} className={cn(field, 'h-11 py-0')} /></label>
        <label className="grid gap-1 text-[12px] font-semibold text-[var(--mute)]">Time<input type="time" value={d.time} onChange={(e) => setD({ ...d, time: e.target.value })} disabled={readOnly || posted} className={cn(field, 'h-11 py-0')} /></label>
      </div>
      {it.slot_score != null && <p className="-mt-2 text-[12px] text-[var(--mute)]">This slot scores <b className="text-[var(--ink)]">{it.slot_score} of 100</b> on your own posts.</p>}

      <label className="grid gap-1.5">
        <span className="flex items-baseline justify-between text-[12px] font-semibold text-[var(--mute)]">Caption
          <span className={cn('tabular-nums', chars > 60 && chars <= LIMIT && 'text-[var(--mute)]', chars > LIMIT && 'text-[#e5484d]')}>{chars} / {LIMIT}{chars <= 60 ? ', short captions do 8% better' : ''}</span></span>
        <textarea rows={5} value={d.caption} onChange={(e) => setD({ ...d, caption: e.target.value })} disabled={readOnly || posted} className={field} />
      </label>

      <div className="grid gap-2">
        <span className="text-[12px] font-semibold text-[var(--mute)]">Hashtags</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {d.hashtags.map((h) => (
            <span key={h} className="chip inline-flex items-center gap-1">#{h}{!readOnly && !posted && <button type="button" aria-label={`Remove ${h}`} onClick={() => setD({ ...d, hashtags: d.hashtags.filter((x) => x !== h) })}><X className="size-3" /></button>}</span>
          ))}
          {!readOnly && !posted && (
            <input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="Add a hashtag" aria-label="Add a hashtag"
              onKeyDown={(e) => { if (e.key === 'Enter' && tag.trim()) { e.preventDefault(); setD({ ...d, hashtags: [...new Set([...d.hashtags, tag.trim().replace(/^#/, '')])] }); setTag('') } }}
              className="h-8 w-36 rounded-full border border-dashed border-[var(--line)] bg-transparent px-3 text-[12px] outline-none focus:border-[var(--ink)]" />
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid content-start gap-2">
          <span className="text-[12px] font-semibold text-[var(--mute)]">Make it like this</span>
          {it.thumb ? (
            <div className="relative overflow-hidden rounded-2xl bg-[var(--stage)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={it.thumb.url} alt="Your post this one is modelled on" className="aspect-[4/5] w-full object-cover" />
              {it.thumb.er_pct != null && <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white">{fmtPct(it.thumb.er_pct)} engagement</span>}
            </div>
          ) : <p className="rounded-2xl bg-[var(--stage)] p-4 text-[13px] text-[var(--mute)]">Stories have no reference post.</p>}
          <p className="text-[12px] text-[var(--mute)]">Files are added when this post goes into a brief.</p>
        </div>
        <div className="grid content-start gap-3">
          <div className="grid gap-2">
            <span className="text-[12px] font-semibold text-[var(--mute)]">Creator</span>
            {it.creator ? (
              <div className="flex items-center gap-3 rounded-2xl bg-[var(--stage)] p-3">
                <Avatar src={it.creator.avatar} name={it.creator.username} size={40} />
                <span className="min-w-0"><b className="block truncate text-[14px]">@{it.creator.username}</b><span className="text-[12px] text-[var(--mute)]">{fmtFollowers(it.creator.followers)}</span></span>
              </div>
            ) : it.collab_slot ? (
              <button type="button" onClick={() => onPickCreator(it)} className="flex items-center gap-2 rounded-2xl border-2 border-dashed border-[var(--ink)] p-3 text-left text-[13px] font-bold hover:bg-[var(--lime)]">
                <UserPlus className="size-4" />Pick a creator<span className="ml-auto text-[12px] font-semibold text-[var(--mute)]">matches ready</span></button>
            ) : <p className="text-[13px] text-[var(--mute)]">Made by your team.</p>}
          </div>
          {pv && (
            <div className="grid gap-2 rounded-2xl bg-[var(--stage)] p-3">
              <span className="text-[12px] font-semibold text-[var(--mute)]">{posted ? 'Forecast vs actual' : 'Forecast'}</span>
              <b className="disp text-[22px] font-extrabold tabular-nums">{posted && actual != null ? fmtNum(actual) : `~${fmtNum(pv.value)}`} <span className="text-[13px] font-semibold text-[var(--mute)]">{pv.metric}</span></b>
              <Range low={pv.low} high={pv.high} value={posted && actual != null ? actual : pv.value} />
              <span className="text-[11px] text-[var(--mute)]">Likely {fmtNum(pv.low)} to {fmtNum(pv.high)}, from {pv.basis || 'your own posts'}</span>
            </div>
          )}
        </div>
      </div>

      <section className="grid gap-3">
        <b className="text-[15px]">Team comments</b>
        {(comments.data?.items || []).map((c) => (
          <div key={c.id} className="grid gap-0.5 rounded-2xl bg-[var(--stage)] px-4 py-3">
            <span className="text-[12px] font-semibold text-[var(--mute)]">{c.author}, {new Date(c.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
            <span className="text-[14px]">{c.text}</span>
          </div>
        ))}
        {!comments.data?.items.length && <p className="text-[13px] text-[var(--mute)]">No comments yet. Ask your team what they think.</p>}
        {!readOnly && (
          <form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (!note.trim()) return; await plannerApi.comment(it.id, note.trim()); setNote(''); comments.refetch(); refresh() }}>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Write a comment" aria-label="Write a comment" className={cn(field, 'h-11 py-0')} />
            <button type="submit" aria-label="Send comment" disabled={!note.trim()} className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--ink)] text-[var(--bg)] disabled:opacity-40"><Send className="size-4" /></button>
          </form>
        )}
      </section>

      {!readOnly && !posted && (
        <footer className="sticky bottom-0 -mx-5 flex flex-wrap items-center gap-3 border-t border-[var(--line)] bg-[var(--bg)] px-5 py-4 sm:-mx-6 sm:px-6">
          <button type="button" onClick={async () => { const r = await plannerApi.regenerate(it.id); refresh(); const n = r.items[0]; if (n) setD((x) => ({ ...x, title: n.title, caption: n.caption })); ssToast('Rewritten. Free within 24 hours of the plan.') }}
            className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[var(--line)] px-4 text-[13px] font-semibold hover:border-[var(--ink)]"><RefreshCw className="size-3.5" />Rewrite</button>
          {dirty && <ActionButton label="Save changes" busyLabel="Saving" doneLabel="Saved" icon="save" onAction={async () => { await save(); ssToast('Saved') }} />}
          <span className="ml-auto">
            {it.status === 'draft' ? <HoldToConfirm label="Hold to approve" doneLabel="Approved" undoSeconds={4} onConfirm={() => { save({ status: 'approved' }).then(() => ssToast('Approved')) }} onUndo={() => { save({ status: 'draft' }) }} />
              : <span className="text-[13px] font-semibold text-[var(--mute)]">{STATUS_LABEL[it.status]}</span>}
          </span>
        </footer>
      )}
    </div>
  )
}

/** Where the forecast (or the actual) sits in the likely range. */
function Range({ low, high, value }: { low: number; high: number; value: number }) {
  const lo = low * 0.6, hi = high * 1.4
  const pos = (v: number) => `${Math.max(0, Math.min(100, ((v - lo) / (hi - lo)) * 100))}%`
  return (
    <div className="relative h-2 rounded-full bg-[var(--line)]">
      <span className="absolute inset-y-0 rounded-full bg-[var(--ink)]/30" style={{ left: pos(low), right: `calc(100% - ${pos(high)})` }} />
      <span className="absolute -top-1 size-4 -translate-x-1/2 rounded-full border-2 border-[var(--bg)] bg-[var(--ink)]" style={{ left: pos(value) }} />
    </div>
  )
}
