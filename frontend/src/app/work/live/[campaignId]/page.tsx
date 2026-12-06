'use client'

/**
 * Live day: one board for an in-person campaign day. Confirmed, on the way, arrived, late, out.
 * States are read from the visit slots and visit columns. One tap marks arrival (the team
 * mark-visited endpoint); WhatsApp opens the creator's chat on this device, nothing is sent.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { CheckCircle2, ChevronLeft, ChevronRight, MessageCircle, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { AuthGuard } from '@/components/AuthGuard'
import { SuperadminLayout } from '@/components/layouts/SuperadminLayout'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { PageHead, StatusChip, type Tone } from '@/components/console/primitives'
import { API_CONFIG } from '@/config/api'
import { fetchWithAuth } from '@/utils/apiInterceptor'
import { cn } from '@/lib/utils'

type LiveState = 'confirmed' | 'on_the_way' | 'arrived' | 'late' | 'out'

interface LiveCreator {
  participant_id: string
  member_id: string
  name: string | null
  instagram_username: string | null
  avatar_url: string | null
  phone: string | null
  slot: { id: string; start: string; end: string; starts_at: string } | null
  slot_confirmed: boolean
  arrived_at: string | null
  visit_recorded: boolean
  verified_via: string | null
  out_reason: string | null
  no_show_reported: boolean
  state: LiveState
}

interface LiveDay {
  campaign: { id: string; name: string; in_person: boolean }
  day: string
  has_slots: boolean
  creators: LiveCreator[]
  now: string
}

const COLUMNS: { key: LiveState; label: string; tone: Tone }[] = [
  { key: 'confirmed', label: 'Confirmed', tone: 'neutral' },
  { key: 'on_the_way', label: 'On the way', tone: 'info' },
  { key: 'late', label: 'Late', tone: 'bad' },
  { key: 'arrived', label: 'Arrived', tone: 'good' },
  { key: 'out', label: 'Out', tone: 'warn' },
]

const OUT_WORD: Record<string, string> = {
  cancel: 'Cancelled', decline: 'Declined', back_out: 'Backed out', no_show: 'No show',
  timeout: 'Timed out', release_requested: 'Asked to be released',
}

const time = (at: string) =>
  new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' })

function shiftDay(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** wa.me wants digits only, with the country code. */
function waLink(phone: string | null): string | null {
  const digits = (phone || '').replace(/\D/g, '').replace(/^00/, '')
  return digits.length >= 8 ? `https://wa.me/${digits}` : null
}

export default function LiveDayPage() {
  return (
    <AuthGuard requireAuth>
      <SuperadminLayout><LiveBoard /></SuperadminLayout>
    </AuthGuard>
  )
}

function LiveBoard() {
  const { campaignId } = useParams<{ campaignId: string }>()
  const search = useSearchParams()
  const router = useRouter()
  const day = search.get('day') || ''
  const [data, setData] = useState<LiveDay | null>(null)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const q = day ? `?day=${day}` : ''
      const res = await fetchWithAuth(`${API_CONFIG.BASE_URL}/api/v1/admin/fa/campaigns/${campaignId}/live-day${q}`)
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.detail || 'Could not load the board')
      setData(json.data); setFailed(false)
    } catch (e) {
      setFailed(true)
      toast.error(e instanceof Error ? e.message : 'Could not load the board')
    }
  }, [campaignId, day])

  // The board refreshes itself every 30 seconds while open.
  useEffect(() => {
    load()
    const t = setInterval(load, 30_000)
    return () => clearInterval(t)
  }, [load])

  const markArrived = async (c: LiveCreator) => {
    setBusy(c.participant_id)
    try {
      const res = await fetchWithAuth(
        `${API_CONFIG.BASE_URL}/api/v1/admin/fa/participants/${c.participant_id}/mark-visited`, { method: 'POST' })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.detail || 'Could not mark the arrival')
      toast.success(`${c.name || 'Creator'} marked as arrived`)
      await load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not mark the arrival')
    } finally { setBusy(null) }
  }

  const byState = useMemo(() => {
    const m: Record<LiveState, LiveCreator[]> = { confirmed: [], on_the_way: [], arrived: [], late: [], out: [] }
    for (const c of data?.creators || []) m[c.state]?.push(c)
    return m
  }, [data])

  const shownDay = data?.day || day
  const goDay = (n: number) => shownDay && router.replace(`/work/live/${campaignId}?day=${shiftDay(shownDay, n)}`)
  const dayLabel = shownDay
    ? new Date(`${shownDay}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
    : ''

  return (
    <div className="mx-auto w-full max-w-7xl space-y-ds-5 p-ds-3 md:p-ds-4">
      <PageHead
        title={data ? `Live day: ${data.campaign.name}` : 'Live day'}
        sub={data ? `${dayLabel} · ${data.creators.length} booked · updates every 30 seconds` : dayLabel}
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" aria-label="Day before" onClick={() => goDay(-1)}><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="outline" size="sm" aria-label="Day after" onClick={() => goDay(1)}><ChevronRight className="h-4 w-4" /></Button>
            <Button variant="outline" size="sm" aria-label="Refresh" onClick={load}><RefreshCw className="h-4 w-4" /></Button>
          </div>
        } />

      {failed && !data ? (
        <p className="text-sm text-muted-foreground">Could not load the board. <button className="underline" onClick={load}>Try again</button></p>
      ) : !data ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
          {COLUMNS.map(c => <Skeleton key={c.key} className="h-64 rounded-ds-xl" />)}
        </div>
      ) : data.creators.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nobody is booked for this day. {data.has_slots ? 'Use the arrows to move to a day with visit slots.' : ''}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
          {COLUMNS.map(col => (
            <section key={col.key} className="flex min-h-0 flex-col gap-2 rounded-ds-xl bg-black/[0.025] p-3 dark:bg-white/[0.04]">
              <h2 className="flex items-center justify-between text-[13px] font-semibold">
                {col.label}<StatusChip tone={col.tone}>{byState[col.key].length}</StatusChip>
              </h2>
              {byState[col.key].map(c => (
                <CreatorCard key={c.participant_id} c={c} busy={busy === c.participant_id}
                             onArrived={() => markArrived(c)} />
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

function CreatorCard({ c, busy, onArrived }: { c: LiveCreator; busy: boolean; onArrived: () => void }) {
  const wa = waLink(c.phone)
  const canArrive = c.state !== 'arrived' && c.state !== 'out'
  const line = c.state === 'arrived' && c.arrived_at
    ? `Arrived ${time(c.arrived_at)}${c.visit_recorded ? '' : ', checked in'}`
    : c.state === 'out'
      ? OUT_WORD[c.out_reason || ''] || 'Out'
      : c.slot ? `${c.slot.start} to ${c.slot.end}${c.slot_confirmed ? ', confirmed' : ''}` : 'No slot booked'
  return (
    <div className={cn('flex flex-col gap-2 rounded-ds-lg border bg-card p-3', c.state === 'out' && 'opacity-70')}>
      <div className="flex items-center gap-2">
        <Avatar className="h-8 w-8">
          {c.avatar_url && <AvatarImage src={c.avatar_url} alt="" />}
          <AvatarFallback>{(c.name || c.instagram_username || '?').slice(0, 1).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium">{c.name || `@${c.instagram_username}`}</p>
          {c.instagram_username && <p className="truncate text-[12px] text-muted-foreground">@{c.instagram_username}</p>}
        </div>
      </div>
      <p className="text-[12px] text-muted-foreground">
        {line}{c.no_show_reported ? ' · venue reported a no show' : ''}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {canArrive && (
          <Button size="sm" className="h-8" disabled={busy} onClick={onArrived}>
            <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />Arrived
          </Button>
        )}
        {wa && (
          <Button size="sm" variant="outline" className="h-8" asChild>
            <a href={wa} target="_blank" rel="noopener noreferrer" title="Opens their WhatsApp chat. Nothing is sent by the platform.">
              <MessageCircle className="mr-1.5 h-3.5 w-3.5" />WhatsApp
            </a>
          </Button>
        )}
      </div>
    </div>
  )
}
