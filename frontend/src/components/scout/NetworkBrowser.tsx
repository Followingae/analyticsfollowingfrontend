"use client"

/**
 * Everyone Scout has DISCOVERED (light profiles, not our roster), with the Creator database one
 * tab away. Photo cards, sorted by what each person does (founder, 25 Dec 2026). Pick one or many and Add to Database (main analytics), founders only.
 */
import * as React from "react"
import { useCallback, useEffect, useMemo, useState } from "react"
import { BadgeCheck, Check, Database, Loader2, Mail, MapPin, Search, Send, SlidersHorizontal, Smartphone, Sparkles, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { scoutApi, type NetworkCreator, type NetworkQuery, type ScoutCampaign, type TalentTab } from "@/services/scoutApi"
import { DmAboutMenu } from "./DmAboutMenu"

const CATEGORIES = ["fashion", "beauty", "lifestyle", "food", "travel", "fitness", "tech", "gaming", "business",
  "entertainment", "education", "automotive", "luxury", "family"]
const LANGS: [string, string][] = [["en", "English"], ["ar", "Arabic"], ["arabizi", "Arabizi"], ["hi", "Hindi"],
  ["ur", "Urdu"], ["tl", "Tagalog"], ["ru", "Russian"], ["fr", "French"]]
const SIZES: [string, number | undefined, number | undefined][] = [["Any size", undefined, undefined],
  ["1K to 10K", 1000, 10000], ["10K to 50K", 10000, 50000], ["50K to 250K", 50000, 250000], ["250K+", 250000, undefined]]

function compact(n?: number | null) {
  if (n == null) return "–"
  return n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${Math.round(n / 100) / 10}K` : String(n)
}

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick}
            className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs transition ${on
              ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40"}`}>
      {children}
    </button>
  )
}

export const KIND: Record<string, string> = {
  model: "Model", actor: "Actor", presenter: "Presenter", dancer: "Dancer", singer: "Singer", athlete: "Athlete",
  ugc_creator: "UGC", content_creator: "Creator", photographer: "Photographer", videographer: "Videographer",
  makeup_artist: "Makeup artist", stylist: "Stylist", designer: "Designer", agency: "Agency",
  brand_or_business: "Business", page: "Page",
}
const TABS: [TalentTab | undefined, string][] = [[undefined, "Everyone"], ["model", "Models"], ["creator", "Creators"],
  ["performer", "Performers"], ["crew", "Crew"], ["business", "Businesses"]]

function Photo({ c }: { c: NetworkCreator }) {
  const [bad, setBad] = useState(false)
  if (c.avatar && !bad) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={c.avatar} alt="" loading="lazy" onError={() => setBad(true)}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03] motion-reduce:transform-none" />
  }
  return <span className="flex h-full w-full items-center justify-center bg-muted text-4xl font-semibold uppercase text-muted-foreground">
    {(c.username || c.full_name || "?").slice(0, 2)}</span>
}

function CreatorCard({ c, picked, onPick, canPick, onOpen }: {
  c: NetworkCreator; picked: boolean; onPick: () => void; canPick: boolean; onOpen?: () => void
}) {
  const place = [c.city?.split(",")[0], c.country].filter(Boolean).join(", ")
  const kinds = (c.talent_kinds || []).slice(0, 2).map(k => KIND[k] || k)
  const tags = kinds.length ? kinds : (c.categories || []).slice(0, 2)
  return (
    <div onClick={onOpen} role={onOpen ? "button" : undefined} tabIndex={onOpen ? 0 : undefined}
         onKeyDown={onOpen ? e => { if (e.key === "Enter" && e.target === e.currentTarget) onOpen() } : undefined}
         className={`group flex flex-col overflow-hidden rounded-3xl border bg-background transition ${onOpen ? "cursor-pointer" : ""} ${picked
      ? "border-foreground ring-1 ring-foreground" : "hover:border-foreground/25"}`}>
      <div className="relative aspect-square overflow-hidden">
        <Photo c={c} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/75 to-transparent" />
        <span className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${c.stage === "database"
          ? "bg-black/75 text-white" : "bg-[#d3ff02] text-[#111]"}`}>
          {c.stage === "database" ? <><Database className="h-3 w-3" />In our database</> : <><Sparkles className="h-3 w-3" />Discovered</>}
        </span>
        {canPick && (
          <Checkbox checked={picked} onCheckedChange={onPick} onClick={(e: React.MouseEvent) => e.stopPropagation()}
                    className="absolute right-3 top-3 h-6 w-6 rounded-full border-white bg-white/90" aria-label={`Select ${c.username}`} />
        )}
        <div className="absolute inset-x-4 bottom-3 text-white">
          <a href={`https://instagram.com/${c.username}`} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}
             className="flex items-center gap-1 text-[15px] font-semibold hover:underline">
            <span className="truncate">@{c.username}</span>{c.is_verified && <BadgeCheck className="h-4 w-4 shrink-0" />}
          </a>
          {place && <p className="flex items-center gap-1 truncate text-xs text-white/85"><MapPin className="h-3 w-3 shrink-0" />{place}</p>}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-baseline justify-between gap-2 tabular-nums">
          <span className="text-lg font-semibold">{compact(c.followers_count)}<span className="ml-1 text-xs font-normal text-muted-foreground">followers</span></span>
          {c.engagement_rate != null && <span className="text-sm font-medium" title={c.stage === "light" ? "Estimated from recent posts" : undefined}>
            {Number(c.engagement_rate).toFixed(1)}%<span className="ml-1 text-xs font-normal text-muted-foreground">engaged</span></span>}
        </div>
        {c.ai_summary && <p className="line-clamp-2 text-[13px] leading-snug text-muted-foreground">{c.ai_summary}</p>}
        <div className="mt-auto flex flex-wrap gap-1.5">
          {tags.map(x => <span key={x} className="rounded-full bg-muted px-2.5 py-1 text-[11px] capitalize">{x}</span>)}
          {c.represented_by && <span className="rounded-full border px-2.5 py-1 text-[11px]" title={c.represented_by}>Has an agency</span>}
          {c.on_app && <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[11px]"><Smartphone className="h-3 w-3" />On app</span>}
          {c.contacted && <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[11px]">
            <Send className="h-3 w-3" />{c.contacted === "replied" ? "Replied" : "Messaged"}</span>}
        </div>
      </div>
    </div>
  )
}

export function NetworkBrowser({ defaultSegment = "light", canAdd, compactHeader, onOpen, dmCampaigns }: {
  defaultSegment?: NetworkQuery["segment"]; canAdd: boolean; compactHeader?: boolean
  /** Open a creator's full detail. */
  onOpen?: (username: string) => void
  /** When given, founders can pick ANY creator and DM them about one of these campaigns (or General outreach). */
  dmCampaigns?: ScoutCampaign[]
}) {
  const [q, setQ] = useState<NetworkQuery>({ segment: defaultSegment, sort: "newest", page_size: 48 })
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [rows, setRows] = useState<NetworkCreator[]>([])
  const [total, setTotal] = useState(0)
  const [segments, setSegments] = useState<{ database: number; light: number; app: number } | null>(null)
  const [talents, setTalents] = useState<Partial<Record<TalentTab, number>>>({})
  const [more, setMore] = useState(false)
  const [loading, setLoading] = useState(false)
  // username → stage, so a selection survives filter changes and still knows who is light.
  const [picked, setPicked] = useState<Record<string, NetworkCreator["stage"]>>({})
  const [busy, setBusy] = useState(false)

  const load = useCallback(async (query: NetworkQuery, append = false) => {
    setLoading(true)
    try {
      const r = await scoutApi.network(query)
      setRows(prev => append ? [...prev, ...r.data.creators] : r.data.creators)
      setTotal(r.data.total)
      setSegments(r.data.segments)
      setTalents(r.data.talents || {})
    } catch (e) { toast.error((e as Error).message || "Could not load creators") } finally { setLoading(false) }
  }, [])
  useEffect(() => { setPage(1); load({ ...q, page: 1 }) }, [q, load])
  useEffect(() => {
    const t = setTimeout(() => setQ(p => (p.search || "") === search ? p : { ...p, search }), 350)
    return () => clearTimeout(t)
  }, [search])

  const set = (p: Partial<NetworkQuery>) => setQ(prev => ({ ...prev, ...p }))
  const ids = useMemo(() => Object.keys(picked), [picked])
  const lightIds = useMemo(() => ids.filter(k => picked[k] === "light"), [ids, picked])
  const canDm = canAdd && !!dmCampaigns
  const togglePick = (c: NetworkCreator) => setPicked(p => {
    const n = { ...p }
    if (n[c.username]) delete n[c.username]; else n[c.username] = c.stage
    return n
  })
  const size = SIZES.findIndex(s => s[1] === q.min_followers && s[2] === q.max_followers)

  const add = async () => {
    setBusy(true)
    try {
      const r = await scoutApi.addToDatabase(lightIds)
      toast.success(`${r.data.added.length} added to the database`, {
        description: [r.data.added.length ? "Main analytics has started for them." : "",
                      r.data.already_in_database.length ? `${r.data.already_in_database.length} were already there.` : "",
                      r.data.failed.length ? `${r.data.failed.length} could not be added.` : ""].filter(Boolean).join(" ") || undefined,
      })
      setPicked({}); setPage(1); load({ ...q, page: 1 })
    } catch (e) { toast.error((e as Error).message) } finally { setBusy(false) }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {q.segment === "light" ? "Discovered" : q.segment === "database" ? "Creator database" : q.segment === "app" ? "On the app" : "Everyone"}
            <span className="ml-2 font-normal tabular-nums text-muted-foreground">{total.toLocaleString()}</span>
          </h2>
          {q.segment === "light" && <p className="mt-1 text-sm text-muted-foreground">People Scout has found. Not our creators until you add them.</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {([["light", "Discovered", segments?.light], ["database", "Database", segments?.database], ["app", "On the app", segments?.app],
             ["all", "All", segments ? segments.database + segments.light : null]] as const).map(([k, label, n]) => (
            <Chip key={k} on={q.segment === k} onClick={() => set({ segment: k })}>
              {label}{n != null && <span className="ml-1 opacity-60 tabular-nums">{Number(n).toLocaleString()}</span>}
            </Chip>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="-mx-1 flex gap-6 overflow-x-auto border-b px-1 [scrollbar-width:none]" role="tablist" aria-label="What they do">
          {TABS.map(([k, label]) => (
            <button key={label} type="button" role="tab" aria-selected={q.talent === k} onClick={() => set({ talent: k })}
                    className={`-mb-px whitespace-nowrap border-b-2 pb-3 text-sm transition ${q.talent === k
                      ? "border-foreground font-semibold" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
              {label}{q.segment === "light" && k && talents[k] != null && <span className="ml-1.5 tabular-nums opacity-60">{talents[k]!.toLocaleString()}</span>}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="rounded-full pl-9" placeholder="Handle or name" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Chip on={q.country === "AE"} onClick={() => set({ country: q.country === "AE" ? undefined : "AE" })}>In the UAE</Chip>
          <Chip on={!!q.independent} onClick={() => set({ independent: q.independent ? undefined : true })}>No agency</Chip>
          <Chip on={!!q.has_email} onClick={() => set({ has_email: q.has_email ? undefined : true })}><Mail className="mr-1 inline h-3 w-3" />Has an email</Chip>
          <Chip on={more} onClick={() => setMore(m => !m)}><SlidersHorizontal className="mr-1 inline h-3 w-3" />More filters</Chip>
          <select aria-label="Sort" className="ml-auto h-9 rounded-full border bg-background px-3 text-sm" value={q.sort}
                  onChange={e => set({ sort: e.target.value as NetworkQuery["sort"] })}>
            <option value="newest">Newest found</option>
            <option value="followers">Most followers</option>
            <option value="engagement">Highest engagement</option>
            <option value="name">Handle A to Z</option>
          </select>
        </div>
        {more && (
          <div className="flex flex-col gap-3 rounded-3xl bg-muted/40 p-4">
            <div className="flex flex-wrap gap-2">
              {SIZES.map((s, i) => <Chip key={s[0]} on={size === i || (i === 0 && size === -1 && !q.min_followers)}
                                         onClick={() => set({ min_followers: s[1], max_followers: s[2] })}>{s[0]}</Chip>)}
            </div>
            <div className="flex flex-wrap gap-2">
              <Chip on={!q.category} onClick={() => set({ category: undefined })}>Any category</Chip>
              {CATEGORIES.map(c => <Chip key={c} on={q.category === c} onClick={() => set({ category: q.category === c ? undefined : c })}>
                <span className="capitalize">{c}</span></Chip>)}
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <Input placeholder="Country code, e.g. SA" value={q.country || ""} onChange={e => set({ country: e.target.value || undefined })} />
              <Input placeholder="City, e.g. Abu Dhabi" value={q.city || ""} onChange={e => set({ city: e.target.value || undefined })} />
              <Input placeholder="Words in bio, e.g. runway" value={q.keywords || ""} onChange={e => set({ keywords: e.target.value || undefined })} />
              <select aria-label="Language" className="h-10 rounded-md border bg-background px-3 text-sm" value={q.language || ""}
                      onChange={e => set({ language: e.target.value || undefined })}>
                <option value="">Any language</option>
                {LANGS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>

      {rows.length === 0 && !loading ? (
        <p className="py-20 text-center text-sm text-muted-foreground">No creators match these filters.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {rows.map(c => <CreatorCard key={`${c.stage}-${c.id}`} c={c} canPick={canDm || (canAdd && c.stage === "light")}
                                      picked={!!picked[c.username]} onPick={() => togglePick(c)}
                                      onOpen={onOpen ? () => onOpen(c.username) : undefined} />)}
        </div>
      )}
      {loading && <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>}
      {!loading && rows.length < total && (
        <Button variant="outline" className="self-center rounded-full" onClick={() => {
          const next = page + 1; setPage(next); load({ ...q, page: next }, true)
        }}>Show more</Button>
      )}

      {ids.length > 0 && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border bg-background/95 py-1.5 pl-4 pr-1.5 shadow-lg backdrop-blur">
          <span className="text-sm font-medium tabular-nums">{ids.length} selected</span>
          <Button size="sm" variant="ghost" className="rounded-full" onClick={() => setPicked({})}><X className="h-3.5 w-3.5" /></Button>
          {canDm && <DmAboutMenu usernames={ids} campaigns={dmCampaigns!} onDone={() => setPicked({})} />}
          {lightIds.length > 0 && (
            <Button size="sm" className="gap-1.5 rounded-full bg-[#111] text-white hover:bg-black" disabled={busy} onClick={add}>
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}Add {lightIds.length} to Database
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
