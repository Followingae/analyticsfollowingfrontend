'use client'

/**
 * "Creators for this idea": matched existing creators for one plan idea, from the shared
 * shortlist (POST /ss/shortlist, owned by ss-engine). A row of faces under the idea; tapping
 * opens the shortlist sheet with Get pricing. Never shows cost or margin, only "from" sell prices.
 */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Users } from 'lucide-react'
import { dirhams, ssRaw } from '@/services/ssApi'
import { cn } from '@/lib/utils'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { ActionButton, ssToast } from '../../mf'
import { Avatar } from '../../ui'
import { fmtNum } from '../../depth/charts'

export interface ShortlistCreator {
  profile_id: string; handle: string; name: string | null; avatar_url: string | null; followers: number | null; engagement_rate: number | null
  country: string | null; niches: string[]; why: string; price_from_aed_cents: number | null
  sample_posts?: { thumb?: string | null; url?: string | null }[]
}
export interface Shortlist { need: string; reason: string; creators: ShortlistCreator[] }

export const shortlistApi = {
  get: (b: { need: string; niche?: string; country?: string; formats?: string[]; count?: number; exclude?: string[] }) =>
    ssRaw('/ss/shortlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }) as Promise<Shortlist>,
  pricing: (b: { need: string; profile_ids: string[]; formats?: string[]; note?: string }) =>
    ssRaw('/ss/shortlist/pricing', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }) as Promise<unknown>,
}

const dirham = (cents: number) => dirhams(cents)

export function CreatorsForIdea({ need, format, country, className }: { need: string; format?: string; country?: string; className?: string }) {
  const [open, setOpen] = React.useState(false)
  const q = useQuery({
    queryKey: ['ss', 'shortlist', need, format, country], staleTime: 600_000, retry: 0,
    queryFn: () => shortlistApi.get({ need, formats: format ? [format] : undefined, country, count: 6 }),
  })
  if (q.isLoading) return (
    <div className={cn('flex items-center gap-3 rounded-[18px] bg-[var(--stage)] p-3', className)} aria-busy="true">
      <span className="flex -space-x-2">{[0, 1, 2, 3].map((k) => <span key={k} className="size-9 animate-pulse rounded-full border-2 border-[var(--bg)] bg-[var(--line)]" />)}</span>
      <span className="text-[13px] text-[var(--mute)]">Finding creators for this idea</span>
    </div>
  )
  const list = q.data?.creators || []
  if (q.isError || !list.length) return null
  const from = list.map((c) => c.price_from_aed_cents).filter((x): x is number => x != null)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}
        className={cn('group flex w-full items-center gap-3 rounded-[18px] border border-[var(--line)] bg-[var(--bg)] p-3 text-left transition-colors hover:border-[var(--ink)]', className)}>
        <span className="flex -space-x-2.5">
          {list.slice(0, 5).map((c) => <Avatar key={c.handle} src={c.avatar_url} name={c.handle} size={38} className="ring-2 ring-[var(--bg)]" />)}
        </span>
        <span className="grid min-w-0 flex-1">
          <b className="text-[13px]">Creators for this idea</b>
          <span className="truncate text-[12px] text-[var(--mute)]">
            {list.slice(0, 2).map((c) => `@${c.handle}`).join(', ')}{list.length > 2 ? ` and ${list.length - 2} more` : ''}{from.length ? `, from ${dirham(Math.min(...from))}` : ''}
          </span>
        </span>
        <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
      </button>
      <IdeaShortlistSheet open={open} onOpenChange={setOpen} data={q.data!} />
    </>
  )
}

/** Stand-in until ss-engine's ShortlistSheet lands; same props shape, swap the import then. */
function IdeaShortlistSheet({ open, onOpenChange, data }: { open: boolean; onOpenChange: (o: boolean) => void; data: Shortlist }) {
  const [picked, setPicked] = React.useState<string[]>(() => data.creators.slice(0, 3).map((c) => c.handle))
  const toggle = (h: string) => setPicked((p) => (p.includes(h) ? p.filter((x) => x !== h) : [...p, h]))
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="ss grid w-full content-start gap-5 overflow-y-auto p-6 sm:max-w-[480px]">
        <SheetHeader className="p-0 text-left">
          <SheetTitle className="disp text-[24px] font-extrabold leading-tight">Creators for this idea</SheetTitle>
          <SheetDescription className="text-[14px] text-[var(--mute)]">{data.reason || data.need}</SheetDescription>
        </SheetHeader>
        <ul className="grid gap-2">
          {data.creators.map((c) => {
            const on = picked.includes(c.handle)
            return (
              <li key={c.handle}>
                <button type="button" aria-pressed={on} onClick={() => toggle(c.handle)}
                  className={cn('grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 rounded-[18px] border p-3 text-left transition-colors', on ? 'border-[var(--ink)] bg-[var(--stage)]' : 'border-[var(--line)] hover:border-[var(--ink)]')}>
                  <Avatar src={c.avatar_url} name={c.handle} size={44} />
                  <span className="grid min-w-0 gap-0.5">
                    <b className="truncate text-[14px]">@{c.handle}</b>
                    <span className="text-[12px] tabular-nums text-[var(--mute)]">
                      {c.followers != null ? `${fmtNum(c.followers)} followers` : ''}{c.engagement_rate != null ? `, ${c.engagement_rate.toFixed(1)}% engagement` : ''}{c.country ? `, ${c.country}` : ''}
                    </span>
                    <span className="line-clamp-2 text-[12px]">{c.why}</span>
                  </span>
                  <span className="text-right text-[12px] font-semibold tabular-nums">{c.price_from_aed_cents != null ? <>from<br />{dirham(c.price_from_aed_cents)}</> : null}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <div className="sticky bottom-0 grid gap-2 bg-[var(--bg)] pt-2">
          <ActionButton label={`Get pricing for ${picked.length} creator${picked.length === 1 ? '' : 's'}`} busyLabel="Sending" doneLabel="Sent" tone="lime"
            onAction={async () => {
              if (!picked.length) { ssToast('Pick at least one creator'); return }
              const ids = data.creators.filter((c) => picked.includes(c.handle)).map((c) => c.profile_id).slice(0, 12)
              await shortlistApi.pricing({ need: data.need, profile_ids: ids })
              ssToast('Our team will send prices for these creators')
            }} />
          <span className="text-[12px] text-[var(--mute)]">Our team confirms availability and sends one price per creator. No credits used.</span>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export function CreatorsHint() {
  return <span className="inline-flex items-center gap-1 text-[11px] font-bold"><Users className="size-3" />Creators</span>
}
