"use client"

/**
 * The creator queue (founder, 30 Dec 2026): everyone in line for Following and Inflink, by how
 * far they have got. Superadmins only: the page does not draw it for anyone else, and the
 * server answers 404 to them. Read only. Photo cards with what
 * Scout already read about each person; a card opens in place, one at a time.
 */
import * as React from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import { motion } from "motion/react"
import { BadgeCheck, CheckCircle2, Clock3, Eye, Instagram, Loader2, Mail, MapPin, MessageCircle, Search, SearchCheck, TriangleAlert, UserX, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Aed, CARD } from "@/components/console/primitives"
import { cn } from "@/lib/utils"
import { scoutApi, type CreatorQueue as Queue, type QueuePerson, type QueueQuery, type QueueStage } from "@/services/scoutApi"
import { KIND } from "./NetworkBrowser"
import { ago, compact } from "./WorkerPill"
import { when } from "./scoutText"

const STAGE: Record<QueueStage, { label: string; Icon: typeof Mail }> = {
  filled: { label: "Filled in", Icon: CheckCircle2 },
  opened: { label: "Opened", Icon: Eye },
  emailed: { label: "Emailed", Icon: Mail },
  next: { label: "Next to email", Icon: Clock3 },
  finding: { label: "Finding email", Icon: SearchCheck },
  instagram: { label: "Instagram only", Icon: Instagram },
  said_no: { label: "Said no", Icon: UserX },
  problem: { label: "Bad address", Icon: TriangleAlert },
}
const ORDER = Object.keys(STAGE) as QueueStage[]
const RATES: [string, string][] = [["reel", "Reel"], ["story", "Story"], ["ugc", "UGC video"], ["shoot", "Photoshoot, per hour"]]
const DM: Record<string, string> = { approved: "Waiting", sending: "Sending", sent: "Sent", replied: "Replied", skipped: "Not needed", failed: "Did not go", proposed: "To approve" }
const PAGE = 24, MOST = 240

const LANG: Record<string, string> = { en: "English", ar: "Arabic", arabizi: "Arabizi", hi: "Hindi", ur: "Urdu", tl: "Tagalog", ru: "Russian", fr: "French",
  es: "Spanish", fa: "Farsi", de: "German", it: "Italian", pt: "Portuguese", tr: "Turkish", uk: "Ukrainian" }
const num = (x: number | null | undefined) => (x == null ? null : compact(Math.round(Number(x))))

function Photo({ p }: { p: QueuePerson }) {
  const [bad, setBad] = useState(false)
  if (p.avatar && !bad) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={p.avatar} alt="" loading="lazy" onError={() => setBad(true)}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03] motion-reduce:transform-none" />
  }
  return <span className="flex h-full w-full items-center justify-center bg-muted text-4xl font-semibold uppercase text-muted-foreground">{p.username.slice(0, 2)}</span>
}

function StageBadge({ stage, className }: { stage: QueueStage; className?: string }) {
  const { label, Icon } = STAGE[stage]
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium",
      stage === "filled" ? "bg-[#d3ff02] text-[#12171c]" : "bg-white/95 text-[#12171c]", className)}>
      <Icon className="h-3.5 w-3.5" />{label}
    </span>
  )
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-1 text-sm font-medium tabular-nums">{children}</div>
    </div>
  )
}

function PersonCard({ p, open, onToggle }: { p: QueuePerson; open: boolean; onToggle: () => void }) {
  const kinds = p.talent_kinds.map(k => KIND[k] || k), tags = [...kinds.slice(0, 1), ...p.categories.slice(0, 2)]
  return (
    <button type="button" onClick={onToggle} aria-expanded={open}
            className={cn(CARD, "group flex min-w-0 flex-col overflow-hidden rounded-[28px] bg-card text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              open ? "ring-2 ring-foreground" : "hover:border-foreground/30")}>
      <span className="relative block aspect-square w-full overflow-hidden">
        <Photo p={p} />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/75 to-transparent" />
        <StageBadge stage={p.stage} className="absolute left-3 top-3" />
        <span className="absolute inset-x-4 bottom-3 text-white">
          <span className="flex items-center gap-1 text-[15px] font-semibold"><span className="truncate">@{p.username}</span>{p.is_verified && <BadgeCheck className="h-4 w-4 shrink-0" />}</span>
          {p.city && <span className="flex items-center gap-1 truncate text-xs text-white/85"><MapPin className="h-3 w-3 shrink-0" />{p.city.split(",")[0]}</span>}
        </span>
      </span>
      <span className="flex w-full flex-1 flex-col gap-3 p-4">
        <span className="flex flex-wrap items-baseline justify-between gap-x-2 tabular-nums">
          <span className="text-lg font-semibold">{num(p.followers) ?? "–"}<span className="ml-1 text-xs font-normal text-muted-foreground">followers</span></span>
          {p.rates?.reel != null
            ? <span className="text-sm font-medium"><Aed>{p.rates.reel.toLocaleString()}</Aed><span className="ml-1 text-xs font-normal text-muted-foreground">a reel</span></span>
            : p.engagement_rate != null && <span className="text-sm font-medium">{Number(p.engagement_rate).toFixed(1)}%<span className="ml-1 text-xs font-normal text-muted-foreground">engaged</span></span>}
        </span>
        <span className="flex flex-wrap gap-1.5">
          {tags.map((x, i) => <span key={x + i} className={cn("rounded-full px-2.5 py-1 text-[11px] capitalize", i < kinds.slice(0, 1).length ? "bg-foreground text-background" : "bg-muted")}>{x}</span>)}
        </span>
      </span>
    </button>
  )
}

/** Opens in place, across the full width under the row the card sits in. */
function PersonDetail({ p, onProfile, onClose }: { p: QueuePerson; onProfile: (u: string) => void; onClose: () => void }) {
  const facts: [string, React.ReactNode][] = ([["Engaged", p.engagement_rate != null ? `${Number(p.engagement_rate).toFixed(1)}%` : null],
    ["Average views", num(p.avg_views)], ["Average likes", num(p.avg_likes)],
    ["Posts a week", p.posts_per_week != null ? Number(p.posts_per_week).toFixed(1) : null],
    ["Last post", p.last_post_at ? `${ago(p.last_post_at)} ago` : null],
    ["Languages", p.languages.map(l => LANG[l] || l.toUpperCase()).slice(0, 3).join(", ") || null],
    ["Seen at", [...new Set(p.places.map(x => x.split(",")[0].trim()))].slice(0, 2).join(", ") || null], ["Agency", p.represented_by]] as [string, React.ReactNode][]).filter(f => f[1])
  const steps: [string, string | null, typeof Mail][] = [["Emailed", p.emailed_at, Mail], ["Opened the page", p.opened_at, Eye], ["Sent rates", p.submitted_at, CheckCircle2]]
  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
                className={cn(CARD, "relative col-span-full flex flex-col gap-8 rounded-[28px] bg-card p-6 sm:p-8")}>
      <Button size="icon" variant="ghost" className="absolute right-4 top-4 rounded-full" aria-label="Close" onClick={onClose}><X className="h-4 w-4" /></Button>
      <div className="flex flex-col gap-3 pr-10">
        <p className="text-xl font-semibold tracking-tight">{p.full_name || `@${p.username}`}</p>
        {p.ai_summary && <p className="max-w-2xl text-sm text-muted-foreground">{p.ai_summary}</p>}
        <div className="flex flex-wrap gap-1.5">
          {p.talent_kinds.map(k => <span key={k} className="rounded-full bg-foreground px-3 py-1 text-xs text-background">{KIND[k] || k}</span>)}
          {p.categories.map(c => <span key={c} className="rounded-full bg-muted px-3 py-1 text-xs capitalize">{c}</span>)}
        </div>
      </div>
      {p.rates && (
        <div className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-[18px] bg-muted/60 p-5 md:grid-cols-4">
          {RATES.map(([k, l]) => (
            <div key={k} className="min-w-0">
              <p className="text-xs text-muted-foreground">{l}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">
                {p.rates?.[k] != null ? <Aed>{p.rates[k].toLocaleString()}</Aed> : <span className="text-base text-muted-foreground">Not given</span>}
              </p>
            </div>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">{facts.map(([l, v]) => <Fact key={l} label={l}>{v}</Fact>)}</div>
      <div className="grid gap-x-6 gap-y-5 border-t pt-6 sm:grid-cols-3 lg:grid-cols-5">
        {steps.map(([l, at, Icon]) => (
          <div key={l} className={cn("flex items-center gap-3", !at && "opacity-50")}>
            <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", at ? "bg-[#d3ff02] text-[#12171c]" : "bg-muted")}><Icon className="h-4 w-4" /></span>
            <span className="min-w-0"><span className="block text-sm font-medium">{l}</span><span className="block text-xs text-muted-foreground">{at ? when(at) : "Not yet"}</span></span>
          </div>
        ))}
        <Fact label="Following message">{p.following_dm ? DM[p.following_dm] || p.following_dm : "None"}</Fact>
        <Fact label="Inflink invite">{p.inflink_dm ? DM[p.inflink_dm] || p.inflink_dm : "None"}</Fact>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" className="rounded-full" onClick={() => onProfile(p.username)}>Open creator</Button>
        <Button size="sm" variant="outline" className="rounded-full" asChild>
          <a href={`https://www.instagram.com/${encodeURIComponent(p.username)}/`} target="_blank" rel="noreferrer"><Instagram className="h-3.5 w-3.5" />Instagram</a>
        </Button>
        {p.whatsapp && (
          <span className="inline-flex flex-wrap items-center gap-1.5 px-2 text-sm tabular-nums">
            <MessageCircle className="h-4 w-4 text-muted-foreground" />{p.whatsapp}
            <span className="text-xs text-muted-foreground">{p.whatsapp_ok ? "Happy to get job messages" : "No job messages"}</span>
          </span>
        )}
      </div>
    </motion.div>
  )
}

function Chips({ label, all, items, value, onPick, name }: {
  label: string; all: string; items: Record<string, number>; value: string | null; onPick: (v: string | null) => void; name: (k: string) => string
}) {
  const list = Object.entries(items).sort((a, b) => b[1] - a[1]).slice(0, 14)
  if (value && !list.some(([k]) => k === value)) list.unshift([value, items[value] || 0])
  return (
    <div role="group" aria-label={label} className="-mx-1 flex gap-1.5 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
      {([[null, all, null], ...list.map(([k, n]) => [k, name(k), n])] as [string | null, string, number | null][]).map(([k, l, n]) => (
        <button key={l} type="button" aria-pressed={value === k} onClick={() => onPick(value === k ? null : k)}
                className={cn("shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs capitalize transition",
                  value === k ? "border-foreground bg-foreground text-background" : "bg-card hover:border-foreground/40")}>
          {l}{n != null && <span className="ml-1 tabular-nums opacity-60">{n.toLocaleString()}</span>}
        </button>
      ))}
    </div>
  )
}

type Load = (q: QueueQuery) => Promise<{ data: Queue }>

export function CreatorQueue({ onOpen, load: loader = scoutApi.creatorQueue }: { onOpen: (username: string) => void; load?: Load }) {
  const [data, setData] = useState<Queue | null>(null)
  const [failed, setFailed] = useState(false)
  const [stage, setStage] = useState<QueueStage | null>(null)
  const [kind, setKind] = useState<string | null>(null)
  const [category, setCategory] = useState<string | null>(null)
  const [sort, setSort] = useState<NonNullable<QueueQuery["sort"]>>("step")
  const [search, setSearch] = useState("")
  const [q, setQ] = useState("")
  const [limit, setLimit] = useState(PAGE)
  const [openRow, setOpenRow] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const turn = useRef(0)

  useEffect(() => { const t = setTimeout(() => { setQ(search.trim()); setLimit(PAGE) }, 300); return () => clearTimeout(t) }, [search])
  // Only the newest answer is shown, so a slow one can never replace a later pick.
  const load = useCallback(async () => {
    const mine = ++turn.current
    setBusy(true)
    try {
      const r = await loader({ stage: stage || undefined, kind: kind || undefined, category: category || undefined, sort, search: q || undefined, limit })
      if (mine === turn.current) { setData(r.data); setFailed(false) }
    } catch { if (mine === turn.current) setFailed(true) }
    finally { if (mine === turn.current) setBusy(false) }
  }, [loader, stage, kind, category, sort, q, limit])
  useEffect(() => {
    load()
    const t = setInterval(() => { if (!document.hidden) load() }, 30000)
    return () => clearInterval(t)
  }, [load])

  const counts = data?.counts || {}
  const all = ORDER.reduce((n, s) => n + (counts[s] || 0), 0)
  const total = stage ? counts[stage] || 0 : all
  const fresh = () => { setLimit(PAGE); setOpenRow(null) }
  const pick = (s: QueueStage | null) => { setStage(s); fresh() }
  const tabs: [QueueStage | null, string, number][] = [[null, "Everyone", all],
    ...ORDER.filter(s => counts[s] || s === stage || ["filled", "opened", "emailed", "next"].includes(s)).map(s => [s, STAGE[s].label, counts[s] || 0] as [QueueStage, string, number])]

  return (
    <section aria-label="Creator queue" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Creator queue</h2>
          <p className="text-sm text-muted-foreground">
            {data ? `${data.emailed_24h} of ${data.daily} emails sent in the last 24 hours${data.sending ? "" : " · paused"}` : "Following and Inflink"}
          </p>
        </div>
        <div className="flex w-full items-center gap-2 sm:w-auto">
        <select aria-label="Sort" value={sort} onChange={e => { setSort(e.target.value as typeof sort); fresh() }}
                className="h-10 shrink-0 rounded-full border bg-card px-3 text-sm">
          <option value="step">Furthest along</option>
          <option value="followers">Most followers</option>
          <option value="engagement">Most engaged</option>
        </select>
        <div className="relative min-w-0 flex-1 sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="h-10 rounded-full pl-9" placeholder="Handle or name" aria-label="Search the queue" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        </div>
      </div>

      {!data ? (
        failed ? (
          <div className={cn(CARD, "flex flex-col items-center gap-3 rounded-[28px] bg-card px-6 py-14")}>
            <p className="text-sm text-muted-foreground">The queue did not load.</p>
            <Button size="sm" className="rounded-full" onClick={load}>Try again</Button>
          </div>
        ) : <div className="flex justify-center py-16"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-[repeat(auto-fit,minmax(130px,1fr))]">
            {tabs.map(([s, label, n]) => {
              const on = stage === s
              const Icon = s ? STAGE[s].Icon : null
              return (
                <button key={label} type="button" aria-pressed={on} onClick={() => pick(s)}
                        className={cn(CARD, "rounded-[28px] bg-card p-4 text-left sm:p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          s === "filled" && "border-transparent bg-[#d3ff02] text-[#12171c]",
                          on ? "ring-2 ring-foreground" : "hover:border-foreground/30")}>
                  <span className="flex h-4 items-center">{Icon && <Icon className="h-4 w-4 opacity-70" />}</span>
                  <span className="mt-3 block text-2xl font-semibold leading-none sm:mt-4 sm:text-3xl tracking-tight tabular-nums">{n.toLocaleString()}</span>
                  <span className={cn("mt-2 block text-xs", s === "filled" ? "text-[#12171c]/75" : "text-muted-foreground")}>{label}</span>
                </button>
              )
            })}
          </div>

          <div className="flex flex-col gap-1.5">
            <Chips label="What they do" all="All talent" items={data.kinds} value={kind} name={k => KIND[k] || k} onPick={k => { setKind(k); fresh() }} />
            <Chips label="Category" all="All categories" items={data.categories} value={category} name={k => k} onPick={k => { setCategory(k); fresh() }} />
          </div>

          {data.people.length === 0
            ? <p className={cn(CARD, "rounded-[28px] bg-card px-6 py-14 text-center text-sm text-muted-foreground")}>{q ? "Nobody by that name here." : "Nobody here right now."}</p>
            : (
              <div className={cn("grid grid-flow-row-dense grid-cols-2 gap-3 transition-opacity sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5", busy && "opacity-70")}>
                {data.people.map(p => (
                  <React.Fragment key={p.username}>
                    <PersonCard p={p} open={openRow === p.username} onToggle={() => setOpenRow(openRow === p.username ? null : p.username)} />
                    {openRow === p.username && <PersonDetail p={p} onProfile={onOpen} onClose={() => setOpenRow(null)} />}
                  </React.Fragment>
                ))}
              </div>
            )}
          {total > data.people.length && limit < MOST && (
            <Button variant="outline" size="sm" className="self-center rounded-full" disabled={busy} onClick={() => setLimit(l => Math.min(MOST, l + PAGE))}>
              Show more
            </Button>
          )}
          {total > MOST && limit >= MOST && <p className="text-center text-xs text-muted-foreground">Showing the first 240. Search to find anyone else.</p>}
        </>
      )}
    </section>
  )
}
