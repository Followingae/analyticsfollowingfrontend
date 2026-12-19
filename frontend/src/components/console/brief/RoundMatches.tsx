'use client'

/**
 * Who we already hold that fits this brief, before anybody new is looked for.
 *
 * Two groups, because they are two jobs: with a price, they can go to the client; with none,
 * somebody has to ask for it, and those who already answered us come first. The plain order is
 * on screen at once; the bios and posts are read behind it and the order settles.
 */
import * as React from 'react'
import { BadgeCheck, Check, ChevronDown, CircleHelp, Loader2, MessageCircle, Plus, Radar, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Aed } from '@/components/console/primitives'
import { cdnAvatar } from '@/lib/avatar'
import { imdListsApi, type RoundMatch, type RoundMatches as Found } from '@/services/imdListsApi'

type Which = 'priced' | 'unpriced'
const FIRST = 8
const k = (n: number) => (n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${Math.round(n / 1000)}K` : String(n))
const PRICE_LABEL: Record<string, string> = { reel: 'Reel', story: 'Story', post: 'Post', carousel: 'Carousel', tiktok_video: 'TikTok' }

export function RoundMatches({ load, listId, onAdded }: {
  load: (q: { ai?: boolean; limit?: number }) => Promise<Found>
  /** With an open round they can be put on its roster from here. */
  listId?: string
  onAdded?: () => void
}) {
  const [data, setData] = React.useState<Found | null>(null)
  const [failed, setFailed] = React.useState(false)
  const [reading, setReading] = React.useState(false)
  const [which, setWhich] = React.useState<Which>('priced')
  const [all, setAll] = React.useState(false)
  const [adding, setAdding] = React.useState<string | null>(null)
  const [added, setAdded] = React.useState<string[]>([])
  const run = React.useRef(0)
  const loader = React.useRef(load)
  loader.current = load

  const go = React.useCallback(async () => {
    const mine = ++run.current
    setFailed(false)
    try {
      const d = await loader.current({})
      if (run.current !== mine) return
      setData(d)
      if (!d.priced.total && d.unpriced.total) setWhich('unpriced')
      setReading(true)
      // The better order is worth waiting for, never worth an error.
      const better = await loader.current({ ai: true }).catch(() => null)
      if (run.current === mine && better) setData(better)
    } catch {
      if (run.current === mine) setFailed(true)
    } finally {
      if (run.current === mine) setReading(false)
    }
  }, [])
  React.useEffect(() => { void go(); return () => { run.current += 1 } }, [go])

  const add = async (m: RoundMatch) => {
    if (!listId || !m.id) return
    setAdding(m.username)
    try {
      await imdListsApi.addItems(listId, [m.id])
      setAdded((v) => [...v, m.username])
      toast.success(`${m.username} is on the roster`)
      onAdded?.()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not add them')
    } finally { setAdding(null) }
  }

  if (failed) {
    return (
      <div className="flex items-center gap-ds-3 text-ds-body-sm text-muted-foreground">
        The creators we hold did not load.<Button size="sm" variant="outline" onClick={go}>Try again</Button>
      </div>
    )
  }
  if (!data) return <div className="space-y-ds-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-ds-xl" />)}</div>

  const group = data[which]
  const rows = all ? group.items : group.items.slice(0, FIRST)
  return (
    <div className="flex flex-col gap-ds-3">
      <div className="flex flex-wrap items-center justify-between gap-ds-2">
        <ToggleGroup type="single" size="sm" variant="outline" value={which} className="w-full sm:w-auto"
                     onValueChange={(v: string) => { if (v) { setWhich(v as Which); setAll(false) } }}>
          <ToggleGroupItem value="priced" className="px-4">With a price ({data.priced.total})</ToggleGroupItem>
          <ToggleGroupItem value="unpriced" className="px-4">No price yet ({data.unpriced.total})</ToggleGroupItem>
        </ToggleGroup>
        <span className="flex items-center gap-1.5 text-ds-caption text-muted-foreground">
          {reading ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Reading their bios and posts</>
            : data.ai ? <><Sparkles className="h-3.5 w-3.5" />Best fit first</> : 'Best fit first'}
        </span>
      </div>
      {data.check_gender && (
        <p className="text-ds-caption text-muted-foreground">
          The brief asks for {data.check_gender} only. That is not in our records, so check each profile.
        </p>
      )}
      {rows.length === 0 ? (
        <p className="py-ds-4 text-ds-body-sm text-muted-foreground">
          {which === 'priced' ? 'Nobody with a price fits this brief.' : 'Nobody else we hold fits this brief.'}
        </p>
      ) : (
        <ul className="divide-y">
          {rows.map((m) => (
            <Row key={m.username} m={m} which={which} busy={adding === m.username} done={added.includes(m.username)}
                 onAdd={listId && m.id ? () => add(m) : undefined} />
          ))}
        </ul>
      )}
      {group.items.length > FIRST && (
        <Button variant="ghost" size="sm" className="self-center" onClick={() => setAll((v) => !v)}>
          {all ? 'Show fewer' : `Show the best ${group.items.length}`}
          <ChevronDown className={all ? 'ml-1.5 h-4 w-4 rotate-180' : 'ml-1.5 h-4 w-4'} />
        </Button>
      )}
    </div>
  )
}

function Row({ m, which, busy, done, onAdd }: {
  m: RoundMatch; which: Which; busy: boolean; done: boolean; onAdd?: () => void
}) {
  const facts = [m.followers ? `${k(m.followers)} followers` : null, m.city || m.country,
                 m.median_views ? `${k(m.median_views)} views` : null].filter(Boolean).join(' · ')
  const said = m.reasons.find((r) => r.ai)
  const rest = m.reasons.filter((r) => !r.ai)
  const prices = Object.entries(Object.keys(m.price.cost || {}).length ? m.price.cost! : m.price.sell || {}).slice(0, 2)
  return (
    <li className="flex flex-wrap items-start gap-ds-3 py-ds-3 sm:flex-nowrap">
      <Avatar className="h-11 w-11 shrink-0">
        <AvatarImage src={cdnAvatar(m.avatar_url)} alt="" />
        <AvatarFallback>{(m.full_name || m.username).charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1 basis-[60%]">
        <p className="flex flex-wrap items-center gap-x-ds-2">
          {m.has_analytics ? (
            <a href={`/creator-analytics/${m.username}`} target="_blank" rel="noreferrer" className="truncate font-medium hover:underline">{m.full_name || m.username}</a>
          ) : (
            <a href={`https://www.instagram.com/${m.username}/`} target="_blank" rel="noreferrer" className="truncate font-medium hover:underline">{m.full_name || m.username}</a>
          )}
          <span className="truncate text-ds-caption text-muted-foreground">@{m.username}</span>
          {m.has_analytics && <BadgeCheck className="h-3.5 w-3.5 text-[var(--tone-good-dot)]" aria-label="Analytics held" />}
        </p>
        {facts && <p className="text-ds-caption text-muted-foreground">{facts}</p>}
        {said && <p className="mt-ds-1 text-ds-body-sm">{said.text}</p>}
        <p className="mt-ds-1 flex flex-wrap gap-x-ds-3 gap-y-0.5 text-ds-caption">
          {rest.map((r, i) => (
            <span key={i} className={r.ok ? 'inline-flex items-center gap-1 text-muted-foreground' : 'inline-flex items-center gap-1 text-[var(--tone-warn-ink)]'}>
              {r.ok ? <Check className="h-3 w-3 text-[var(--tone-good-dot)]" /> : <CircleHelp className="h-3 w-3" />}{r.text}
            </span>
          ))}
        </p>
      </div>
      <div className="flex w-full shrink-0 items-center justify-between gap-ds-3 pl-14 sm:pl-0 sm:w-auto sm:flex-col sm:items-end sm:gap-ds-2">
        {which === 'priced' ? (
          <span className="flex gap-ds-3 text-ds-body-sm tabular-nums sm:flex-col sm:items-end sm:gap-0">
            {prices.length ? prices.map(([key, v]) => (
              <span key={key} className="inline-flex items-baseline gap-1.5">
                <span className="text-ds-caption text-muted-foreground">{PRICE_LABEL[key] || key}</span><Aed>{v.toLocaleString('en-US')}</Aed>
              </span>
            )) : <span className="text-ds-caption text-muted-foreground">Package price</span>}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-ds-caption text-muted-foreground">
            {m.by_scout && !m.in_database ? <Radar className="h-3.5 w-3.5" /> : <MessageCircle className="h-3.5 w-3.5" />}
            {m.by_scout && m.contact.key === 'new' ? 'Found by Scout' : m.contact.label}
          </span>
        )}
        {onAdd && (done ? (
          <span className="inline-flex h-8 items-center gap-1 text-ds-caption text-[var(--tone-good-ink)]"><Check className="h-3.5 w-3.5" />Added</span>
        ) : (
          <Button size="sm" variant="outline" className="h-8" disabled={busy} onClick={onAdd}>
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="mr-1 h-3.5 w-3.5" />}Add
          </Button>
        ))}
      </div>
    </li>
  )
}
