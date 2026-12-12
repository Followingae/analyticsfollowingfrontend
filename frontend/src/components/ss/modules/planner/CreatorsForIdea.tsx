'use client'

/**
 * "Creators for this idea": matched existing creators for one plan idea, from the shared
 * shortlist. A row of faces under the idea; tapping opens the shared ShortlistSheet with Get pricing.
 * Only "from" sell prices, never cost or margin.
 */
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight } from 'lucide-react'
import { dirhams } from '@/services/ssApi'
import { cn } from '@/lib/utils'
import { ShortlistSheet, sellApi, type SellFormat, type ShortlistNeed } from '@/components/ss/sell'
import { Avatar } from '../../ui'

const SELL_FORMAT: Record<string, SellFormat> = { reel: 'reel', post: 'post', carousel: 'post', story: 'story' }

export function CreatorsForIdea({ need, format, country, className }: { need: string; format?: string; country?: string; className?: string }) {
  const [open, setOpen] = React.useState(false)
  const body: ShortlistNeed = { need, country: country ?? null, formats: format && SELL_FORMAT[format] ? [SELL_FORMAT[format]] : undefined }
  const q = useQuery({ queryKey: ['ss', 'shortlist', need, format, country], staleTime: 600_000, retry: 0, queryFn: () => sellApi.shortlist(body) })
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
            {list.slice(0, 2).map((c) => `@${c.handle}`).join(', ')}{list.length > 2 ? ` and ${list.length - 2} more` : ''}{from.length ? `, from ${dirhams(Math.min(...from))}` : ''}
          </span>
        </span>
        <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
      </button>
      <ShortlistSheet open={open} onOpenChange={setOpen} need={body}
        prefill={{ state: 'ready', creators: list, reason: q.data?.reason }} />
    </>
  )
}
