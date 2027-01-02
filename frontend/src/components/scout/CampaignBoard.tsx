"use client"

/**
 * Campaigns on ScoutOutreach (founder, 2 Jan 2027). Pick a campaign, then one step at a time in
 * full width, where it used to be four narrow columns side by side: Reached, Talking, To decide,
 * On the proposal. It opens on whatever waits for a person. Setup sits behind its own button.
 */
import * as React from "react"
import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { ArrowUpRight, Check, ChevronDown, CircleHelp, Loader2, MessageCircle, Search, Send, SlidersHorizontal, ThumbsUp, UsersRound, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CARD } from "@/components/console/primitives"
import { openCallsApi, type Applicant, type OpenCall, type Screening } from "@/services/openCallsApi"
import { scoutApi, type HeldAnswer, type ModelLead, type ModelLeads, type PersonStage, type ScoutCampaign, type ScoutOutreachItem, type ScoutPerson, type ScoutRosterPlan } from "@/services/scoutApi"
import { CreatorTile, TILE_GRID, type CreatorLook } from "@/components/creator-cards/CreatorTile"
import { cn } from "@/lib/utils"
import { usePoll } from "./Board"
import { BoardBrief, type RosterGoal } from "./BoardBrief"
import { Held, Lanes, ToApprove } from "./BoardReach"
import type { ApplicantsData } from "./BoardReview"
import { decidable } from "./ApplicantCard"
import { personSteps, StepTracker } from "./PeopleTable"
import { STAGE_LABEL } from "./scoutText"

const n = (x: number) => x.toLocaleString()
const isInflink = (c: ScoutCampaign) => c.kind === "inflink_models"
const isLive = (c: ScoutCampaign) => c.open_call?.status === "live"
const waiting = (c: ScoutCampaign) => (c.to_review ?? Math.max(0, c.funnel.relevant - c.funnel.shortlisted)) + c.to_approve + c.held
/** Two campaigns of one brand must never read the same: the campaign's own part of the name. */
const shortName = (c: ScoutCampaign) => {
  const b = c.brand || ""
  return b && c.name.toLowerCase().startsWith(b.toLowerCase()) && c.name.length > b.length + 1 ? c.name.slice(b.length).replace(/^[\s·-]+/, "") : c.name
}

/* ---- Which campaign ---- */
function Logo({ c }: { c: ScoutCampaign }) {
  const [bad, setBad] = useState(false)
  return (
    <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-[18px] border bg-white text-sm font-semibold text-[#12171c]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {c.logo && !bad ? <img src={c.logo} alt="" onError={() => setBad(true)} className="h-full w-full object-contain p-1.5" /> : (c.brand || c.name).slice(0, 2).toUpperCase()}
    </span>)
}

export function CampaignPicker({ campaigns, pick, onPick }: { campaigns: ScoutCampaign[]; pick: string | null; onPick: (listId: string) => void }) {
  const live = campaigns.filter(isLive).sort((a, b) => waiting(b) - waiting(a)), done = campaigns.filter(c => !isLive(c))
  const [all, setAll] = useState(() => done.some(c => c.list_id === pick))
  const tile = (c: ScoutCampaign) => {
    const w = waiting(c), on = pick === c.list_id
    return (
      <button key={c.list_id} type="button" aria-pressed={on} onClick={() => onPick(c.list_id)}
              className={cn(CARD, "flex min-w-0 flex-col gap-4 rounded-[28px] bg-card p-5 text-left transition", on ? "ring-2 ring-foreground" : "hover:border-foreground/30")}>
        <span className="flex w-full items-start justify-between gap-2"><Logo c={c} />
          {w > 0 && <span className="rounded-full bg-[#d3ff02] px-2.5 py-1 text-xs font-semibold tabular-nums text-[#12171c]">{n(w)}<span className="sr-only"> waiting for you</span></span>}</span>
        <span className="min-w-0"><span className="block truncate text-sm font-semibold">{isInflink(c) ? "Inflink" : c.brand || "Following"}</span>
          <span className="line-clamp-1 text-xs text-muted-foreground first-letter:uppercase">{isInflink(c) ? c.name.replace(/^Inflink\s*/i, "") : shortName(c) === c.brand ? "Main campaign" : shortName(c)}</span></span>
      </button>)
  }
  return (
    <section aria-label="Campaigns" className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">{live.map(tile)}{all && done.map(tile)}</div>
      {done.length > 0 && <button type="button" aria-expanded={all} onClick={() => setAll(v => !v)} className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ChevronDown className={cn("h-4 w-4 transition-transform", all && "rotate-180")} />{all ? "Hide" : "Show"} {done.length} not running</button>}
    </section>)
}

/* ---- People as photo cards, one open at a time ---- */
interface CardPerson { id: string; username: string; name: string | null; avatar: string | null; followers: number | null; look?: CreatorLook; line: React.ReactNode; detail: React.ReactNode }

function Cards({ people, empty }: { people: CardPerson[]; empty: string }) {
  const [open, setOpen] = useState<string | null>(null)
  const [show, setShow] = useState(20)
  if (!people.length) return <p className={cn(CARD, "rounded-[28px] bg-card px-6 py-14 text-center text-sm text-muted-foreground")}>{empty}</p>
  return (
    <div className="flex flex-col gap-5">
      <div className={TILE_GRID}>
        {people.slice(0, show).map(p => (
          <React.Fragment key={p.id}>
            <CreatorTile c={{ ...p, full_name: p.name }} open={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)}><span className="line-clamp-1 text-muted-foreground">{p.line}</span></CreatorTile>
            {open === p.id && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className={cn(CARD, "relative col-span-full flex flex-col gap-6 rounded-[28px] bg-card p-6 sm:p-8")}>
                <Button size="icon" variant="ghost" className="absolute right-4 top-4 rounded-full" aria-label="Close" onClick={() => setOpen(null)}><X className="h-4 w-4" /></Button>
                <p className="pr-10 text-xl font-semibold tracking-tight">{p.name || (p.username ? `@${p.username}` : "No handle yet")}</p>
                {p.detail}
              </motion.div>)}
          </React.Fragment>))}
      </div>
      {people.length > show && <Button variant="outline" size="sm" className="self-center rounded-full" onClick={() => setShow(s => s + 20)}>Show more</Button>}
    </div>)
}

const Dot = ({ cls, children }: { cls: string; children: React.ReactNode }) => <span className="inline-flex items-center gap-1.5"><i className={cn("h-1.5 w-1.5 rounded-full", cls)} />{children}</span>
function Pill({ on, onClick, label, count }: { on: boolean; onClick: () => void; label: string; count: number }) {
  return <button type="button" aria-pressed={on} onClick={onClick} className={cn("inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm transition", on ? "border-transparent bg-[#d3ff02] font-medium text-[#12171c]" : "bg-card hover:border-foreground/40")}>{label}<span className="tabular-nums opacity-60">{n(count)}</span></button>
}

/** What they told Scout: the question small, their answer readable. */
function Answers({ a, s }: { a: Applicant; s: Screening }) {
  const rows: [string, string][] = [
    ...(a.answers.based_in ? [["Lives in", a.answers.based_in] as [string, string]] : []),
    ...(a.engagement_rate != null ? [["Engagement", `${Number(a.engagement_rate).toFixed(1)}%`] as [string, string]] : []),
    ...(a.slot ? [["Time", a.slot] as [string, string]] : []),
    ...s.questions.flatMap(q => a.answers.q?.[q.id] ? [[q.q, a.answers.q[q.id]] as [string, string]] : []),
    ...(a.answers.ack ? [["Terms", "Agreed"] as [string, string]] : []),
  ]
  return <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">{rows.map(([q, v]) => <div key={q}><dt className="text-xs text-muted-foreground">{q}</dt><dd className="mt-1 text-sm font-medium first-letter:uppercase">{v}</dd></div>)}</dl>
}

/** Everyone reached, by the step they got to. */
function Reached({ listId, onOpen }: { listId: string; onOpen: (u: string) => void }) {
  const people = usePoll<ScoutPerson[]>(() => scoutApi.people(listId).then(r => r.data.people || []), 10000, [listId])
  const [stage, setStage] = useState<PersonStage | null>(null)
  const [q, setQ] = useState("")
  if (!people) return <div className="flex justify-center py-16"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
  const t = q.trim().toLowerCase().replace(/^@/, "")
  const stages = (Object.keys(STAGE_LABEL) as PersonStage[]).map(s => ({ s, c: people.filter(p => p.stage === s).length })).filter(x => x.c)
  const list = people.filter(p => (!stage || p.stage === stage) && (!t || `${p.username} ${p.full_name || ""}`.toLowerCase().includes(t)))
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        {stages.map(({ s, c }) => <Pill key={s} on={stage === s} onClick={() => setStage(stage === s ? null : s)} label={STAGE_LABEL[s]} count={c} />)}
        <div className="relative w-full sm:ml-auto sm:w-56"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="h-10 rounded-full pl-10" placeholder="Find someone" aria-label="Find someone" value={q} onChange={e => setQ(e.target.value)} /></div>
      </div>
      <Cards key={`${stage}${t}`} empty="Nobody here." people={list.map((p, i) => ({ id: `${p.username}-${p.channel}-${i}`, username: p.username || "", name: p.full_name, avatar: p.avatar, followers: p.followers, look: p.look,
        line: STAGE_LABEL[p.stage], detail: <>
          <StepTracker steps={personSteps(p, "campaign")} />
          {p.username && <Button size="sm" variant="outline" className="w-fit rounded-full" onClick={() => onOpen(p.username!)}>Open creator</Button>}</> }))} />
    </div>)
}

/* ---- One campaign ---- */
type Step = "reached" | "talking" | "decide" | "proposal"
type View = Step | "answers" | "messages" | "setup"

export function CampaignBoard({ campaign, canEdit, isSuperAdmin, staffRole, onOpen, onCampaignsChanged }: {
  campaign: ScoutCampaign; canEdit: boolean; isSuperAdmin: boolean; staffRole?: string | null; onOpen: (u: string) => void; onCampaignsChanged: () => void
}) {
  // Founders see every step. Talent reach and review, the proposal is not theirs. Accounts see who was chosen, never the outreach.
  const role: "lead" | "talent" | "account" = canEdit ? "lead" : staffRole === "account_manager" || staffRole === "business_development" ? "account" : "talent"
  const listId = campaign.list_id, inflink = isInflink(campaign)
  const [tick, setTick] = useState(0)
  const refresh = useCallback(() => { setTick(t => t + 1); onCampaignsChanged() }, [onCampaignsChanged])
  const plan = usePoll<ScoutRosterPlan>(() => scoutApi.plan(listId).then(r => r.data), 8000, [listId, tick])
  const items = usePoll<ScoutOutreachItem[]>(() => scoutApi.outreach(listId, "all").then(r => r.data.items || []), 8000, [listId, tick])
  const held = usePoll<HeldAnswer[]>(() => scoutApi.held(listId).then(r => r.data.items || []), 8000, [listId, tick])
  const roster = usePoll<RosterGoal>(() => scoutApi.roster(listId).then(r => r.data), 30000, [listId, tick])
  const [ocLoaded, setOcLoaded] = useState(false)
  const oc = usePoll<OpenCall | null>(async () => { try { return (await openCallsApi.forList(listId)).data } finally { setOcLoaded(true) } }, 15000, [listId, tick])
  const ocId = oc?.id || campaign.open_call?.id || null
  const data = usePoll<ApplicantsData>(() => ocId && !inflink ? openCallsApi.applicants(ocId).then(r => r.data) : Promise.resolve(null), 10000, [ocId, inflink, tick])
  const leads = usePoll<ModelLeads>(() => inflink ? scoutApi.modelLeads(listId).then(r => r.data) : Promise.resolve(null), 10000, [listId, inflink, tick])

  const all = useMemo(() => data?.applicants || [], [data])
  const decide = all.filter(a => !a.review && a.fit !== "screened_out" && decidable(a))
  const talking = all.filter(a => ["collecting", "countered"].includes(a.state) && !a.review)
    .sort((a, b) => Number(!!b.avatar) - Number(!!a.avatar) || Number(!!b.handle) - Number(!!a.handle))
  const chosen = all.filter(a => a.review === "approved" || a.review === "shortlisted")
  const out = all.filter(a => a.review === "passed" || a.fit === "screened_out" || (a.state === "declined" && !a.review))
  const proposed = (items || []).filter(i => i.status === "proposed")
  const signedUp = (leads?.items || []).filter(l => l.progress?.found), pages = signedUp.filter(l => l.progress?.page)

  const [view, setView] = useState<View | null>(null)
  const ready = inflink ? !!leads : !ocId || !!data
  const first: View = view ?? (!ready ? "reached" : inflink ? (leads?.items.length ? "talking" : "reached") : decide.length ? "decide" : held?.length ? "answers" : proposed.length ? "messages" : chosen.length ? "proposal" : "reached")
  const hidden: View[] = role === "lead" || (inflink && role === "talent") ? [] : role === "talent" ? ["proposal"] : inflink ? ["reached", "answers", "messages", "setup"] : ["reached", "talking", "answers", "messages", "setup"]
  const at: View = !hidden.includes(first) ? first : role === "account" ? (inflink ? "talking" : "decide") : "reached"
  const [fit, setFit] = useState<"all" | "fits" | "unsure" | "out">("all")
  const [busy, setBusy] = useState(false)
  useEffect(() => { setFit("all") }, [listId])

  /* A founder's yes goes straight onto this round's own proposal, never another client's. */
  const review = async (action: "approve" | "shortlist" | "pass", a: Applicant, skip = false) => {
    if (!ocId) return
    setBusy(true)
    try {
      const r = await openCallsApi.review(ocId, { action, conversation_ids: [a.id], ...(skip ? { proposal_id: a.proposal_id || undefined, skip_analytics: true } : {}) })
      const d = r.data, title = d.proposal?.title || "the proposal", blocked = d.blocked || []
      if (action === "pass") toast.success(`Not this time: @${a.handle}`)
      else if (action === "shortlist") toast.success(`@${a.handle} sent for approval`)
      else if (d.added) toast.success(`@${a.handle} added to ${title}`)
      else if (d.waiting?.length) toast.success(`@${a.handle} approved`, { description: "They go on once analytics finish." })
      else if (d.needs_price?.length) toast.error(`@${a.handle} needs your price first`)
      else toast.error(`@${a.handle} was not added`, { description: blocked.map(b => b.reason).join(" · ") || undefined })
      refresh()
    } catch (e) { toast.error((e as Error).message) } finally { setBusy(false) }
  }

  const person = (a: Applicant): CardPerson => {
    const failed = !!a.analytics_unavailable_reason || ["failed", "unavailable", "error"].includes(a.analytics_status || "")
    const held = a.review === "approved" && a.on_proposal === false
    const line = a.review === "shortlisted" ? <Dot cls="bg-amber-400">Waiting for approval</Dot> : held ? <Dot cls={failed ? "bg-rose-400" : "bg-amber-400"}>{failed ? "Analytics could not run" : "Analytics running"}</Dot>
      : a.review === "approved" ? <Dot cls="bg-emerald-500">On the proposal</Dot> : a.review === "passed" ? "Not this time" : a.fit === "screened_out" ? "Doesn’t fit" : a.state === "declined" ? "Not interested"
      : ["collecting", "countered"].includes(a.state) ? a.last_message || "Chatting" : a.fit === "fits" ? <Dot cls="bg-emerald-500">Fits</Dot> : <Dot cls="bg-amber-400">Check first</Dot>
    const open = (!a.review && a.fit !== "screened_out" && decidable(a)) || a.review === "shortlisted"
    return { id: a.id, username: a.handle || "", name: a.name, avatar: a.avatar, followers: a.followers, look: a.look, line, detail: <>
      {data && <Answers a={a} s={data.screening} />}
      {(a.fit === "unsure" || a.fit === "screened_out") && a.fit_reasons?.length > 0 && <p className="text-sm text-muted-foreground">{a.fit_reasons.join(" · ")}</p>}
      {a.last_message && !decidable(a) && <p className="w-fit max-w-xl rounded-[22px] bg-muted px-4 py-3 text-sm">{a.last_message}</p>}
      <div className={cn("flex flex-wrap gap-2", busy && "pointer-events-none opacity-60")}>
        {open && a.influencer_id && data?.can_approve && <Button size="sm" className="rounded-full" onClick={() => review("approve", a)}><Check className="h-3.5 w-3.5" />Approve</Button>}
        {open && a.influencer_id && !a.review && !data?.can_approve && data?.can_shortlist && <Button size="sm" className="rounded-full" onClick={() => review("shortlist", a)}><ThumbsUp className="h-3.5 w-3.5" />Send for approval</Button>}
        {held && failed && data?.can_approve && <Button size="sm" className="rounded-full" onClick={() => review("approve", a, true)}>Add without analytics</Button>}
        {open && data?.can_approve && <Button size="sm" variant="outline" className="rounded-full" onClick={() => review("pass", a)}>Not this time</Button>}
        {a.handle && <Button size="sm" variant="ghost" className="rounded-full" onClick={() => onOpen(a.handle!)}>Open creator</Button>}
      </div></> }
  }
  const lead = (l: ModelLead): CardPerson => ({ id: l.id, username: l.username, name: l.full_name, avatar: l.avatar, followers: l.followers, look: l.look,
    line: l.status === "declined" ? "Not interested" : l.progress?.page ? <Dot cls="bg-emerald-500">{l.in_bio ? "Live, link in bio" : "Page live"}</Dot> : l.progress?.found ? <Dot cls="bg-amber-400">{l.progress.missing?.[0]?.label || "Setting up"}</Dot> : "Answered",
    detail: <Button size="sm" variant="outline" className="w-fit rounded-full" onClick={() => onOpen(l.username)}>Open creator</Button> })

  const steps: { key: Step; label: string; count: number | null; Icon: typeof Send; of?: number | null }[] = inflink
    ? [{ key: "reached", label: "Invited", count: campaign.funnel.contacted, Icon: Send }, { key: "talking", label: "Answered", count: leads?.items.length ?? null, Icon: MessageCircle },
       { key: "decide", label: "Signed up", count: leads ? signedUp.length : null, Icon: UsersRound }, { key: "proposal", label: "Page live", count: leads ? pages.length : null, Icon: Check }]
    : [{ key: "reached", label: "Reached", count: campaign.funnel.contacted, Icon: Send }, { key: "talking", label: "Talking", count: ready ? talking.length : null, Icon: MessageCircle },
       { key: "decide", label: "To decide", count: ready ? decide.length : null, Icon: ThumbsUp }, { key: "proposal", label: "Approved", count: ready ? chosen.length : null, Icon: Check, of: campaign.need }]
  const shown = fit === "out" ? out : decide.filter(a => fit === "all" || a.fit === fit)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0"><h2 className="truncate text-2xl font-semibold tracking-tight">{campaign.name}</h2></div>
        <div className="flex gap-2">
          {!inflink && <Button size="sm" variant="ghost" className="rounded-full" asChild><Link href={`/work/areas/${listId}`}>Open the round<ArrowUpRight className="h-3.5 w-3.5" /></Link></Button>}
          {role !== "account" && <Button size="sm" variant={at === "setup" ? "default" : "outline"} aria-pressed={at === "setup"} className="rounded-full" onClick={() => setView(at === "setup" ? null : "setup")}><SlidersHorizontal className="h-3.5 w-3.5" />Setup</Button>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{steps.filter(s => !hidden.includes(s.key)).map(({ key, label, count, Icon, of }) => (
        <button key={key} type="button" aria-pressed={at === key} onClick={() => setView(key)}
                className={cn(CARD, "flex min-w-0 flex-col gap-3 rounded-[28px] bg-card p-5 text-left transition", at === key ? "ring-2 ring-foreground" : "hover:border-foreground/30")}>
          <span className="flex items-center gap-2 text-sm text-muted-foreground"><Icon className="h-4 w-4" />{label}</span>
          <span className="text-3xl font-semibold leading-none tracking-tight tabular-nums sm:text-4xl">{count == null ? "–" : n(count)}{of ? <span className="text-lg text-muted-foreground"> of {n(of)}</span> : null}</span>
        </button>))}</div>

      {role !== "account" && ((held?.length ?? 0) > 0 || proposed.length > 0) && <div className="flex flex-wrap gap-2">
        {(held?.length ?? 0) > 0 && <Button size="sm" variant={at === "answers" ? "default" : "outline"} aria-pressed={at === "answers"} className="h-10 rounded-full px-4" onClick={() => setView("answers")}><CircleHelp className="h-4 w-4" />{held!.length} {held!.length === 1 ? "answer needs" : "answers need"} you</Button>}
        {proposed.length > 0 && <Button size="sm" variant={at === "messages" ? "default" : "outline"} aria-pressed={at === "messages"} className="h-10 rounded-full px-4" onClick={() => setView("messages")}><Send className="h-4 w-4" />{proposed.length} first {proposed.length === 1 ? "message needs" : "messages need"} your yes</Button>}
      </div>}

      {!ready ? <div className="flex justify-center py-16"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
        : at === "setup" ? <div className="grid items-start gap-4 lg:grid-cols-2"><div className="flex min-w-0 flex-col gap-4"><BoardBrief listId={listId} campaign={campaign} plan={plan} roster={roster} oc={oc} ocLoaded={ocLoaded} canEdit={canEdit} isSuperadmin={isSuperAdmin} onChanged={refresh} /></div>
            {plan && <Lanes listId={listId} plan={plan} canEdit={canEdit} onChanged={refresh} />}</div>
        : at === "answers" ? (held?.length ? <Held items={held} onOpen={onOpen} onChanged={refresh} /> : <Cards people={[]} empty="All answered." />)
        : at === "messages" ? (proposed.length ? <ToApprove items={proposed} canEdit={canEdit} onOpen={onOpen} onChanged={refresh} /> : <Cards people={[]} empty="Nothing waiting." />)
        : at === "reached" ? <Reached listId={listId} onOpen={onOpen} />
        : inflink ? <Cards key={at} people={(at === "talking" ? leads!.items : at === "decide" ? signedUp : pages).map(lead)} empty="Nobody yet." />
        : at === "talking" ? <Cards key="t" people={talking.map(person)} empty="Nobody is chatting right now." />
        : at === "proposal" ? <Cards key="p" people={chosen.map(person)} empty="Nobody approved yet." />
        : <div className="flex flex-col gap-5"><div className="flex flex-wrap gap-2">
            <Pill on={fit === "all"} onClick={() => setFit("all")} label="Everyone" count={decide.length} />
            <Pill on={fit === "fits"} onClick={() => setFit("fits")} label="Fits" count={decide.filter(a => a.fit === "fits").length} />
            <Pill on={fit === "unsure"} onClick={() => setFit("unsure")} label="Check first" count={decide.filter(a => a.fit === "unsure").length} />
            {out.length > 0 && <Pill on={fit === "out"} onClick={() => setFit("out")} label="Said no or doesn’t fit" count={out.length} />}
          </div><Cards key={fit} people={shown.map(person)} empty="Nobody waiting for you." /></div>}
    </div>
  )
}
