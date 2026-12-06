'use client'

/**
 * Catch-up: "Since you were last here". Shown on Today after more than 12 hours away.
 * Plain rules over existing reads (badges, my Log, pieces waiting on clients). Nothing sent.
 */

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, History, X } from 'lucide-react'
import { Tile } from '@/components/merchant/bits'
import { Button } from '@/components/ui/button'
import { logApi } from '@/services/logApi'
import { contentAdminApi } from '@/services/contentDeliveryApi'

const KEY = 'fl.today.lastSeen'
const AWAY_MS = 12 * 60 * 60 * 1000

interface Line { key: string; text: string; href: string }

function plural(n: number, one: string, many = `${one}s`) { return `${n} ${n === 1 ? one : many}` }

/** Reads and refreshes last_seen. Returns the previous visit when it was over 12 hours ago. */
function awaySince(): number | null {
  try {
    const prev = Number(localStorage.getItem(KEY) || 0)
    localStorage.setItem(KEY, String(Date.now()))
    return prev && Date.now() - prev > AWAY_MS ? prev : null
  } catch { return null }
}

export function CatchUp({ badges }: { badges: Record<string, number> }) {
  const [since, setSince] = useState<number | null>(null)
  const [lines, setLines] = useState<Line[] | null>(null)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const prev = awaySince()
    setSince(prev)
    if (!prev) return
    const mark = () => { try { localStorage.setItem(KEY, String(Date.now())) } catch { /* private mode */ } }
    const onHide = () => { if (document.visibilityState === 'hidden') mark() }
    document.addEventListener('visibilitychange', onHide)
    ;(async () => {
      const [log, waiting] = await Promise.allSettled([
        logApi.list({ view: 'mine', status: 'open' }),
        contentAdminApi.waitingOnClients(),
      ])
      const out: Line[] = []
      if (log.status === 'fulfilled') {
        const entries = log.value.entries || []
        const now = Date.now()
        const dayEnd = now + 24 * 60 * 60 * 1000
        const slipped = entries.filter(e => e.due_at && +new Date(e.due_at) > prev && +new Date(e.due_at) <= now)
        const overdue = entries.filter(e => e.late).length
        const dueSoon = entries.filter(e => e.due_at && !e.late && +new Date(e.due_at) <= dayEnd).length
        if (slipped.length) {
          out.push({ key: 'slipped', href: '/work/log',
                     text: `${plural(slipped.length, 'date')} slipped while you were away` })
        }
        if (overdue || dueSoon) {
          out.push({ key: 'log', href: '/work/log',
                     text: [overdue && `${plural(overdue, 'Log entry', 'Log entries')} overdue`,
                            dueSoon && `${dueSoon} due in the next day`].filter(Boolean).join(', ') })
        }
      }
      if (waiting.status === 'fulfilled') {
        for (const w of (waiting.value.items || []).slice(0, 3)) {
          out.push({ key: `w-${w.campaign_id}`, href: `/work/campaigns/${w.campaign_id}/content`,
                     text: `${plural(w.pieces, 'piece')} waiting on the client in ${w.campaign}, ${plural(w.days_waiting, 'day')}` })
        }
      }
      setLines(out)
    })()
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [])

  const decisions = badges.decisions || 0
  const all: Line[] = [
    ...(decisions ? [{ key: 'decisions', href: '/work/inbox', text: `${plural(decisions, 'decision')} waiting on you` }] : []),
    ...(lines || []),
  ]
  if (!since || hidden || lines === null || all.length === 0) return null

  const ago = Math.round((Date.now() - since) / 3_600_000)
  return (
    <Tile className="gap-1 p-5" aria-label="Since you were last here">
      <div className="mb-1 flex items-center justify-between gap-3">
        <h2 className="m-0 flex items-center gap-2 text-[15px] font-semibold">
          <History className="size-4 text-muted-foreground" strokeWidth={1.75} />Since you were last here
          <span className="text-[12px] font-normal text-muted-foreground">
            {ago >= 48 ? `${Math.round(ago / 24)} days ago` : `${ago} hours ago`}
          </span>
        </h2>
        <Button variant="ghost" size="icon" className="size-7" aria-label="Got it" title="Got it"
                onClick={() => setHidden(true)}>
          <X className="size-4" />
        </Button>
      </div>
      {all.map(l => (
        <Link key={l.key} href={l.href}
              className="group flex items-center justify-between gap-3 rounded-ds-md px-2 py-1.5 text-[13px] hover:bg-muted">
          <span>{l.text}</span>
          <ArrowRight className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </Link>
      ))}
    </Tile>
  )
}
