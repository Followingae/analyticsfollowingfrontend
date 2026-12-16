"use client"

/**
 * Scout's own plan, at the top of ScoutOutreach (founder, 16 Dec 2026).
 *
 * Nobody tells the talent team where to fill any more: Scout reads where we are thin and
 * plans the day itself. Open rounds (opened by a founder or business development) come
 * first; then the thinnest market x category x size cells, 90% UAE and 10% KSA. Scout sends
 * ONE first message per creator, on every channel it has, and hands them to the talent team
 * in To price. Nothing here is scored: every figure is a count.
 *
 * Four figures, one list, and the switches for the founder. Each row opens inline.
 */
import * as React from "react"
import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowRight, CheckCircle2, ChevronDown, Flag, Loader2, Radar, Send, Sparkles, UsersRound,
} from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Empty, Panel, Stat, StatGrid } from "@/components/console/primitives"
import { cn } from "@/lib/utils"
import { scoutApi, type ScoutFocus as Focus, type ScoutFocusItem } from "@/services/scoutApi"

const n = (x: number | null | undefined) => (x ?? 0).toLocaleString()
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function creatorsLink(i: ScoutFocusItem, state: "ready" | "no_pricing") {
  const q = new URLSearchParams({ countries: i.market, data_state: state })
  if (i.categories[0]) q.set("categories", i.categories.join(","))
  if (i.fmin) q.set("min_followers", String(i.fmin))
  if (i.fmax) q.set("max_followers", String(i.fmax))
  return `/work/influencers?${q}`
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums leading-none">{value}</p>
    </div>
  )
}

function FocusRow({ item, open, onToggle }: { item: ScoutFocusItem; open: boolean; onToggle: () => void }) {
  const round = item.kind === "round"
  return (
    <div className="border-t first:border-t-0">
      <button type="button" onClick={onToggle} aria-expanded={open}
              className="flex w-full items-center gap-ds-3 px-ds-4 py-ds-3 text-left transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
        <span className={cn("flex h-9 w-9 flex-none items-center justify-center rounded-full",
                            round ? "bg-foreground text-background" : "bg-muted text-muted-foreground")}>
          {round ? <Flag className="h-4 w-4" /> : <Radar className="h-4 w-4" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-sm font-medium">{item.label}</span>
            <Badge variant="outline" className="rounded-full px-2 py-0 text-[11px] font-normal">{item.market}</Badge>
            {round && item.from_sales && (
              <Badge variant="secondary" className="rounded-full px-2 py-0 text-[11px] font-normal">From sales</Badge>
            )}
          </span>
          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
            {round
              ? `${item.why}${item.categories.length ? ` · ${item.categories.map(cap).join(", ")}` : ""}`
              : item.why}
          </span>
        </span>
        <span className="flex flex-none items-center gap-ds-3">
          <span className="text-right">
            <span className="block text-sm font-semibold tabular-nums">{item.quota > 0 ? `+${item.quota}` : "0"}</span>
            <span className="block text-[11px] text-muted-foreground">today</span>
          </span>
          <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")} />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden">
            <div className="grid grid-cols-2 gap-ds-4 px-ds-4 pb-ds-4 pl-[4.75rem] sm:grid-cols-4">
              {round ? (
                <>
                  <Fact label="On the round" value={n(item.have)} />
                  <Fact label="Priced" value={n(item.priced)} />
                  <Fact label="Scout messaged" value={n(item.messaged)} />
                  <Fact label="Left to message" value={n(item.pool)} />
                </>
              ) : (
                <>
                  <Fact label="Ready to use" value={n(item.ready)} />
                  <Fact label="With talent for rates" value={n(item.needs_rates)} />
                  <Fact label="Found, not messaged" value={n(item.pool)} />
                  <Fact label="Messaging today" value={n(item.quota)} />
                </>
              )}
            </div>
            <div className="flex flex-wrap gap-2 px-ds-4 pb-ds-4 pl-[4.75rem]">
              {round && item.list_id && (
                <Button asChild size="sm" variant="outline" className="rounded-full">
                  <Link href={`/work/areas/${item.list_id}`}>Open the round <ArrowRight className="ml-1 h-3.5 w-3.5" /></Link>
                </Button>
              )}
              <Button asChild size="sm" variant="outline" className="rounded-full">
                <Link href={creatorsLink(item, "ready")}>Ready to use</Link>
              </Button>
              <Button asChild size="sm" variant="ghost" className="rounded-full">
                <Link href={creatorsLink(item, "no_pricing")}>Needs rates</Link>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function SwitchLine({ label, hint, on, onChange, disabled }: {
  label: string; hint: string; on: boolean; onChange: (v: boolean) => void; disabled?: boolean
}) {
  return (
    <label className="flex items-start justify-between gap-ds-4 py-ds-3">
      <span className="min-w-0">
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </span>
      <Switch checked={on} onCheckedChange={onChange} disabled={disabled} />
    </label>
  )
}

export function ScoutFocus({ canApprove, isSuperAdmin, initial }: {
  canApprove: boolean; isSuperAdmin: boolean; initial?: Focus
}) {
  const [f, setF] = useState<Focus | null>(initial ?? null)
  const [open, setOpen] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [showAll, setShowAll] = useState(false)

  const load = useCallback(async () => {
    try { setF((await scoutApi.focus()).data) } catch (e) { toast.error((e as Error).message) }
  }, [])
  useEffect(() => { if (!initial) void load() }, [initial, load])

  const approve = async () => {
    setBusy(true)
    try {
      const r = await scoutApi.approveFocus()
      toast.success(`${r.data.approved} first messages going out`, { description: "Instagram at human pace, email and WhatsApp where we have them." })
      await load()
    } catch (e) { toast.error((e as Error).message) } finally { setBusy(false) }
  }
  const plan = async () => {
    setBusy(true)
    try {
      const r = await scoutApi.runFocus()
      toast.success(r.data.queued ? `${r.data.queued} creators planned for today` : (r.data.reason || "Nothing new to plan"))
      await load()
    } catch (e) { toast.error((e as Error).message) } finally { setBusy(false) }
  }
  const flip = async (k: "followups" | "ai_replies" | "lane" | "auto_send", v: boolean) => {
    if (!f) return
    setF({ ...f, switches: { ...f.switches, [k]: v } })
    try { await scoutApi.setSwitches({ [k]: v }) } catch (e) { toast.error((e as Error).message); void load() }
  }

  if (!f) {
    return <div className="flex justify-center py-16"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
  }

  const fu = f.funnel
  const rounds = f.plan.filter(p => p.kind === "round")
  const cells = f.plan.filter(p => p.kind === "cell")
  const shown = showAll ? cells : cells.slice(0, 6)
  const today = f.plan.reduce((a, p) => a + p.quota, 0)

  return (
    <section className="flex flex-col gap-ds-5" aria-label="Scout's plan">
      <StatGrid cols={4}>
        <Stat label="Found" value={n(fu.found_30d)} icon={Radar} hint="Real UAE and KSA creators, last 30 days" />
        <Stat label="Messaged once" value={n(fu.messaged_30d)} icon={Send}
              hint="Instagram, email and WhatsApp. Scout never follows up." />
        <Stat label="With talent for rates" value={n(fu.with_talent)} icon={UsersRound} tone={fu.replied_waiting ? "warn" : "neutral"}
              hint={fu.replied_waiting ? `${n(fu.replied_waiting)} replied, waiting on us` : "Open To price to chase them"}
              onClick={() => { window.location.href = "/work/influencers/review?origin=scout" }} />
        <Stat label="Priced from Scout" value={n(fu.priced)} icon={CheckCircle2} hint="Cost recorded by the team" />
      </StatGrid>

      <Panel flush title="Today's plan"
             description={`Open rounds first, then where we are thinnest: ${Math.round((f.split.UAE ?? 0.9) * 100)}% UAE, ${Math.round((f.split.KSA ?? 0.1) * 100)}% KSA. ${n(today)} of ${n(f.budget)} first messages planned.`}
             action={canApprove ? (fu.to_approve > 0 ? (
               <Button onClick={approve} disabled={busy} className="rounded-full">
                 {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Send className="mr-1.5 h-4 w-4" />}
                 Send today&apos;s {n(fu.to_approve)}
               </Button>
             ) : (
               <Button variant="outline" onClick={plan} disabled={busy} className="rounded-full">
                 {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Sparkles className="mr-1.5 h-4 w-4" />}
                 Plan today
               </Button>
             )) : undefined}>
        {f.plan.length === 0 ? (
          <Empty>No open rounds and every cell has enough priced creators. Scout rests today.</Empty>
        ) : (
          <div>
            {rounds.map(i => (
              <FocusRow key={`r-${i.list_id}`} item={i} open={open === `r-${i.list_id}`}
                        onToggle={() => setOpen(o => o === `r-${i.list_id}` ? null : `r-${i.list_id}`)} />
            ))}
            {shown.map(i => {
              const k = `c-${i.label}`
              return <FocusRow key={k} item={i} open={open === k} onToggle={() => setOpen(o => o === k ? null : k)} />
            })}
            {cells.length > 6 && (
              <button type="button" onClick={() => setShowAll(v => !v)}
                      className="w-full border-t px-ds-4 py-ds-3 text-left text-sm text-muted-foreground hover:text-foreground">
                {showAll ? "Show fewer" : `Show ${cells.length - 6} more cells`}
              </button>
            )}
          </div>
        )}
      </Panel>

      {f.needs_search.length > 0 && (
        <div className="flex flex-col gap-ds-2">
          <p className="text-sm font-medium">Thin, and nobody left to message</p>
          <p className="text-xs text-muted-foreground">Scout has found nobody new here yet. A search fills these.</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {f.needs_search.map(c => (
              <span key={`${c.market}-${c.category}-${c.band}`}
                    className="rounded-full border px-3 py-1 text-xs">
                {cap(c.category)} · {c.market} · {c.band_label}
                <span className="ml-1.5 text-muted-foreground">{c.ready} ready</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {isSuperAdmin && (
        <div className="grid gap-x-ds-6 rounded-ds-2xl border px-ds-4 py-ds-2 md:grid-cols-2">
          <SwitchLine label="Scout plans the day" hint="Open rounds first, then the thinnest cells"
                      on={f.switches.lane} onChange={v => flip("lane", v)} />
          <SwitchLine label="Send without my approval" hint="Off: you press Send each day"
                      on={f.switches.auto_send} onChange={v => flip("auto_send", v)} />
          <SwitchLine label="Automatic Instagram follow-ups" hint="Off: the talent team chases by hand"
                      on={f.switches.followups} onChange={v => flip("followups", v)} />
          <SwitchLine label="ScoutAI answers campaign replies" hint="Open-call applications only. Coverage replies go to talent."
                      on={f.switches.ai_replies} onChange={v => flip("ai_replies", v)} />
          {!f.switches.wa_template && (
            <p className="py-ds-3 text-xs text-muted-foreground md:col-span-2">
              WhatsApp first messages for coverage wait for the rates invite template: final copy needs your approval
              before it goes to Meta.{fu.wa_waiting_template ? ` ${n(fu.wa_waiting_template)} numbers are waiting.` : ""}
            </p>
          )}
        </div>
      )}
    </section>
  )
}
