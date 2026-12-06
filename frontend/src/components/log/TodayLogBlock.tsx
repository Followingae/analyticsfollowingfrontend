'use client'

/**
 * Today's Log block: my open Log entries, overdue first, with Quick log in reach.
 * The Log is kept by hand; this only reads it.
 */

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Clock, ListChecks, Plus } from 'lucide-react'
import { Tile } from '@/components/merchant/bits'
import { QuickLog } from '@/components/log/QuickLog'
import { KIND_LABEL, STATUS_LABEL, logApi, showUae, type LogEntry } from '@/services/logApi'
import { cn } from '@/lib/utils'

const SHOWN = 6

/** Overdue first, then soonest due, then the ones with no time. */
function rank(a: LogEntry, b: LogEntry): number {
  if (a.late !== b.late) return a.late ? -1 : 1
  const ta = a.due_at ? new Date(a.due_at).getTime() : Infinity
  const tb = b.due_at ? new Date(b.due_at).getTime() : Infinity
  return ta - tb
}

export function TodayLogBlock() {
  const [entries, setEntries] = useState<LogEntry[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)

  const load = useCallback(async () => {
    try {
      const d = await logApi.list({ view: 'mine', status: 'open' })
      setEntries([...(d.entries || [])].sort(rank))
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const late = (entries || []).filter(e => e.late).length
  const rows = (entries || []).slice(0, SHOWN)
  const more = (entries?.length || 0) - rows.length

  return (
    <Tile className="gap-1 p-5" aria-label="My Log">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 flex items-center gap-2 text-[15px] font-semibold">
            <ListChecks className="size-4 text-muted-foreground" strokeWidth={1.75} />My Log
          </h2>
          <span className="text-[12px] text-muted-foreground">
            {failed ? 'Could not load your entries.'
              : entries === null ? 'Loading'
              : entries.length === 0 ? 'Nothing open with your name on it.'
              : `${entries.length} open${late ? `, ${late} overdue` : ''}, overdue first`}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link href="/work/log"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-colors hover:border-foreground/30">
            All<ArrowRight className="size-3.5" strokeWidth={2} />
          </Link>
          <button type="button" onClick={() => setOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-[13px] font-medium text-background transition-opacity hover:opacity-90">
            <Plus className="size-3.5" strokeWidth={2} />Quick log
          </button>
        </div>
      </div>

      {rows.length > 0 && (
        <ul className="m-0 flex list-none flex-col p-0">
          {rows.map(e => (
            <li key={e.id} className="border-b border-border/60 last:border-0">
              <Link href="/work/log"
                    className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-muted/60">
                <span aria-hidden className={cn('size-1.5 shrink-0 rounded-full',
                  e.late ? 'bg-[var(--tone-bad-ink)]' : 'bg-muted-foreground/40')} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[14px] font-medium">{e.title}</span>
                  <span className="truncate text-[12.5px] text-muted-foreground">
                    {[KIND_LABEL[e.kind], e.client, e.campaign, e.status !== 'open' ? STATUS_LABEL[e.status] : null]
                      .filter(Boolean).join(' · ')}
                  </span>
                </span>
                {e.due_at && (
                  <span className={cn('inline-flex shrink-0 items-center gap-1 text-[11.5px] tabular-nums',
                                      e.late ? 'font-medium text-[var(--tone-bad-ink)]' : 'text-muted-foreground')}>
                    <Clock className="size-3" strokeWidth={2} />
                    {e.late ? 'Overdue, ' : ''}{showUae(e.due_at)}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {more > 0 && (
        <Link href="/work/log" className="pt-2 text-[12.5px] text-muted-foreground hover:text-foreground">
          {more} more in the Log
        </Link>
      )}

      <QuickLog open={open} onOpenChange={setOpen} onSaved={load} />
    </Tile>
  )
}
