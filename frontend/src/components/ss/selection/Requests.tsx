'use client'

import { fmtFollowers } from '@/components/ss/depth/charts'
/**
 * /match/requests: every pricing request and where it is (Sent, Our team is on it, Quote ready,
 * Accepted). /match/requests/[id]: one request, its quote, Accept or Decline.
 */
import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Clock, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import {
  pricingApi, dirham, PRICING_STEPS, USAGE_LABEL, type PricingDetail, type PricingStatus, type PricingSummary,
} from '@/services/ssSelection'
import { ActionButton, HoldToConfirm, ssToast } from '../mf'
import { Crumbs, Block } from '../depth/kit'
import { fmtNum } from '../depth/charts'
import { Avatar, ErrorState, useReadOnly } from '../ui'

const STATUS_TEXT: Record<PricingStatus, string> = { sent: 'Sent', in_progress: 'Our team is on it', quote_ready: 'Quote ready', accepted: 'Accepted', declined: 'Declined' }
const when = (s: string) => new Date(s).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const DLABEL: Record<string, string> = { reel: 'Reel', story: 'Story', post: 'Post', carousel: 'Carousel' }
const DPLURAL: Record<string, string> = { reel: 'Reels', story: 'Stories', post: 'Posts', carousel: 'Carousels' }

/** The four steps as one track; declined ends it after the quote. */
export function Track({ status }: { status: PricingStatus }) {
  const at = status === 'declined' ? 2 : PRICING_STEPS.findIndex((s) => s.key === status)
  return (
    <ol className="grid grid-cols-4 gap-1.5" aria-label={`Status: ${STATUS_TEXT[status]}`}>
      {PRICING_STEPS.map((s, k) => {
        const done = k < at || (k === at && status === 'accepted'), now = k === at && status !== 'accepted'
        const last = k === 3 && status === 'declined'
        return (
          <li key={s.key} className="grid gap-1.5">
            <span className={cn('h-1.5 rounded-full', done ? 'bg-[var(--ink)]' : now ? 'bg-[var(--lime)]' : 'bg-[var(--line)]', last && 'bg-[#e5484d]/50')} />
            <span className={cn('text-[11px] font-semibold leading-tight', done || now ? 'text-[var(--ink)]' : 'text-[var(--mute)]')}>{last ? 'Declined' : s.label}</span>
          </li>
        )
      })}
    </ol>
  )
}

export function RequestsList() {
  const router = useRouter()
  const q = useQuery({ queryKey: ['ss', 'pricing', 'list'], queryFn: pricingApi.list, refetchInterval: 60_000 })
  if (q.isLoading) return <div className="grid gap-3">{[0, 1, 2].map((k) => <Skeleton key={k} className="h-[120px] rounded-[24px]" />)}</div>
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  const items = q.data!.items
  const ready = items.filter((r) => r.status === 'quote_ready')
  return (
    <div className="grid gap-6">
      <Crumbs items={[{ label: 'Creator Match', href: '/match' }, { label: 'Pricing requests' }]} />
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-1.5">
          <h1 className="disp text-[34px] font-extrabold leading-tight sm:text-[44px]">Pricing requests</h1>
          <p className="max-w-xl text-[15px] text-[var(--mute)]">Creators you asked us to price. Our team replies within 24 hours with one quote; nothing is booked until you accept.</p>
        </div>
        {ready.length > 0 && <span className="chip l">{ready.length} quote{ready.length > 1 ? 's' : ''} ready</span>}
      </header>
      {!items.length ? (
        <section className="stage grid justify-items-start gap-3 p-8">
          <b className="text-[20px]">No requests yet</b>
          <p className="max-w-md text-[14px] text-[var(--mute)]">Select creators anywhere (Creator Match, your competitors’ creators, your mentions) and tap Get pricing.</p>
          <ActionButton label="Find creators" busyLabel="Opening" doneLabel="Opening" resetAfter={1} onAction={() => router.push('/match')} />
        </section>
      ) : (
        <ul className="grid gap-3">
          {items.map((r, n) => <Row key={r.id} r={r} delay={n} />)}
        </ul>
      )}
    </div>
  )
}

function Row({ r, delay }: { r: PricingSummary; delay: number }) {
  const d = useQuery({ queryKey: ['ss', 'pricing', r.id], queryFn: () => pricingApi.get(r.id), staleTime: 60_000 })
  const faces = d.data?.items || []
  return (
    <li className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both" style={{ animationDelay: `${delay * 60}ms` }}>
      <Link href={`/match/requests/${r.id}`} className={cn('card grid gap-4 p-5 transition-colors hover:border-[var(--ink)] sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto] sm:items-center', r.status === 'quote_ready' && 'ring-2 ring-[var(--lime)]')}>
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex -space-x-2">{faces.slice(0, 4).map((c) => <Avatar key={c.profile_id} src={c.avatar} name={c.username || '?'} size={38} className="ring-2 ring-[var(--bg)]" />)}</div>
          <span className="min-w-0"><b className="block truncate text-[15px]">{faces.length ? faces.slice(0, 2).map((c) => `@${c.username}`).join(', ') + (faces.length > 2 ? ` +${faces.length - 2}` : '') : `${r.creators_count} creators`}</b>
            <span className="text-[12px] text-[var(--mute)]">Sent {when(r.created_at)}</span></span>
        </div>
        <Track status={r.status} />
        <span className="justify-self-start text-[13px] font-semibold sm:justify-self-end">
          {r.status === 'quote_ready' && d.data?.quote ? <span className="disp text-[20px] font-extrabold tabular-nums">{dirham(d.data.quote.total_label)}</span>
            : r.status === 'sent' || r.status === 'in_progress' ? <span className="inline-flex items-center gap-1.5 text-[var(--mute)]"><Clock className="size-4" />By {when(r.expected_by)}</span>
              : <span className={cn(r.status === 'declined' ? 'text-[var(--mute)]' : '')}>{STATUS_TEXT[r.status]}</span>}
        </span>
      </Link>
    </li>
  )
}

export function RequestDetail({ id }: { id: string }) {
  const qc = useQueryClient()
  const readOnly = useReadOnly()
  const q = useQuery({ queryKey: ['ss', 'pricing', id], queryFn: () => pricingApi.get(id) })
  const list = useQuery({ queryKey: ['ss', 'pricing', 'list'], queryFn: pricingApi.list, staleTime: 60_000 })
  const [declining, setDeclining] = React.useState(false)
  const [reason, setReason] = React.useState('')
  if (q.isLoading) return <Skeleton className="h-[600px] rounded-[32px]" />
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  const r = q.data!
  const set = (d: PricingDetail) => { qc.setQueryData(['ss', 'pricing', id], d); qc.invalidateQueries({ queryKey: ['ss', 'pricing', 'list'] }) }
  const ids = (list.data?.items || []).map((x) => x.id); const at = ids.indexOf(id)
  const prev = at > 0 ? ids[at - 1] : null, next = at >= 0 && at < ids.length - 1 ? ids[at + 1] : null
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Crumbs items={[{ label: 'Creator Match', href: '/match' }, { label: 'Pricing requests', href: '/match/requests' }, { label: `Sent ${when(r.created_at)}` }]} />
        <span className="flex gap-1.5">
          {prev ? <Link href={`/match/requests/${prev}`} className="h-9 rounded-full border border-[var(--line)] px-3 text-[13px] font-semibold leading-9">Newer</Link> : null}
          {next ? <Link href={`/match/requests/${next}`} className="h-9 rounded-full border border-[var(--line)] px-3 text-[13px] font-semibold leading-9">Older</Link> : null}
        </span>
      </div>

      <section className="stage grid gap-5 p-5 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid gap-1">
            <span className="text-[13px] font-semibold text-[var(--mute)]">{STATUS_TEXT[r.status]}</span>
            <h1 className="disp text-[30px] font-extrabold leading-tight sm:text-[38px]">
              {r.status === 'quote_ready' ? 'Your quote is ready' : r.status === 'accepted' ? 'Accepted, we are booking' : r.status === 'declined' ? 'You declined this quote' : 'We are pricing your creators'}</h1>
            <p className="text-[14px] text-[var(--mute)]">
              {r.status === 'sent' || r.status === 'in_progress' ? `Expected by ${when(r.expected_by)}, within ${r.expected_reply_hours} hours of sending.`
                : r.booking?.line || (r.decline_reason ? `Reason: ${r.decline_reason}` : 'Prices include creator fees and our management.')}</p>
          </div>
          {r.quote && <div className="text-right"><span className="text-[13px] font-semibold text-[var(--mute)]">Total</span><b className="disp block text-[40px] font-extrabold leading-none tabular-nums">{dirham(r.quote.total_label)}</b></div>}
        </div>
        <Track status={r.status} />
      </section>

      {r.quote ? (
        <Block title="Your quote" line="Each creator and piece of content. Prices include creator fees and our management.">
          <ul className="grid gap-2 sm:hidden">
            {r.quote.rows.map((row, k) => (
              <li key={k} className="flex items-center gap-3 rounded-2xl bg-[var(--stage)] p-3">
                <Avatar src={row.avatar} name={row.username || '?'} size={32} />
                <span className="min-w-0 flex-1"><b className="block truncate text-[13px]">@{row.username}</b><span className="text-[12px] text-[var(--mute)]">{row.qty} x {DLABEL[row.deliverable] || row.deliverable}, {dirham(row.unit_label)} each</span></span>
                <b className="tabular-nums">{dirham(row.total_label)}</b>
              </li>
            ))}
            <li className="flex justify-between px-3 pt-1 font-extrabold"><span>Total</span><span className="tabular-nums">{dirham(r.quote.total_label)}</span></li>
          </ul>
          <div className="-mx-2 hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[520px] border-separate border-spacing-0 text-[14px]">
              <thead><tr className="text-left text-[12px] text-[var(--mute)]">{['Creator', 'Content', 'Qty', 'Each', 'Total'].map((h, k) => <th key={h} className={cn('border-b border-[var(--line)] px-2 pb-2 font-semibold', k >= 2 && 'text-right')}>{h}</th>)}</tr></thead>
              <tbody>
                {r.quote.rows.map((row, k) => (
                  <tr key={k}>
                    <td className="border-b border-[var(--line)] px-2 py-3"><span className="flex items-center gap-2"><Avatar src={row.avatar} name={row.username || '?'} size={30} /><b>@{row.username}</b></span></td>
                    <td className="border-b border-[var(--line)] px-2 py-3">{DLABEL[row.deliverable] || row.deliverable}</td>
                    <td className="border-b border-[var(--line)] px-2 py-3 text-right tabular-nums">{row.qty}</td>
                    <td className="border-b border-[var(--line)] px-2 py-3 text-right tabular-nums">{dirham(row.unit_label)}</td>
                    <td className="border-b border-[var(--line)] px-2 py-3 text-right font-bold tabular-nums">{dirham(row.total_label)}</td>
                  </tr>
                ))}
                <tr><td colSpan={4} className="px-2 pt-4 text-right font-semibold">Total</td><td className="px-2 pt-4 text-right text-[18px] font-extrabold tabular-nums">{dirham(r.quote.total_label)}</td></tr>
              </tbody>
            </table>
          </div>
          {r.can_accept && !readOnly && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
              {declining ? (
                <form className="flex min-w-0 flex-1 flex-wrap gap-2" onSubmit={async (e) => { e.preventDefault(); set(await pricingApi.decline(id, reason || undefined)); ssToast('Declined. Our team will be in touch.'); setDeclining(false) }}>
                  <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} placeholder="Why, so we can do better (optional)" className="h-11 min-w-0 flex-1 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 text-[14px]" />
                  <button type="submit" className="h-11 rounded-full border border-[var(--ink)] px-4 text-[14px] font-semibold">Decline</button>
                  <button type="button" onClick={() => setDeclining(false)} className="h-11 px-2 text-[14px] text-[var(--mute)]">Cancel</button>
                </form>
              ) : (
                <>
                  <button type="button" onClick={() => setDeclining(true)} className="h-11 rounded-full px-4 text-[14px] font-semibold text-[var(--mute)] hover:text-[var(--ink)]">Decline</button>
                  <HoldToConfirm label={`Hold to accept ${dirham(r.quote.total_label)}`} doneLabel="Accepted" undoSeconds={0}
                    onConfirm={() => { pricingApi.accept(id).then((d) => { set(d); ssToast('Accepted. Our team is booking your creators.') }).catch(() => ssToast('Could not accept. Try again.')) }} />
                </>
              )}
            </div>
          )}
        </Block>
      ) : r.status === 'quote_ready' ? (
        <Block title="Your quote"><p className="text-[14px] text-[var(--mute)]">Our team will share the prices with you directly.</p></Block>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Block title="What you asked for">
          <ul className="grid gap-2">
            {r.items.map((it) => (
              <li key={it.profile_id} className="grid gap-2 rounded-2xl bg-[var(--stage)] p-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <span className="flex min-w-0 items-center gap-3"><Avatar src={it.avatar} name={it.username || '?'} size={36} />
                  <span className="min-w-0"><b className="block truncate text-[14px]">@{it.username}</b><span className="text-[12px] text-[var(--mute)]">{fmtFollowers(it.followers)}</span></span></span>
                <span className="text-[13px]">{Object.entries(it.deliverables).filter(([, v]) => v).map(([k, v]) => `${v} ${((v || 0) > 1 ? DPLURAL[k] : DLABEL[k]) || k}`).join(', ') || 'To agree'}
                  <span className="block text-[12px] text-[var(--mute)]">{it.month ? new Date(`${it.month}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long' }) + ', ' : ''}{USAGE_LABEL[it.usage_rights || 'organic_30d']}</span></span>
              </li>
            ))}
          </ul>
          {r.note && <p className="text-[13px] text-[var(--mute)]">Your note: {r.note}</p>}
        </Block>
        <Block title="Timeline">
          <ol className="grid gap-3">
            {r.timeline.map((t) => (
              <li key={t.event + t.at} className="flex items-center gap-3 text-[14px]">
                <span className={cn('grid size-7 place-items-center rounded-full', t.event === 'Declined' ? 'bg-[var(--stage)]' : 'bg-[var(--lime)] text-[#111]')}>{t.event === 'Declined' ? <X className="size-3.5" /> : <Check className="size-3.5" strokeWidth={2.6} />}</span>
                <span className="flex-1 font-semibold">{t.event}</span><span className="text-[12px] text-[var(--mute)]">{when(t.at)}</span>
              </li>
            ))}
            {(r.status === 'sent' || r.status === 'in_progress') && (
              <li className="flex items-center gap-3 text-[14px] text-[var(--mute)]"><span className="grid size-7 place-items-center rounded-full border-2 border-dashed border-[var(--line)]"><Clock className="size-3.5" /></span><span className="flex-1">Quote expected</span><span className="text-[12px]">{when(r.expected_by)}</span></li>
            )}
          </ol>
        </Block>
      </div>
    </div>
  )
}
