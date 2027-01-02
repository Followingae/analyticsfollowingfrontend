"use client"

/**
 * The Creators page in five groups, one per next step (founder, 2 Jan 2027: "we are supposed to
 * have few categories like complete data with pricing"). Ready, Needs your price, Needs their
 * rates, Barter only, and the app users who are not in Creators yet. Rates a creator sent Scout
 * arrive filled in. A card opens in place, one at a time; the work happens inside it.
 */
import * as React from "react"
import { useEffect, useMemo, useState } from "react"
import { motion } from "motion/react"
import { ArrowRight, Check, CheckCircle2, Gift, Plus, Radar, Search, Smartphone, Tag, Wallet, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Aed, CARD } from "@/components/console/primitives"
import { CreatorTile, TILE_GRID, type CreatorLook } from "@/components/creator-cards/CreatorTile"
import { cn } from "@/lib/utils"

export type CreatorGroup = "ready" | "price" | "rates" | "barter" | "app"
export type Prices = Record<string, number>
export interface GroupedCreator {
  id: string | null; username: string; full_name: string | null; followers: number | null; city: string | null; avatar: string | null
  categories: string[]; group: CreatorGroup; cost: Prices; sell: Prices; sent: Prices | null; has_sent: boolean
  parked: boolean; analysed: boolean; app: boolean; look?: CreatorLook
  /** Packages and prices they wrote in their own words: shown, never filled in as one price. */
  sent_words?: string[]
}
export interface CreatorGroupsData { counts: Record<CreatorGroup, number>; sent: number; people: GroupedCreator[]; can_price?: boolean; can_cost?: boolean }

const GROUPS: { key: CreatorGroup; label: string; Icon: typeof Tag }[] = [
  { key: "ready", label: "Ready", Icon: CheckCircle2 }, { key: "price", label: "Needs your price", Icon: Wallet },
  { key: "rates", label: "Needs their rates", Icon: Tag }, { key: "barter", label: "Barter only", Icon: Gift },
  { key: "app", label: "App users to add", Icon: Smartphone },
]
const MAIN = ["reel", "story", "post"] as const
const NAME: Record<string, string> = { reel: "Reel", story: "Story", post: "Post", carousel: "Carousel", video: "Video", tiktok_video: "TikTok video", tiktok_story: "TikTok story", youtube_video: "YouTube video", youtube_short: "YouTube Short", ugc: "UGC video", shoot: "Shoot, per hour" }
const price = (p: Prices) => p.reel ?? p.post ?? p.story ?? p.video ?? p.carousel ?? Object.values(p)[0]
const num = (s: string) => Number(s.replace(/[^\d.]/g, "")) || 0

function Line({ p, canPrice, canCost }: { p: GroupedCreator; canPrice: boolean; canCost: boolean }) {
  if (p.group === "ready" && canCost && !canPrice) return price(p.cost) ? <span className="text-xs text-muted-foreground">Costs us <b className="font-semibold text-foreground"><Aed>{price(p.cost)!.toLocaleString()}</Aed></b></span> : <span className="text-xs text-muted-foreground">Ready</span>
  if (p.group === "price" && !canCost) return <span className="text-xs text-muted-foreground">Waiting for a price</span>
  if (p.group === "ready") return price(p.sell) ? <span className="text-sm font-semibold tabular-nums"><Aed>{price(p.sell)!.toLocaleString()}</Aed></span> : <span className="text-xs text-muted-foreground">Package price</span>
  if (p.group === "price") return <span className="text-xs text-muted-foreground">Costs us <b className="font-semibold text-foreground"><Aed>{(price(p.cost) ?? 0).toLocaleString()}</Aed></b></span>
  if (p.group === "rates" && p.has_sent) return <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#d3ff02] px-2.5 py-1 text-xs font-medium text-[#12171c]"><Radar className="h-3 w-3" />Sent rates</span>
  return <span className="text-xs text-muted-foreground">{p.group === "rates" ? "No rates yet" : p.group === "barter" ? "Works for product" : "On the app"}</span>
}

/** Cost beside selling price, one column per deliverable; whichever is missing is a box to fill. */
function PriceGrid({ p, canPrice, canCost, busy, onSave, onAdd, onOpen }: { p: GroupedCreator; canPrice: boolean; canCost: boolean; busy: boolean; onSave: (cost: Prices, sell: Prices) => void; onAdd: () => void; onOpen?: () => void }) {
  const from = p.group === "rates" ? p.sent ?? {} : p.cost
  const fillable = p.group === "rates" && canCost
  const keys = [...new Set<string>([...MAIN.filter(k => fillable || from[k] != null || p.sell[k] != null), ...Object.keys(from).filter(k => k !== "ugc" && k !== "shoot"), ...Object.keys(p.sell)])]
  const extra = Object.entries(p.sent ?? {}).filter(([k]) => k === "ugc" || k === "shoot")
  const [cost, setCost] = useState<Record<string, string>>(() => Object.fromEntries(keys.map(k => [k, from[k] != null ? String(from[k]) : ""])))
  const [sell, setSell] = useState<Record<string, string>>(() => p.group === "price" ? Object.fromEntries(Object.entries(p.sell).map(([k, v]) => [k, String(v)])) : {})
  const [err, setErr] = useState(false)
  const toNum = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).filter(([, v]) => num(v) > 0).map(([k, v]) => [k, num(v)]))
  if (p.group === "app") return <Button size="sm" className="w-fit rounded-full" disabled={busy} onClick={onAdd}><Plus className="h-3.5 w-3.5" />Add to Creators</Button>
  if (p.group === "barter") return onOpen ? <Button size="sm" variant="outline" className="w-fit rounded-full" onClick={onOpen}>Open creator</Button> : null
  const seesCost = canCost, seesSell = canPrice || !canCost
  const box = (k: string, v: string, set: (s: string) => void, label: string) => (
    <div className="relative"><span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm"><Aed>{""}</Aed></span>
      <Input inputMode="numeric" aria-label={`${NAME[k] || k}, ${label}`} aria-invalid={err || undefined} value={v} onChange={e => { set(e.target.value); setErr(false) }}
             className={cn("h-11 rounded-full !border !border-solid !border-foreground/25 !bg-background pl-9 text-base tabular-nums", err && !v && "!border-[#e5484d]")} /></div>)
  const save = () => {
    const c = toNum(cost), s = toNum(sell)
    if (p.group === "rates" ? !Object.keys(c).length : !Object.keys(s).length) { setErr(true); return }
    onSave(p.group === "rates" ? c : p.cost, s)
  }
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-3">
        {keys.map(k => {
          const c = num(cost[k] ?? ""), s = p.group === "ready" ? p.sell[k] ?? 0 : num(sell[k] ?? "")
          return (
            <div key={k} className="flex flex-col gap-3 rounded-[22px] bg-muted/50 p-4">
              <p className="text-sm font-semibold">{NAME[k] || k}</p>
              {seesCost && <div><p className="mb-1.5 text-xs text-muted-foreground">They charge us</p>
                {p.group === "rates" ? box(k, cost[k] ?? "", v => setCost(o => ({ ...o, [k]: v })), "they charge us") : <p className="text-xl font-semibold tabular-nums">{c ? <Aed>{c.toLocaleString()}</Aed> : "–"}</p>}</div>}
              {p.group !== "rates" && seesSell && <div><p className="mb-1.5 text-xs text-muted-foreground">Client pays</p>
                {p.group === "price" && canPrice ? box(k, sell[k] ?? "", v => setSell(o => ({ ...o, [k]: v })), "client pays") : <p className="text-xl font-semibold tabular-nums">{s ? <Aed>{s.toLocaleString()}</Aed> : "–"}</p>}</div>}
              {p.group !== "rates" && c > 0 && s > 0 && <p className={cn("text-xs", s <= c ? "text-[#c62a2f]" : "text-muted-foreground")}>{s <= c ? "Below their cost" : `We keep ${Math.round((1 - c / s) * 100)}%`}</p>}
            </div>)
        })}
      </div>
      {extra.length > 0 && <p className="text-sm text-muted-foreground">Also sent: {extra.map(([k, v], i) => <React.Fragment key={k}>{i > 0 && ", "}{k === "ugc" ? "UGC video" : "shoot per hour"} <b className="font-semibold text-foreground"><Aed>{v.toLocaleString()}</Aed></b></React.Fragment>)}</p>}
      {(p.sent_words?.length ?? 0) > 0 && <div className="text-sm"><p className="text-xs text-muted-foreground">In their words</p><ul className="mt-1.5 flex flex-col gap-1">{p.sent_words!.map(w => <li key={w}>{w}</li>)}</ul></div>}
      {err && <p role="alert" className="text-sm text-[#c62a2f]">Add at least one price.</p>}
      <div className="flex flex-wrap gap-2">
        {p.group === "rates" && canCost && <Button size="sm" className="rounded-full" disabled={busy} onClick={save}><Check className="h-3.5 w-3.5" />{p.sent ? "Use these rates" : "Save their rates"}</Button>}
        {p.group === "price" && canPrice && <Button size="sm" className="rounded-full" disabled={busy} onClick={save}><Check className="h-3.5 w-3.5" />Approve at this price</Button>}
        {onOpen && <Button size="sm" variant="outline" className="rounded-full" onClick={onOpen}>Open creator</Button>}
      </div>
    </div>
  )
}

export function CreatorGroups({ data, focus, start, onSave, onAdd, onOpen }: {
  data: CreatorGroupsData; focus?: string | null; start?: CreatorGroup; onOpen?: (username: string) => void
  onSave: (p: GroupedCreator, cost: Prices, sell: Prices) => void | Promise<unknown>; onAdd: (p: GroupedCreator) => void | Promise<unknown>
}) {
  // The preview passes neither: it shows what a founder sees.
  const canPrice = data.can_price ?? true, canCost = data.can_cost ?? true
  const [busy, setBusy] = useState(false)
  /** The card stays open, with what was typed, until the save went through. */
  const run = async (f: () => void | Promise<unknown>) => { setBusy(true); try { await f(); setOpen(null) } catch { /* said in a toast */ } finally { setBusy(false) } }
  const hit = focus ? data.people.find(p => p.username.toLowerCase() === focus.toLowerCase()) : undefined
  const [group, setGroup] = useState<CreatorGroup>(hit?.group ?? start ?? (canPrice ? "price" : canCost ? "rates" : "ready"))
  const [sent, setSent] = useState(false)
  const [q, setQ] = useState(hit?.username ?? "")
  const [open, setOpen] = useState<string | null>(hit?.username ?? null)
  const [show, setShow] = useState(20)
  useEffect(() => { setShow(20) }, [group, sent, q])
  const list = useMemo(() => {
    const t = q.trim().toLowerCase().replace(/^@/, "")
    return data.people.filter(p => p.group === group && (!sent || p.has_sent) && (!t || p.username.toLowerCase().includes(t) || (p.full_name || "").toLowerCase().includes(t)))
  }, [data, group, sent, q])
  const pick = (g: CreatorGroup) => { setGroup(g); setOpen(null); setSent(false); setQ("") }

  return (
    <section aria-label="Creators by next step" className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {GROUPS.filter(g => g.key !== "app" || canPrice).map(({ key, label, Icon }) => (
          <button key={key} type="button" aria-pressed={group === key} onClick={() => pick(key)}
                  className={cn(CARD, "flex min-w-0 flex-col items-start gap-3 rounded-[28px] bg-card p-5 text-left transition last:col-span-2 md:last:col-span-1", group === key ? "ring-2 ring-foreground" : "hover:border-foreground/30")}>
            <Icon className="h-5 w-5" aria-hidden />
            <span className="text-3xl font-semibold leading-none tracking-tight tabular-nums sm:text-4xl">{data.counts[key].toLocaleString()}</span>
            <span className="text-sm text-muted-foreground">{key === "price" && !canPrice ? "Needs a price" : label}</span>
          </button>))}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>{group === "rates" && canCost && (
          <button type="button" aria-pressed={sent} onClick={() => { setSent(v => !v); setOpen(null) }}
                  className={cn("inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm transition", sent ? "border-transparent bg-[#d3ff02] font-medium text-[#12171c]" : "bg-card hover:border-foreground/40")}>
            <Radar className="h-4 w-4" />Sent rates to Scout<span className="tabular-nums opacity-60">{data.sent}</span>
          </button>)}</div>
        <div className="relative sm:w-56"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="h-10 rounded-full pl-10" placeholder="Find someone" aria-label="Find someone" value={q} onChange={e => setQ(e.target.value)} /></div>
      </div>
      {list.length === 0 ? <p className={cn(CARD, "rounded-[28px] bg-card px-6 py-14 text-center text-sm text-muted-foreground")}>Nobody here.</p> : (
        <div className={TILE_GRID}>
          {list.slice(0, show).map(p => (
            <React.Fragment key={p.username}>
              <CreatorTile c={p} open={open === p.username} onClick={() => setOpen(open === p.username ? null : p.username)}><Line p={p} canPrice={canPrice} canCost={canCost} /></CreatorTile>
              {open === p.username && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className={cn(CARD, "relative col-span-full flex flex-col gap-6 rounded-[28px] bg-card p-6 sm:p-8")}>
                  <Button size="icon" variant="ghost" className="absolute right-4 top-4 rounded-full" aria-label="Close" onClick={() => setOpen(null)}><X className="h-4 w-4" /></Button>
                  <div className="pr-10"><p className="text-xl font-semibold tracking-tight">{p.full_name || `@${p.username}`}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{[p.city?.split(",")[0], ...p.categories.slice(0, 2), p.app && p.group !== "app" ? "On the app" : null, p.parked ? "Set aside" : null].filter(Boolean).join(" · ")}</p></div>
                  <PriceGrid key={p.group} p={p} canPrice={canPrice} canCost={canCost} busy={busy} onOpen={onOpen && p.group !== "app" ? () => onOpen(p.username) : undefined}
                             onSave={(c, s) => run(() => onSave(p, c, s))} onAdd={() => run(() => onAdd(p))} />
                </motion.div>)}
            </React.Fragment>))}
        </div>)}
      {list.length > show && <Button variant="outline" size="sm" className="self-center rounded-full" onClick={() => setShow(s => s + 20)}>Show more<ArrowRight className="h-3.5 w-3.5 rotate-90" /></Button>}
    </section>
  )
}
