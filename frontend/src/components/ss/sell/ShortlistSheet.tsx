'use client'

/**
 * ShortlistSheet: any need or finding becomes a creator shortlist, then one pricing request for our team.
 * <ShortlistSheet open onOpenChange need={{ need, formats, country }} findingId? />
 */
import * as React from 'react'
import { motion } from 'motion/react'
import { useQuery } from '@tanstack/react-query'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { compactNum, dirhams, fixturesOn, ssRaw, SsCreditsError } from '@/services/ssApi'
import { sellApi, type PricingSent, type ShortlistCreator, type ShortlistNeed } from '@/services/ssSell'
import { Avatar, Icon, Write } from '../ui'
import { ssToast } from '../mf'
import { CreditCost } from '../credits'
import { ActionButton, ToggleSave } from '../mf'

export interface ShortlistSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  need: ShortlistNeed
  /** Carried into the pricing request so our team sees which finding it came from. */
  findingId?: string | null
  /** Review mode: render this state without calling the server. */
  prefill?: { state: 'loading' | 'ready' | 'empty' | 'error' | 'sent'; creators?: ShortlistCreator[]; reason?: string }
}

export function ShortlistSheet({ open, onOpenChange, need, findingId, prefill }: ShortlistSheetProps) {
  const q = useQuery({
    queryKey: ['ss', 'shortlist', need.need, need.niche, need.country, (need.formats || []).join(',')],
    queryFn: () => sellApi.shortlist(need),
    enabled: open && !prefill, staleTime: 10 * 60_000, retry: 0,
  })
  const [picked, setPicked] = React.useState<Set<string>>(new Set())
  const [sent, setSent] = React.useState<PricingSent | null>(prefill?.state === 'sent' ? { id: 'review', status: 'sent', expected_reply_hours: 24 } : null)
  const creators = prefill?.creators ?? q.data?.creators ?? []
  const reason = prefill?.reason ?? q.data?.reason
  const state = prefill?.state ?? (q.isLoading ? 'loading' : q.isError ? 'error' : creators.length ? 'ready' : 'empty')

  // Everyone starts selected: the shortlist is our pick; untick to drop someone.
  React.useEffect(() => { setPicked(new Set(creators.map((c) => c.profile_id))) }, [creators.map((c) => c.profile_id).join('|')]) // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => { if (!open && !prefill) setSent(null) }, [open, prefill])

  const toggle = (id: string) => setPicked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const chosen = creators.filter((c) => picked.has(c.profile_id))
  const priced = chosen.map((c) => c.price_from_aed_cents).filter((v): v is number => v != null)
  const fromTotal = priced.length === chosen.length && priced.length ? priced.reduce((a, b) => a + b, 0) : null

  return (
    !open ? null :
    <section className="overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--bg)] animate-in fade-in slide-in-from-top-2 duration-300" aria-label={need.need}>
        <header className="flex items-start justify-between gap-4 border-b border-[var(--line)] px-6 pb-5 pt-6">
          <h3 className="disp text-[22px] font-bold leading-tight text-[var(--ink)]">{need.need}</h3>
          <button type="button" onClick={() => onOpenChange(false)} aria-label="Close" className="grid size-9 shrink-0 place-items-center rounded-full text-[18px] text-[var(--mute)] hover:bg-[var(--stage)] hover:text-[var(--ink)]">×</button>
        </header>

        <div className="px-6 py-5">
          {sent ? <Sent sent={sent} count={chosen.length || creators.length} creators={chosen.length ? chosen : creators} onClose={() => onOpenChange(false)} />
            : state === 'loading' ? <Loading />
              : state === 'error' ? <Problem error={q.error} onRetry={() => q.refetch()} />
                : state === 'empty' ? <Empty need={need.need} findingId={findingId} onSent={setSent} />
                  : (
                    <ul className="grid gap-3">
                      {creators.map((c) => <CreatorRow key={c.profile_id} c={c} on={picked.has(c.profile_id)} onToggle={() => toggle(c.profile_id)} />)}
                    </ul>
                  )}
        </div>

        {!sent && state === 'ready' && (
          <div className="flex flex-wrap items-center gap-4 border-t border-[var(--line)] bg-[var(--bg)] px-6 py-4">
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-semibold">{chosen.length} of {creators.length} creators</div>
              <div className="text-[13px] text-[var(--mute)]">
                {fromTotal != null ? <>From {dirhams(fromTotal)} together. Our team confirms dates and the final quote.</> : 'Our team confirms availability, dates and the quote.'}
              </div>
            </div>
            <Write>
              <ActionButton label="Get pricing" busyLabel="Sending" doneLabel="Sent" icon="check" resetAfter={0}
                onAction={async () => {
                  if (!chosen.length) throw new Error('none')
                  if (prefill) { setSent({ id: 'review', status: 'sent', expected_reply_hours: 24 }); return }
                  setSent(await sellApi.requestPricing({ need: need.need, finding_id: findingId, profile_ids: chosen.map((c) => c.profile_id), formats: need.formats }))
                }} />
            </Write>
          </div>
        )}
    </section>
  )
}

function CreatorRow({ c, on, onToggle }: { c: ShortlistCreator; on: boolean; onToggle: () => void }) {
  return (
    <li>
      <div
        className={cn('grid w-full gap-3 rounded-[22px] border p-4 text-left transition-colors',
          on ? 'border-[var(--ink)] bg-[var(--bg)]' : 'border-[var(--line)] bg-[var(--stage)]')}>
        <div className="flex items-center gap-3">
          <Avatar src={c.avatar_url} name={c.handle} size={48} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[16px] font-semibold">{c.name || `@${c.handle}`}</div>
            <div className="truncate text-[13px] text-[var(--mute)]">
              @{c.handle} · {compactNum(c.followers)} followers{c.engagement_rate != null && <> · {c.engagement_rate.toFixed(1)}% engagement</>}
            </div>
          </div>
          <ToggleSave saveLabel="Add" savedLabel="Added" on={on} onChange={(v: boolean) => { if (v !== on) onToggle() }} />
        </div>
        <p className="text-[14px] leading-snug text-[var(--ink2)]">{c.why}</p>
        <div className="flex items-end justify-between gap-3">
          <div className="flex gap-1.5">
            {c.sample_posts.slice(0, 3).map((p) => (
              <span key={p.thumb} className="relative block h-[72px] w-[58px] overflow-hidden rounded-[10px] bg-[var(--stage)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.thumb} alt="" loading="lazy" className="size-full object-cover" onError={(e) => { (e.currentTarget.parentElement as HTMLElement).style.display = 'none' }} />
                {p.views != null && <span className="absolute bottom-1 left-1 rounded-full bg-[var(--bg)] px-1.5 text-[10px] font-bold">{compactNum(p.views)}</span>}
              </span>
            ))}
            {!c.sample_posts.length && c.niches.slice(0, 3).map((n) => <span key={n} className="chip !text-[12px]">{n}</span>)}
          </div>
          <div className="text-right">
            <div className="text-[11px] font-semibold uppercase tracking-[.06em] text-[var(--mute)]">From</div>
            <div className="disp text-[18px] font-bold">{c.price_from_aed_cents != null ? dirhams(c.price_from_aed_cents) : 'On request'}</div>
          </div>
        </div>
      </div>
    </li>
  )
}

function Loading() {
  return (
    <div className="grid gap-3" aria-busy="true">
      <p className="text-[14px] text-[var(--mute)]">Picking creators from our network who fit this.</p>
      {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[178px] rounded-[22px]" />)}
    </div>
  )
}

function Problem({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  if (error instanceof SsCreditsError) {
    return (
      <div className="grid justify-items-start gap-3 rounded-[22px] bg-[var(--stage)] p-6">
        <Icon name="coins" />
        <div className="text-[17px] font-semibold">You are out of credits</div>
        <p className="text-[14px] text-[var(--ink2)]">Top up to see creators for this. Pricing requests stay free.</p>
        <CreditCost n={error.required} state="short" balance={error.balance} />
      </div>
    )
  }
  return (
    <div className="grid justify-items-start gap-3 rounded-[22px] bg-[var(--stage)] p-6">
      <Icon name="alert" />
      <div className="text-[17px] font-semibold">The shortlist did not load</div>
      <p className="text-[14px] text-[var(--ink2)]">Nothing was charged. Try again in a moment.</p>
      <ActionButton label="Try again" busyLabel="Loading" doneLabel="Loaded" tone="light" onAction={onRetry} />
    </div>
  )
}

function Empty({ need, findingId, onSent }: { need: string; findingId?: string | null; onSent: (s: PricingSent) => void }) {
  return (
    <div className="grid justify-items-start gap-3 rounded-[22px] bg-[var(--stage)] p-6">
      <Icon name="users" />
      <div className="text-[17px] font-semibold">Our team will source these for you</div>
      <p className="text-[14px] text-[var(--ink2)]">No creator in our network fits this closely enough yet. Send it to us and we come back with names and prices within a day.</p>
      <Write><ActionButton label="Ask our team" busyLabel="Sending" doneLabel="Sent" icon="check" resetAfter={0}
        onAction={async () => {
          if (!fixturesOn()) await ssRaw('/ss/upsell', { method: 'POST', body: JSON.stringify({ moment: 'pricing_request', payload: { need, finding_id: findingId } }) })
          onSent({ id: 'source', status: 'sent', expected_reply_hours: 24 })
        }} /></Write>
    </div>
  )
}

function Sent({ sent, count, onClose, creators = [] }: { sent: PricingSent; count: number; onClose: () => void; creators?: ShortlistCreator[] }) {
  const hours = sent.expected_reply_hours ?? 24
  React.useEffect(() => { ssToast(sent.id === 'source' ? 'Sent. Our team is sourcing creators.' : `Pricing requested for ${count} creator${count === 1 ? '' : 's'}`) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const steps = ['Requested', 'Team confirms prices', 'Quote to approve', 'Booked']
  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      className="grid justify-items-center gap-5 py-8 text-center">
      <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 16, delay: 0.1 }}
        className="grid size-16 place-items-center rounded-full bg-[#d7f25c] text-[#0d0f12] shadow-[0_0_0_10px_rgba(215,242,92,.25)]">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
      </motion.span>
      <h3 className="disp text-[28px] font-bold leading-tight">{sent.id === 'source' ? 'We are on it' : `Pricing requested for ${count}`}</h3>
      {creators.length > 0 && <div className="flex -space-x-3">{creators.slice(0, 6).map((c) => <span key={c.profile_id} className="rounded-full ring-2 ring-[var(--bg)]"><Avatar src={c.avatar_url} name={c.name || c.handle} size={40} /></span>)}</div>}
      <p className="m-0 text-[15px] text-[var(--ink2)]">Reply within {hours} hours, by email and on your dashboard.</p>
      <ol className="flex w-full max-w-[560px] items-start">
        {steps.map((t, i) => (
          <li key={t} className="relative grid flex-1 justify-items-center gap-2 text-[12px] font-semibold">
            {i > 0 && <span className={'absolute right-1/2 top-3 h-0.5 w-full ' + (i === 1 ? 'bg-[#d7f25c]' : 'bg-[var(--line)]')} aria-hidden />}
            <span className={'relative z-10 grid size-6 place-items-center rounded-full text-[11px] font-bold ' + (i === 0 ? 'bg-[#d7f25c] text-[#0d0f12]' : i === 1 ? 'border-2 border-[#d7f25c] bg-[var(--bg)]' : 'border border-[var(--line2)] bg-[var(--bg)] text-[var(--mute)]')}>{i === 0 ? '✓' : i + 1}</span>
            <span className={i <= 1 ? '' : 'text-[var(--mute)]'}>{t}</span>
          </li>
        ))}
      </ol>
      <button type="button" onClick={onClose} className="h-10 rounded-full border border-[var(--line2)] px-5 text-[14px] font-semibold hover:bg-[var(--stage)]">Done</button>
    </motion.div>
  )
}
