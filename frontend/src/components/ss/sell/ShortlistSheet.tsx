'use client'

/**
 * ShortlistSheet: any need or finding becomes a creator shortlist, then one pricing request for our team.
 * <ShortlistSheet open onOpenChange need={{ need, formats, country }} findingId? />
 */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { compactNum, dirhams, fixturesOn, ssRaw, SsCreditsError } from '@/services/ssApi'
import { sellApi, type PricingSent, type ShortlistCreator, type ShortlistNeed } from '@/services/ssSell'
import { Avatar, Icon, Write } from '../ui'
import { CreditCost } from '../credits'
import { ActionButton } from '../mf'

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
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="ss w-full gap-0 overflow-hidden border-l border-[var(--line)] bg-[var(--bg)] p-0 sm:max-w-[560px]">
        <SheetHeader className="gap-1 border-b border-[var(--line)] px-6 pb-5 pt-6">
          <span className="text-[12px] font-bold uppercase tracking-[.08em] text-[var(--mute)]">Creators for this</span>
          <SheetTitle className="disp text-[22px] font-bold leading-tight text-[var(--ink)]">{need.need}</SheetTitle>
          {reason && state === 'ready' && <SheetDescription className="text-[14px] text-[var(--ink2)]">{reason}</SheetDescription>}
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {sent ? <Sent sent={sent} count={chosen.length || creators.length} onClose={() => onOpenChange(false)} />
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
      </SheetContent>
    </Sheet>
  )
}

function CreatorRow({ c, on, onToggle }: { c: ShortlistCreator; on: boolean; onToggle: () => void }) {
  return (
    <li>
      <button type="button" onClick={onToggle} aria-pressed={on}
        className={cn('grid w-full gap-3 rounded-[22px] border p-4 text-left transition-colors',
          on ? 'border-[var(--ink)] bg-[var(--bg)]' : 'border-[var(--line)] bg-[var(--stage)] opacity-70 hover:opacity-100')}>
        <div className="flex items-center gap-3">
          <Avatar src={c.avatar_url} name={c.handle} size={48} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[16px] font-semibold">{c.name || `@${c.handle}`}</div>
            <div className="truncate text-[13px] text-[var(--mute)]">
              @{c.handle} · {compactNum(c.followers)} followers{c.engagement_rate != null && <> · {c.engagement_rate.toFixed(1)}% engagement</>}
            </div>
          </div>
          <span className={cn('grid size-7 flex-none place-items-center rounded-full border', on ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line2)]')}>
            {on && <Icon name="check" className="!size-4" />}
          </span>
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
      </button>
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
      <button type="button" className="chip" onClick={onRetry}><Icon name="refresh" className="!size-4" />Try again</button>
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

function Sent({ sent, count, onClose }: { sent: PricingSent; count: number; onClose: () => void }) {
  const hours = sent.expected_reply_hours ?? 24
  return (
    <div className="grid justify-items-start gap-4 py-6">
      <span className="grid size-14 place-items-center rounded-2xl bg-[var(--lime)]"><Icon name="check" /></span>
      <h3 className="disp text-[26px] font-bold leading-tight">Sent to our team</h3>
      <p className="max-w-[42ch] text-[15px] text-[var(--ink2)]">
        {sent.id === 'source' ? 'We will find creators for this' : `We are checking availability and prices for ${count} creator${count === 1 ? '' : 's'}`}.
        You will hear from us within {hours} hours, by email and here in your dashboard.
      </p>
      <ol className="grid gap-2 text-[14px]">
        {['We confirm who is free and their prices', 'You get one quote to approve', 'We book, brief and deliver'].map((t, i) => (
          <li key={t} className="flex items-center gap-3"><span className="grid size-6 place-items-center rounded-full border border-[var(--line2)] text-[12px] font-bold">{i + 1}</span>{t}</li>
        ))}
      </ol>
      <button type="button" className="chip" onClick={onClose}>Done</button>
    </div>
  )
}
