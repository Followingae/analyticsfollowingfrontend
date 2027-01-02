"use client"

export const dynamic = 'force-dynamic'

/**
 * Creators (founder, 2 Jan 2027): five groups, one per next step, as photo cards. "Table and
 * filters" is the database as it has always been, with its own views; a link that carries a
 * filter (Coverage, Scout's plan) opens straight on it.
 */
import { Suspense, useCallback, useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { CheckCircle2, LayoutGrid, Loader2, Plus, Radar, Table2, Tag, Users2 } from "lucide-react"
import { toast } from "sonner"
import { SuperadminLayout } from "@/components/layouts/SuperadminLayout"
import { CreatorGroups, type CreatorGroup, type CreatorGroupsData, type GroupedCreator, type Prices } from "@/components/superadmin/influencer-database/CreatorGroups"
import { InfluencerDatabasePage } from "@/components/superadmin/influencer-database/InfluencerDatabasePage"
import { NetworkBrowser } from "@/components/scout/NetworkBrowser"
import { Button } from "@/components/ui/button"
import { useAdminAccess } from "@/hooks/useAdminAccess"
import { cn } from "@/lib/utils"
import { creatorIntakeApi } from "@/services/creatorIntakeApi"

type View = "all" | "ready" | "no_pricing" | "found"
const VIEWS: { key: View; label: string; icon: typeof Users2 }[] = [
  { key: "all", label: "Everyone", icon: Users2 },
  { key: "ready", label: "Ready to use", icon: CheckCircle2 },
  { key: "no_pricing", label: "Needs rates", icon: Tag },
  { key: "found", label: "Discovered", icon: Radar },
]
/** Every filter the table reads from a link, so none of them is ever lost on the cards. */
const FILTERS = ["search", "sort_by", "sort_order", "page", "page_size", "categories", "countries", "has_pricing", "pricing", "stale_costs",
                 "status", "min_followers", "max_followers", "data_state", "origin", "view"]
const KEYS: CreatorGroup[] = ["ready", "price", "rates", "barter", "app"]

function TableMode() {
  const params = useSearchParams()
  const initial = params.get("data_state")
  const [view, setView] = useState<View>(
    initial === "ready" || initial === "no_pricing" ? initial : params.get("view") === "found" ? "found" : "all")
  const { canDestroy } = useAdminAccess()
  return (
    <>
      <div role="tablist" aria-label="Which creators" className="inline-flex w-fit max-w-full flex-wrap rounded-full border bg-background p-1">
        {VIEWS.map(({ key, label, icon: Icon }) => (
          <button key={key} type="button" role="tab" aria-selected={view === key} onClick={() => setView(key)}
                  className={cn("inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm transition",
                                view === key ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>
            <Icon className="h-3.5 w-3.5" />{label}
          </button>
        ))}
      </div>
      {view === "found"
        ? <NetworkBrowser defaultSegment="light" canAdd={canDestroy} />
        : <InfluencerDatabasePage key={view} dataState={view === "all" ? null : view} />}
    </>
  )
}

function Groups({ focus, start }: { focus: string | null; start?: CreatorGroup }) {
  const router = useRouter()
  const [d, setD] = useState<CreatorGroupsData | null>(null)
  const [bad, setBad] = useState(false)
  const load = useCallback(async () => {
    try { setD((await creatorIntakeApi.groups()).data); setBad(false) } catch { setBad(true) }
  }, [])
  useEffect(() => { load() }, [load])
  const told = useRef(false)
  useEffect(() => {
    if (!d || !focus || told.current) return
    told.current = true
    if (!d.people.some(p => p.username.toLowerCase() === focus.toLowerCase())) toast(`@${focus} is not in Creators`)
  }, [d, focus])

  /** Moves the card at once; the server has already said yes by the time this runs. */
  const move = (p: GroupedCreator, to: CreatorGroup, patch: Partial<GroupedCreator>) => setD(o => o && ({
    ...o, sent: o.sent - (p.group === "rates" && p.has_sent ? 1 : 0),
    counts: { ...o.counts, [p.group]: o.counts[p.group] - 1, [to]: o.counts[to] + 1 },
    people: [{ ...p, ...patch, group: to }, ...o.people.filter(x => x.username !== p.username)],
  }))
  const say = (e: unknown) => { toast.error((e as Error).message); throw e }

  const save = async (p: GroupedCreator, cost: Prices, sell: Prices) => {
    if (!p.id) return
    try {
      if (p.group === "rates") {
        const extra = [...Object.entries(p.sent ?? {}).filter(([k]) => k === "ugc" || k === "shoot").map(([k, v]) => `${k === "ugc" ? "UGC video" : "Shoot per hour"}: AED ${v.toLocaleString()}`), ...(p.sent_words ?? [])]
        await creatorIntakeApi.captureCost(p.id, { cost_pricing: cost, note: p.has_sent ? ["Sent to Scout", ...extra].join(". ") : undefined })
        move(p, "price", { cost, sent: null, sent_words: [], has_sent: false })
        toast.success(`@${p.username} now needs ${d?.can_price ? "your" : "a"} price`)
      } else {
        await creatorIntakeApi.approve(p.id, { sell_pricing: sell })
        move(p, "ready", { sell: { ...p.sell, ...sell } })
        toast.success(`@${p.username} is ready for proposals`)
      }
    } catch (e) { say(e) }
  }
  const add = async (p: GroupedCreator) => {
    try {
      const r = await creatorIntakeApi.addFromApp(p.username)
      move(p, "rates", { id: r.data.id })
      toast.success(`@${p.username} added, now needs their rates`)
    } catch (e) { say(e) }
  }

  if (!d) return bad ? (
    <div className="flex flex-col items-center gap-3 rounded-[28px] border bg-card px-6 py-14 text-center text-sm">
      <p>Creators did not load.</p><Button size="sm" variant="outline" className="rounded-full" onClick={load}>Try again</Button>
    </div>) : <div className="flex justify-center py-24"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
  return <CreatorGroups data={d} focus={focus} start={start} onSave={save} onAdd={add} onOpen={u => router.push(`/creator-analytics/${encodeURIComponent(u)}`)} />
}

function Inner() {
  const params = useSearchParams()
  const router = useRouter()
  const focus = params.get("creator")
  const start = KEYS.find(k => k === params.get("group"))
  const [table, setTable] = useState(() => !focus && !start && FILTERS.some(k => params.get(k)))
  return (
    <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-6 pb-24">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Creators</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="rounded-full" onClick={() => { setTable(!table); router.replace("/work/influencers", { scroll: false }) }}>
            {table ? <LayoutGrid className="h-4 w-4" /> : <Table2 className="h-4 w-4" />}{table ? "Groups" : "Table and filters"}</Button>
          {/* The table carries its own Add button, beside what it adds to. */}
          {!table && <Button size="sm" className="rounded-full" onClick={() => router.push("/work/influencers/add")}><Plus className="h-4 w-4" />Add a creator</Button>}
        </div>
      </header>
      {table ? <TableMode /> : <Groups focus={focus} start={start} />}
    </div>
  )
}

export default function SuperadminInfluencersPage() {
  return (
    <SuperadminLayout>
      <Suspense fallback={null}><Inner /></Suspense>
    </SuperadminLayout>
  )
}
