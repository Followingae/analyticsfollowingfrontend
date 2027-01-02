"use client"

/**
 * Scout's people, in two piles (founder, 2 Jan 2027): In contact (we hold their rates, their
 * number, or they are talking to us) and Not yet (nobody has heard back). Photo cards; a card
 * opens in place, one at a time.
 */
import * as React from "react"
import { useMemo, useState } from "react"
import { motion } from "motion/react"
import { Clock3, Eye, Instagram, MessageCircle, Phone, Search, Send, Tag, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Aed, CARD } from "@/components/console/primitives"
import { cn } from "@/lib/utils"
import { CreatorTile, TILE_GRID, type CreatorLook } from "@/components/creator-cards/CreatorTile"
import { KIND } from "./NetworkBrowser"

export type PeopleStep = "rates" | "number" | "talking" | "opened" | "no_reply" | "waiting"
export interface ScoutPerson {
  username: string; full_name: string | null; followers: number | null; city: string | null; avatar: string | null
  kinds: string[]; categories: string[]; step: PeopleStep; group: "contact" | "cold"
  rates: Record<string, number> | null; has_number: boolean; replied: boolean; in_db: boolean; at: string | null; look?: CreatorLook
  /** Packages and prices they wrote in their own words, never turned into a single price. */
  rate_words?: string[]; said_no?: boolean
}
export interface ScoutPeopleData { counts: Record<PeopleStep, number>; people: ScoutPerson[] }

const STEP: Record<PeopleStep, { label: string; Icon: typeof Tag }> = {
  rates: { label: "Rates", Icon: Tag }, number: { label: "Number", Icon: Phone }, talking: { label: "Talking", Icon: MessageCircle },
  opened: { label: "Opened our page", Icon: Eye }, no_reply: { label: "No reply yet", Icon: Send }, waiting: { label: "Next in line", Icon: Clock3 },
}
const GROUP: Record<"contact" | "cold", { label: string; steps: PeopleStep[] }> = {
  contact: { label: "In contact", steps: ["rates", "number", "talking"] },
  cold: { label: "Not yet", steps: ["opened", "no_reply", "waiting"] },
}
const RATE: [string, string][] = [["reel", "Reel"], ["story", "Story"], ["post", "Post"], ["ugc", "UGC video"], ["shoot", "Shoot, per hour"], ["carousel", "Carousel"], ["tiktok_video", "TikTok video"], ["tiktok_story", "TikTok story"]]

function Mark({ on, Icon, label }: { on: boolean; Icon: typeof Tag; label: string }) {
  return (
    <span title={`${label}: ${on ? "yes" : "no"}`} className={cn("grid h-8 w-8 place-items-center rounded-full", on ? "bg-[#d3ff02] text-[#12171c]" : "bg-muted text-muted-foreground/40")}>
      <Icon className="h-3.5 w-3.5" aria-hidden /><span className="sr-only">{label}: {on ? "yes" : "no"}</span>
    </span>
  )
}

export function ScoutPeople({ data, onOpen, canOpen, onHistory }: {
  data: ScoutPeopleData; onOpen?: (username: string) => void; canOpen?: (username: string) => boolean; onHistory?: (username: string) => void
}) {
  const [group, setGroup] = useState<"contact" | "cold">("contact")
  const [step, setStep] = useState<PeopleStep | null>(null)
  const [q, setQ] = useState("")
  const [open, setOpen] = useState<string | null>(null)
  const [show, setShow] = useState(20)
  const sum = (g: "contact" | "cold") => GROUP[g].steps.reduce((n, s) => n + data.counts[s], 0)
  const list = useMemo(() => {
    const t = q.trim().toLowerCase().replace(/^@/, "")
    return data.people.filter(p => p.group === group && (!step || p.step === step)
      && (!t || p.username.toLowerCase().includes(t) || (p.full_name || "").toLowerCase().includes(t)))
  }, [data, group, step, q])

  return (
    <section aria-label="Creators Scout knows" className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {(["contact", "cold"] as const).map(g => (
          <button key={g} type="button" aria-pressed={group === g} onClick={() => { setGroup(g); setStep(null); setOpen(null); setShow(20) }}
                  className={cn(CARD, "flex flex-col items-start gap-2 rounded-[28px] bg-card p-5 text-left transition sm:p-7",
                    group === g ? "ring-2 ring-foreground" : "opacity-70 hover:opacity-100")}>
            <span className="text-sm font-medium">{GROUP[g].label}</span>
            <span className="text-4xl font-semibold leading-none tracking-tight tabular-nums sm:text-6xl">{sum(g).toLocaleString()}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Show" className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
          {GROUP[group].steps.map(s => {
            const { label, Icon } = STEP[s]
            return (
              <button key={s} type="button" aria-pressed={step === s} onClick={() => { setStep(step === s ? null : s); setOpen(null); setShow(20) }}
                      className={cn("inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm transition",
                        step === s ? "border-transparent bg-[#d3ff02] font-medium text-[#12171c]" : "bg-card hover:border-foreground/40")}>
                <Icon className="h-4 w-4" />{label}<span className="tabular-nums opacity-60">{data.counts[s].toLocaleString()}</span>
              </button>
            )
          })}
        </div>
        <div className="relative sm:w-56">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="h-10 rounded-full pl-10" placeholder="Find someone" aria-label="Find someone" value={q} onChange={e => setQ(e.target.value)} />
        </div>
      </div>

      {list.length === 0 ? <p className={cn(CARD, "rounded-[28px] bg-card px-6 py-14 text-center text-sm text-muted-foreground")}>Nobody here.</p> : (
        <div className={TILE_GRID}>
          {list.slice(0, show).map(p => (
            <React.Fragment key={p.username}>
              <CreatorTile c={p} open={open === p.username} onClick={() => setOpen(open === p.username ? null : p.username)}>
                {p.group === "contact" ? (
                  <span className="flex items-center gap-1.5 pt-1"><Mark on={!!p.rates || p.step === "rates"} Icon={Tag} label="Rates" /><Mark on={p.has_number} Icon={Phone} label="Number" /><Mark on={p.replied} Icon={MessageCircle} label="Chat" />
                    {p.said_no && <span className="text-muted-foreground">Said no</span>}</span>
                ) : <span className="text-muted-foreground">{p.said_no ? "Said no" : STEP[p.step].label}</span>}
              </CreatorTile>
              {open === p.username && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
                            className={cn(CARD, "relative col-span-full flex flex-col gap-6 rounded-[28px] bg-card p-6 sm:p-8")}>
                  <Button size="icon" variant="ghost" className="absolute right-4 top-4 rounded-full" aria-label="Close" onClick={() => setOpen(null)}><X className="h-4 w-4" /></Button>
                  <div className="pr-10">
                    <p className="text-xl font-semibold tracking-tight">{p.full_name || `@${p.username}`}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{[p.city?.split(",")[0], ...p.kinds.slice(0, 1).map(k => KIND[k] || k), ...p.categories.slice(0, 2)].filter(Boolean).join(" · ")}</p>
                  </div>
                  {p.rates && (
                    <div className="flex flex-wrap gap-x-10 gap-y-4">
                      {RATE.filter(([k]) => p.rates?.[k] != null).map(([k, l]) => (
                        <div key={k}><p className="text-xs text-muted-foreground">{l}</p><p className="mt-1 text-2xl font-semibold tabular-nums"><Aed>{p.rates![k].toLocaleString()}</Aed></p></div>
                      ))}
                    </div>
                  )}
                  {(p.rate_words?.length ?? 0) > 0 && <ul className="flex flex-col gap-1.5 text-sm">{p.rate_words!.map(w => <li key={w}>{w}</li>)}</ul>}
                  <div className="flex flex-wrap gap-2">
                    {onOpen && (canOpen ? canOpen(p.username) : p.in_db) && <Button size="sm" className="rounded-full" onClick={() => onOpen(p.username)}>Open in Creators</Button>}
                    {onHistory && <Button size="sm" variant="outline" className="rounded-full" onClick={() => onHistory(p.username)}>Chat and history</Button>}
                    <Button size="sm" variant="outline" className="rounded-full" asChild><a href={`https://www.instagram.com/${encodeURIComponent(p.username)}/`} target="_blank" rel="noreferrer"><Instagram className="h-3.5 w-3.5" />Instagram</a></Button>
                  </div>
                </motion.div>
              )}
            </React.Fragment>
          ))}
        </div>
      )}
      {list.length > show && <Button variant="outline" size="sm" className="self-center rounded-full" onClick={() => setShow(s => s + 20)}>Show more</Button>}
    </section>
  )
}
