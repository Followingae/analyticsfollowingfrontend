'use client'

/**
 * Ideas, read like a creative director's pitch. Per week: one featured idea (the hook in display
 * type, the brand's own matching post or a format frame, the why with their real number, the day
 * and format, the creators for it as faces with names), then the rest of the week as a tight list.
 * Actions are three: Add to calendar, Swap, Get pricing.
 */
import * as React from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Shuffle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SsCreditsError } from '@/services/ssApi'
import { plannerApi, parse, fmtShort, FORMAT_LABEL, type ItemsResponse, type PlanItemV2 } from '@/services/ssPlanner'
import { ShortlistSheet, sellApi, type SellFormat, type ShortlistNeed } from '@/components/ss/sell'
import { ActionButton, ssToast } from '../../mf'
import { Avatar, CreditsShort } from '../../ui'
import { CreditCost } from '../../credits'
import { fmtNum } from '../../depth/charts'
import { FORMAT_INK, FORMAT_VAR, FormatIcon } from './bits'
import { CardMenu, ChangedContext } from './Tweaks'

const SELL: Record<string, SellFormat> = { reel: 'reel', post: 'post', carousel: 'post', story: 'story' }
const day = (d: string) => parse(d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

/** The one to lead the week: a key date first, then one that wants a creator, then the biggest forecast. */
function featuredOf(list: PlanItemV2[]) {
  return [...list].sort((a, b) =>
    (Number(!!b.key_date) - Number(!!a.key_date)) || (Number(!!b.creator_need) - Number(!!a.creator_need)) ||
    ((b.predicted?.value ?? 0) - (a.predicted?.value ?? 0)))[0]
}

export function IdeasEditorial({ items, swap, onOpen }: { items: PlanItemV2[]; swap?: ItemsResponse['swap']; onOpen: (id: string) => void }) {
  const feed = items.filter((i) => i.type !== 'story').sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const weeks = [...new Set(feed.map((i) => i.week_start))]
  if (!feed.length) return (
    <section className="grid gap-2 py-16">
      <h2 className="disp text-[32px] font-extrabold leading-tight">No ideas this month yet.</h2>
      <p className="max-w-md text-[15px] text-[var(--ink2)]">Move to a month in your plan with the arrows, or add your own post from the week view.</p>
    </section>
  )
  return (
    <div className="grid gap-16 pb-10">
      {weeks.map((w, wi) => {
        const list = feed.filter((i) => i.week_start === w)
        const top = featuredOf(list)
        const rest = list.filter((i) => i.id !== top.id)
        return (
          <section key={w} aria-label={`Week of ${fmtShort(w)}`} className="grid gap-8 lg:grid-cols-[148px_minmax(0,1fr)] lg:gap-10">
            <header className="lg:sticky lg:top-24 lg:self-start">
              <span className="block text-[13px] font-semibold text-[var(--ink2)]">Week of</span>
              <span className="disp block text-[34px] font-extrabold leading-none tracking-[-0.03em] tabular-nums">{fmtShort(w)}</span>
              <span className="mt-2 block text-[13px] text-[var(--ink2)]">{list.length} idea{list.length === 1 ? '' : 's'}</span>
            </header>
            <div className="grid min-w-0 gap-8">
              <Featured it={top} swap={swap} onOpen={onOpen} delay={wi * 60} />
              {rest.length > 0 && (
                <ol className="grid border-t border-[var(--line)]">
                  {rest.map((it) => <Row key={it.id} it={it} onOpen={onOpen} />)}
                </ol>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}

/* ── featured ──────────────────────────────────────────────────────────── */

function useApprove(it: PlanItemV2) {
  const qc = useQueryClient()
  const { mark } = React.useContext(ChangedContext)
  return async () => {
    await plannerApi.patch(it.id, { status: 'approved' })
    mark([it.id]); ssToast(`On the calendar for ${fmtShort(it.date)}`)
    await qc.invalidateQueries({ queryKey: ['ss', 'planner', 'v2'] })
  }
}

function Featured({ it, swap, onOpen, delay }: { it: PlanItemV2; swap?: ItemsResponse['swap']; onOpen: (id: string) => void; delay: number }) {
  const qc = useQueryClient()
  const { mark, ids } = React.useContext(ChangedContext)
  const approve = useApprove(it)
  const [short, setShort] = React.useState<SsCreditsError | null>(null)
  const [swapping, setSwapping] = React.useState(false)
  const placed = it.status !== 'draft'
  const pv = it.predicted
  const doSwap = async () => {
    setSwapping(true)
    try { const r = await plannerApi.regenerate(it.id); mark(r.items.map((x) => x.id)); await qc.invalidateQueries({ queryKey: ['ss', 'planner', 'v2'] }); ssToast('Swapped for a new idea') }
    catch (e) { if (e instanceof SsCreditsError) setShort(e); else ssToast('Could not swap just now') } finally { setSwapping(false) }
  }
  return (
    <article style={{ animationDelay: `${delay}ms` }}
      className={cn('grid gap-8 animate-in fade-in slide-in-from-bottom-2 duration-500 fill-mode-both motion-reduce:animate-none md:grid-cols-[minmax(0,1.45fr)_minmax(220px,0.8fr)] md:gap-10',
        ids.has(it.id) && 'rounded-[28px] bg-[var(--lime2)] p-4 sm:p-6')}>
      <div className="grid min-w-0 content-start gap-5">
        <p className="text-[14px] font-semibold text-[var(--ink2)]">
          {day(it.date)}, {it.time}<span aria-hidden="true" className="mx-2">/</span>{FORMAT_LABEL[it.type]}
          {it.key_date && <><span aria-hidden="true" className="mx-2">/</span><span className="text-[var(--ink)]">{it.key_date}</span></>}
        </p>
        <button type="button" onClick={() => onOpen(it.id)} className="text-left">
          <h3 className="disp text-balance text-[34px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[46px]">{it.hook || it.title}</h3>
          {it.hook && <p className="mt-3 text-[17px] font-semibold text-[var(--ink2)]">{it.title}</p>}
        </button>
        {(it.why || pv) && (
          <p className="max-w-[60ch] text-[16px] leading-relaxed text-[var(--ink)]">
            {it.why}{pv ? <> Forecast <b className="tabular-nums">{fmtNum(pv.low)} to {fmtNum(pv.high)} {pv.metric === 'views' ? 'views' : 'engagements'}</b>, from {pv.basis || 'your own posts'}.</> : null}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          {placed
            ? <span className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--stage)] px-4 text-[14px] font-semibold"><Check className="size-4" strokeWidth={2.6} />On the calendar</span>
            : <ActionButton label="Add to calendar" busyLabel="Adding" doneLabel="Added" icon="check" resetAfter={0} onAction={approve} />}
          {!it.locked && !placed && (
            <span className="inline-flex items-center gap-2">
              <button type="button" onClick={doSwap} disabled={swapping}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--line2)] px-4 text-[14px] font-semibold hover:border-[var(--ink)] disabled:bg-[var(--stage)] disabled:text-[var(--ink2)]">
                <Shuffle className="size-4" />{swapping ? 'Swapping' : 'Swap'}</button>
              {swap && <CreditCost n={swap.cost} state={swapping ? 'charging' : swap.free ? 'free' : 'cost'} size="sm" />}
            </span>
          )}
          <span className="ml-auto"><CardMenu it={it} /></span>
        </div>
        {short && <CreditsShort error={short} onDismiss={() => setShort(null)} />}
        {(it.creator_need || it.collab_slot) && !it.creator && <Creators it={it} />}
      </div>
      <Visual it={it} onOpen={() => onOpen(it.id)} />
    </article>
  )
}

/** The brand's own matching post in the format's frame; with no post, the frame itself. */
function Visual({ it, onOpen }: { it: PlanItemV2; onOpen: () => void }) {
  const tall = it.type === 'reel' || it.type === 'story'
  const img = it.thumb?.url
  const frame = (
    <span className={cn('relative block overflow-hidden rounded-[26px] shadow-[0_18px_40px_-18px_rgba(13,15,18,0.35)]', tall ? 'aspect-[9/16]' : it.type === 'carousel' ? 'aspect-[4/5]' : 'aspect-square')}
      style={{ background: FORMAT_INK[it.type] }}>
      {img
        ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={img} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
        : <span className="absolute inset-0 grid place-items-center" style={{ color: FORMAT_VAR[it.type] }}><FormatIcon type={it.type} className="size-12" /></span>}
      {it.type === 'reel' && it.duration_s ? <span className="absolute bottom-3 right-3 rounded-full bg-[#0d0f12]/75 px-2 py-0.5 text-[12px] font-semibold tabular-nums text-white">0:{String(it.duration_s).padStart(2, '0')}</span> : null}
      {it.type === 'carousel' && <span className="absolute inset-x-0 bottom-3 flex justify-center gap-1">{[0, 1, 2, 3].map((k) => <span key={k} className={cn('size-1.5 rounded-full', k ? 'bg-white/60' : 'bg-white')} />)}</span>}
    </span>
  )
  return (
    <button type="button" onClick={onOpen} className="group relative mx-auto w-full max-w-[300px] self-start text-left md:mt-8">
      {it.type === 'carousel' && <>
        <span aria-hidden="true" className="absolute inset-0 translate-x-4 translate-y-3 rotate-[4deg] rounded-[26px] bg-[var(--line2)]" />
        <span aria-hidden="true" className="absolute inset-0 translate-x-2 translate-y-1.5 rotate-[2deg] rounded-[26px] bg-[var(--line)]" />
      </>}
      <span className="relative block transition-transform duration-500 ease-out group-hover:-translate-y-1">{frame}</span>
      {img && <span className="mt-3 block text-[12px] font-semibold text-[var(--ink2)]">{it.thumb?.posted ? 'Posted' : 'Your post this is built on'}{it.thumb?.er_pct != null ? `, ${it.thumb.er_pct.toFixed(1)}% engagement` : ''}</span>}
    </button>
  )
}

/** Creators for this idea, as people: faces, names, handles. Pricing is free to ask. */
function Creators({ it }: { it: PlanItemV2 }) {
  const [open, setOpen] = React.useState(false)
  const need: ShortlistNeed = { need: it.creator_need || `${FORMAT_LABEL[it.type]}: ${it.title}`, formats: SELL[it.type] ? [SELL[it.type]] : undefined }
  const q = useQuery({ queryKey: ['ss', 'shortlist', need.need, it.type], queryFn: () => sellApi.shortlist(need), staleTime: 600_000, retry: 0 })
  const list = q.data?.creators || []
  if (q.isError || (!q.isLoading && !list.length)) return null
  return (
    <div className="grid gap-4 border-t border-[var(--line)] pt-5">
      <p className="text-[14px] font-semibold">Made with a creator, this lands harder. {q.data?.reason ? <span className="font-normal text-[var(--ink2)]">{q.data.reason}</span> : null}</p>
      <ul className="grid gap-3 sm:grid-cols-3">
        {q.isLoading ? [0, 1, 2].map((k) => <li key={k} className="h-16 animate-pulse rounded-2xl bg-[var(--stage)]" />)
          : list.slice(0, 3).map((c) => (
            <li key={c.handle} className="flex min-w-0 items-center gap-3">
              <Avatar src={c.avatar_url} name={c.handle} size={52} />
              <span className="grid min-w-0">
                <b className="truncate text-[14px]">{c.name || c.handle}</b>
                <span className="truncate text-[13px] text-[var(--ink2)]">@{c.handle}{c.followers ? `, ${fmtNum(c.followers)}` : ''}</span>
              </span>
            </li>
          ))}
      </ul>
      {list.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <ActionButton label="Get pricing for creators" busyLabel="Opening" doneLabel="Open" icon="none" tone="light" resetAfter={0.4} onAction={() => setOpen(true)} />
          <CreditCost n={0} state="free" size="sm" note="no credits to ask" />
        </div>
      )}
      <ShortlistSheet open={open} onOpenChange={setOpen} need={need} prefill={q.data ? { state: 'ready', creators: list, reason: q.data.reason } : undefined} />
    </div>
  )
}

/* ── the rest of the week ──────────────────────────────────────────────── */

function Row({ it, onOpen }: { it: PlanItemV2; onOpen: (id: string) => void }) {
  const approve = useApprove(it)
  const { ids } = React.useContext(ChangedContext)
  const [busy, setBusy] = React.useState(false)
  return (
    <li className={cn('grid grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-4 border-b border-[var(--line)] py-4 sm:grid-cols-[88px_56px_minmax(0,1fr)_auto]', ids.has(it.id) && 'bg-[var(--lime2)]')}>
      <span className="text-[13px] font-semibold tabular-nums text-[var(--ink2)]">{parse(it.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' })}<br />{it.time}</span>
      <span className="relative hidden size-14 overflow-hidden rounded-[12px] sm:block" style={{ background: FORMAT_INK[it.type] }}>
        {it.thumb?.url
          ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={it.thumb.url} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
          : <span className="absolute inset-0 grid place-items-center" style={{ color: FORMAT_VAR[it.type] }}><FormatIcon type={it.type} className="size-5" /></span>}
      </span>
      <button type="button" onClick={() => onOpen(it.id)} className="grid min-w-0 text-left">
        <b className="text-[17px] leading-snug tracking-[-0.01em]">{it.hook || it.title}</b>
        <span className="truncate text-[13px] text-[var(--ink2)]">{FORMAT_LABEL[it.type]}{it.key_date ? `, ${it.key_date}` : ''}{it.creator_need ? ', with a creator' : ''}</span>
      </button>
      <span className="flex items-center gap-1.5">
        {it.status !== 'draft'
          ? <span className="inline-flex items-center gap-1 text-[13px] font-semibold"><Check className="size-4" />On the calendar</span>
          : <button type="button" disabled={busy} onClick={async () => { setBusy(true); try { await approve() } catch { ssToast('Could not add that') } finally { setBusy(false) } }}
              className="h-9 rounded-full border border-[var(--line2)] px-3.5 text-[13px] font-semibold hover:border-[var(--ink)] disabled:bg-[var(--stage)] disabled:text-[var(--ink2)]">{busy ? 'Adding' : 'Add to calendar'}</button>}
        <CardMenu it={it} />
      </span>
    </li>
  )
}
