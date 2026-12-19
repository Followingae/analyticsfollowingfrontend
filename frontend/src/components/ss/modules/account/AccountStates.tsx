'use client'

/**
 * Account Intelligence: every Instagram connection state, the connected bar (Change account,
 * Re-read, Disconnect) and the findings that open a creator shortlist.
 */
import * as React from 'react'
import { useNeedsPlan } from '@/hooks/useNeedsPlan'
import { useQuery } from '@tanstack/react-query'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { compactNum, ssApi, ssRaw, SsCreditsError, type AccountStatus } from '@/services/ssApi'
import { FX_FINDINGS, sellApi, type Findings } from '@/services/ssSell'
import { NextSteps, PanelSlot, ShortlistSheet, FX_SHORTLIST } from '../../sell'
import { Avatar, Icon, Write, handleSsError, useReadOnly, useSsInvalidate } from '../../ui'
import { announceViewOnly } from '@/lib/viewOnly'
import { ActionButton, StatusPill } from '../../mf'
import { AuroraBorder } from '../../mf/Shaders'
import { HandleSearch, useHandleLookup } from './HandleSearch'
import { CreditCost } from '../../credits'
import { handleError } from '../AccountModule'

/* ── review fixtures ───────────────────────────────────────────────────── */

const FX_HANDLE = 'pizzahutuae'
export function reviewStatus(state: string): AccountStatus | null {
  const base: AccountStatus = { state: 'none', username: null, avatar: null, posts_read: 0, posts_total: 60 }
  switch (state) {
    case 'not_connected': case 'out_of_credits': case 'personal_account': case 'ig_denied': case 'public_posts': return base
    case 'reading': return { ...base, state: 'reading', username: FX_HANDLE, posts_read: 23 }
    case 'not_found': return { ...base, state: 'failed', username: 'pizzahut_uaee', reason: 'not_found' }
    case 'private': return { ...base, state: 'failed', username: FX_HANDLE, reason: 'private' }
    case 'read_failed': return { ...base, state: 'failed', username: FX_HANDLE, reason: 'read_failed' }
    default: return { ...base, state: 'ready', username: FX_HANDLE, followers: 214000, posts_read: 58 }
  }
}

/* ── the connect stage ─────────────────────────────────────────────────── */

const WHAT_YOU_GET = [
  ['spark', 'Findings a strategist would give you'],
  ['clock', 'Your best day and hour to post'],
  ['chart', 'What lifts your reach, measured'],
] as const

function Stage({ children }: { children: React.ReactNode }) {
  return (
    <section className="stage relative grid min-h-[560px] place-items-center overflow-hidden px-5 py-14 sm:px-10">
      <div className="grid w-full max-w-[680px] justify-items-center gap-6 text-center">{children}</div>
    </section>
  )
}

function Promise3() {
  return (
    <ul className="mt-2 flex flex-wrap justify-center gap-2">
      {WHAT_YOU_GET.map(([icon, t]) => (
        <li key={t} className="flex items-center gap-2 rounded-full bg-[var(--bg)] px-4 py-2 text-[14px] font-semibold"><Icon name={icon} className="!size-4" />{t}</li>
      ))}
    </ul>
  )
}

/** Not connected, wrong handle, private, read failed and out of credits: one stage, the right words. */
export function ConnectScreen({ status, onChanged, review }: { status: AccountStatus; onChanged: () => void; review?: string | null }) {
  const igErr = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('ig_error') : null
  const reason = review === 'personal_account' || igErr === 'personal_account' ? 'personal_account'
    : review === 'ig_denied' || igErr === 'oauth_failed' || igErr === 'oauth_denied' ? 'ig_denied'
      : status.state === 'failed' ? status.reason || 'read_failed' : null
  const [publicOpen, setPublicOpen] = React.useState(Boolean(reason && ['not_found', 'private', 'read_failed'].includes(reason)) || review === 'public_posts')
  const loginIg = async () => {
    if (review) return
    try { const { url } = await ssApi.account.instagramStart(); window.location.href = url } catch (e) { handleSsError(e, setShort) }
  }
  const [handle, setHandle] = React.useState(reason && reason !== 'read_failed' ? status.username || '' : '')
  const [picked, setPicked] = React.useState<string | null>(reason === 'read_failed' ? status.username || null : null)
  const [err, setErr] = React.useState<string | null>(null)
  const noPlan = useNeedsPlan()
  const [short, setShort] = React.useState<SsCreditsError | null>(review === 'out_of_credits' ? new SsCreditsError('Not enough credits', 80, 12) : null)
  const invalidate = useSsInvalidate()
  const matches = useHandleLookup(handle)
  const target = picked || handle
  const preview = matches.find((m) => m.handle === target)

  const connect = async () => {
    const bad = handleError(target)
    if (bad) { setErr(bad); throw new Error('handle') }
    if (review) return
    try { await ssApi.account.connect(target) } catch (e) { handleSsError(e, setShort) }
    onChanged(); invalidate()
  }

  const notice = short ? { icon: 'coins', title: 'You are out of credits', line: `Reading an account needs ${short.required || 'more'} credits and you have ${short.balance}. ${noPlan ? 'Choose a plan' : 'Top up'} and it starts straight away.` }
    : reason === 'not_found' ? { icon: 'alert', title: `We could not find @${status.username}`, line: 'Check the spelling. Handles use letters, numbers, dots and underscores, with no spaces.' }
      : reason === 'private' ? { icon: 'lock', title: `@${status.username} is private`, line: 'We read public posts only. Switch the account to public in Instagram, then read it again.' }
        : reason === 'personal_account' ? { icon: 'alert', title: 'That is a personal Instagram account', line: 'Instagram shares real numbers only with Business or Creator accounts. Switch it in Instagram, Settings, Account type, then connect again.' }
        : reason === 'ig_denied' ? { icon: 'alert', title: 'Instagram did not finish connecting', line: 'Nothing was changed. Try again and choose Allow on the Instagram screen.' }
        : reason === 'read_failed' ? { icon: 'refresh', title: 'We could not read your posts just now', line: `Instagram did not answer for @${status.username}. Nothing was charged. Try again in a few minutes.` }
          : null

  return (
    <Stage>
      {notice ? (
        <div role="status" className="flex w-full items-start gap-4 rounded-[22px] bg-[var(--bg)] p-5 text-left">
          <span className="grid size-10 flex-none place-items-center rounded-xl bg-[var(--stage)]"><Icon name={notice.icon} /></span>
          <div><div className="text-[17px] font-semibold">{notice.title}</div><div className="text-[14px] text-[var(--ink2)]">{notice.line}</div></div>
        </div>
      ) : (
        <span className="rounded-full bg-[var(--lime)] px-4 py-1.5 text-[13px] font-bold text-[var(--ink)]">150 credits a month</span>
      )}
      <h2 className="disp text-[40px] font-extrabold leading-[1.02] tracking-[-.02em] sm:text-[56px]">See what actually lifts your Instagram</h2>
      <p className="max-w-[46ch] text-[17px] text-[var(--ink2)]">Your real reach, saves, shares and audience, read by our AI.</p>

      {!short && (
        <AuroraBorder strong radius={40}>
          <button type="button" onClick={loginIg}
            className="flex h-14 items-center gap-3 rounded-full bg-[var(--ink)] pl-2 pr-7 text-[16px] font-semibold text-[var(--bg)] transition-transform hover:scale-[1.02] active:scale-[.98]">
            <span className="grid size-10 place-items-center rounded-full bg-[linear-gradient(45deg,#f9ce34,#ee2a7b_55%,#6228d7)] text-white">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>
            </span>
            Connect with Instagram
          </button>
        </AuroraBorder>
      )}

      {!short && !publicOpen && reason && (
        <button type="button" onClick={() => setPublicOpen(true)} className="text-[14px] font-semibold text-[var(--ink2)] underline-offset-4 hover:underline">
          No Business account? Read public posts instead
        </button>
      )}
      {!short && publicOpen && (
        <div className="grid w-full justify-items-center gap-2">
          <span className="text-[13px] font-semibold text-[var(--mute)]">Public posts only: likes, comments, timing. No reach or audience.</span>
          <div className={cn('grid w-full place-items-start justify-center transition-[min-height] duration-300', 'min-h-[176px]')}>
            <HandleSearch value={handle} matches={matches}
              onChange={(v) => { setHandle(v); setPicked(null); setErr(null) }}
              onPick={(h) => { setPicked(h); setErr(null) }} />
          </div>
        </div>
      )}
      {err && <p role="alert" className="-mt-3 text-[14px] font-semibold text-[#b3261e]">{err}</p>}

      {short ? <CreditCost n={short.required} state="short" balance={short.balance} />
        : picked ? (
          <div className="flex w-full max-w-[440px] items-center gap-4 rounded-[22px] bg-[var(--bg)] p-4 text-left">
            <Avatar src={preview?.avatar_url} name={target} size={52} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[16px] font-semibold">{preview?.name || `@${target}`}</div>
              <div className="truncate text-[13px] text-[var(--ink2)]">@{target}{preview?.followers != null && <> · {compactNum(preview.followers)} followers</>}</div>
            </div>
            <Write><ActionButton label="Read it" busyLabel="Connecting" doneLabel="Reading" icon="check" resetAfter={0} size={48} onAction={connect} /></Write>
          </div>
        ) : null}

    </Stage>
  )
}

/** Connecting and reading, with real progress from the status poll. */
export function ReadingScreen({ status }: { status: AccountStatus }) {
  const total = status.posts_total || 60
  const read = Math.min(status.posts_read || 0, total)
  const steps = [['Found @' + status.username, true], [`Reading posts, ${read} of ${total}`, read > 0], ['Working out your findings', read >= total]] as const
  return (
    <Stage>
      <div className="animate-in fade-in zoom-in-95 duration-500"><Avatar src={status.avatar} name={status.username || 'ig'} size={88} /></div>
      <h2 className="disp text-[40px] font-extrabold leading-[1.02] tracking-[-.02em] sm:text-[52px]">Reading @{status.username}</h2>
      <p className="max-w-[46ch] text-[17px] text-[var(--ink2)]">A few minutes. You can leave this page; we email you when your findings are ready.</p>
      <StatusPill state="busy" total={total} left={Math.max(0, total - read)} />
      <ol className="grid gap-2 text-left text-[15px]">
        {steps.map(([t, done]) => (
          <li key={t} className={cn('flex items-center gap-3', !done && 'text-[var(--ink2)]')}>
            <span className={cn('grid size-6 place-items-center rounded-full border', done ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'border-[var(--line2)] bg-[var(--bg)]')}>{done && <Icon name="check" className="!size-3.5" />}</span>{t}
          </li>
        ))}
      </ol>
    </Stage>
  )
}

/* ── connected ─────────────────────────────────────────────────────────── */

export function ConnectedBar({ status, onChanged, review }: { status: AccountStatus; onChanged: () => void; review?: boolean }) {
  const [confirm, setConfirm] = React.useState<'disconnect' | 'switch' | null>(null)
  const [next, setNext] = React.useState('')
  const [err, setErr] = React.useState<string | null>(null)
  const invalidate = useSsInvalidate()
  const done = () => { setConfirm(null); onChanged(); invalidate() }
  const nextMatches = useHandleLookup(next)
  const ro = useReadOnly()

  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 rounded-[22px] border border-[var(--line)] bg-[var(--bg)] px-4 py-3">
      <Avatar src={status.avatar} name={status.username || 'ig'} size={40} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[15px] font-semibold">@{status.username}</div>
        <div className="text-[13px] text-[var(--mute)]">
          Connected{status.followers != null && <> · {compactNum(status.followers)} followers</>}{status.posts_read ? <> · {status.posts_read} posts read</> : null}
        </div>
      </div>
      <>
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-[14px] font-semibold hover:bg-[var(--stage)]">
            Account<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="ss w-56 rounded-2xl p-1.5">
            {status.last_report_at && <div className="px-2.5 pb-1.5 pt-1 text-[12px] font-semibold text-[var(--mute)]">Updated {new Date(status.last_report_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</div>}
            <DropdownMenuItem className="rounded-xl py-2" onSelect={async () => {
              if (ro) return announceViewOnly()
              if (review) return
              try { await ssRaw('/ss/account/refresh', { method: 'POST' }); done() } catch (e) { try { handleSsError(e) } catch { /* toast shown */ } }
            }}><Icon name="refresh" className="!size-4" />Re-read now</DropdownMenuItem>
            <DropdownMenuItem className="rounded-xl py-2" onSelect={() => { if (ro) return announceViewOnly(); setNext(''); setErr(null); setConfirm('switch') }}><Icon name="swap" className="!size-4" />Change account</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="rounded-xl py-2 text-[#d4483b]" onSelect={() => { if (ro) return announceViewOnly(); setConfirm('disconnect') }}><Icon name="alert" className="!size-4" />Disconnect</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </>

      <AlertDialog open={confirm != null} onOpenChange={(o: boolean) => !o && setConfirm(null)}>
        <AlertDialogContent className="ss rounded-[24px]">
          {confirm === 'disconnect' ? (
            <AlertDialogHeader>
              <AlertDialogTitle>Disconnect @{status.username}?</AlertDialogTitle>
              <AlertDialogDescription>Your past reports stay in your history. New reports and findings stop until you connect an account again.</AlertDialogDescription>
            </AlertDialogHeader>
          ) : (
            <AlertDialogHeader>
              <AlertDialogTitle>Change the connected account</AlertDialogTitle>
              <AlertDialogDescription>The new account replaces @{status.username}. We read it from scratch, which takes a few minutes.</AlertDialogDescription>
              <div className="grid min-h-[64px] place-items-center pt-2"><HandleSearch value={next} matches={nextMatches} width={340} placeholder="New Instagram handle" onChange={(v) => { setNext(v); setErr(null) }} onPick={(h) => { setNext(h); setErr(null) }} /></div>
              {err && <p role="alert" className="text-[13px] font-semibold text-[#b3261e]">{err}</p>}
            </AlertDialogHeader>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Keep @{status.username}</AlertDialogCancel>
            <AlertDialogAction className={cn('rounded-full', confirm === 'disconnect' ? 'bg-[#d4483b] hover:bg-[#b93d31]' : 'bg-[var(--ink)]')}
              onClick={async (e: React.MouseEvent) => {
                if (confirm === 'switch') {
                  const bad = handleError(next) || (next === status.username ? 'That account is already connected' : null)
                  if (bad) { e.preventDefault(); setErr(bad); return }
                  if (!review) { try { await ssApi.account.connect(next) } catch (x) { try { handleSsError(x) } catch { /* toast shown */ } } }
                } else if (!review) {
                  try { await sellApi.disconnect() } catch (x) { try { handleSsError(x) } catch { /* toast shown */ } }
                }
                done()
              }}>{confirm === 'disconnect' ? 'Disconnect' : 'Read this account'}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export function FindingsSection({ review }: { review?: string | null }) {
  const q = useQuery({ queryKey: ['ss', 'account', 'findings'], queryFn: sellApi.findings, enabled: !review, staleTime: 5 * 60_000 })
  const data: Findings | undefined = review ? (review === 'connected_thin' ? { ...FX_FINDINGS, posts_read: 4, findings: [] } : FX_FINDINGS) : q.data
  const [sheet, setSheet] = React.useState(review === 'shortlist_open' || review === 'shortlist_sent' || review === 'shortlist_empty')

  if (!review && q.isLoading) return <div className="mb-8 grid gap-3 md:grid-cols-2"><Skeleton className="h-[260px] rounded-[26px] md:col-span-2" /><Skeleton className="h-[220px] rounded-[26px]" /><Skeleton className="h-[220px] rounded-[26px]" /></div>
  if (!data || (!review && q.isError)) return null
  if (!data.findings.length) {
    return (
      <section className="mb-8 flex items-center gap-4 rounded-[24px] bg-[var(--stage)] p-5">
        <Icon name="spark" />
        <p className="text-[14px] text-[var(--ink2)]">We read {data.posts_read} posts from @{data.handle}. Findings need a few more to be reliable; they appear here as you post.</p>
      </section>
    )
  }
  return (
    <section aria-label="Findings">
      <NextSteps findings={data.findings} />
      {review && sheet && (
        <PanelSlot>
        <ShortlistSheet open={sheet} onOpenChange={setSheet} findingId="format_mix" need={{ need: data.findings[0]?.action.need || FX_SHORTLIST.need, formats: ['reel'] }}
          prefill={review === 'shortlist_sent' ? { state: 'sent', creators: FX_SHORTLIST.creators }
            : review === 'shortlist_empty' ? { state: 'empty', creators: [] }
              : { state: 'ready', creators: FX_SHORTLIST.creators, reason: FX_SHORTLIST.reason }} />
        </PanelSlot>
      )}
    </section>
  )
}
