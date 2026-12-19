"use client"

import * as React from "react"
import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { AuthGuard } from "@/components/AuthGuard"
import { SuperAdminInterface } from "@/components/admin/SuperAdminInterface"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  ArrowLeft, Loader2, Plus, Search, X, Globe, Check, MoreHorizontal,
  Download, Link2, Copy, BarChart3, Link as LinkIcon, ShieldCheck, Ban,
  Lock, RotateCcw, ThumbsDown, Pencil, ClipboardPaste, Send, CircleSlash, FileText, Undo2 } from "lucide-react"
import { toast } from "sonner"
import { imdListsApi, creatorShareApi, type ImdListCreator, type ImdListSummary } from "@/services/imdListsApi"
import { proposalApprovalApi } from "@/services/proposalApprovalApi"
import { useAdminAccess } from "@/hooks/useAdminAccess"
import { AddCreatorsDialog } from "@/components/superadmin/influencer-database/AddCreatorsDialog"
import { cdnAvatar } from "@/lib/avatar"
import { FieldStrip, GroupLabel, PageHead } from "@/components/console/primitives"
import { BriefAnswers, RoundBrief } from "@/components/console/brief/BriefAnswers"
import { RoundMatches } from "@/components/console/brief/RoundMatches"
import { useConfirm } from "@/components/console/confirm"
import type { AreaBrief } from "@/services/imdListsApi"
import { rosterSheetApi, type RoundProposal } from "@/services/imdListsApi"
import { QuoteCell } from "@/components/roster/QuoteCell"
import { PasteDialog } from "@/components/roster/PasteDialog"
import { PriceClearDialog } from "@/components/roster/PriceClearDialog"
import { ToProposalDialog } from "@/components/roster/ToProposalDialog"
import { CreatorPanel } from "@/components/roster/CreatorPanel"
import { ScoutStrip } from "@/components/roster/ScoutStrip"
import { aed } from "@/components/roster/rosterFormat"

const ANY_COUNTRY = "__any__"
const PAGE_SIZE = 40

/**
 * A count we were given, or a dash.
 *
 * `if (!n) return "0"` caught null and undefined alongside a real zero, so a creator whose
 * follower count we never captured read as a creator with no followers, sitting next to the
 * 0% engagement that a failed scrape also prints. Both are the same defect: a measurement we
 * do not have, rendered as a measurement of nothing. A real zero still prints 0.
 */
function fmt(n?: number | null) {
  if (n == null || !Number.isFinite(Number(n))) return "–"
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

/** Proposal facts the API returns per row. */
type Row = ImdListCreator & {
  proposal_id?: string | null; proposal_title?: string | null; on_proposal?: boolean | null; proposal_selected?: boolean | null
  /** ScoutOutreach's DM for this roster: proposed/approved/sending/sent/replied/failed/skipped. */
  dm_status?: string | null
  /** Was on one of this client's earlier proposals, e.g. "UAE Campaign (Aug 2026, confirmed)". */
  earlier_proposal?: string | null
}

/** A quiet Skip for one row. The reason is optional and never blocks. */
function SkipButton({ onSkip }: { onSkip: (why: string) => Promise<void> }) {
  const [open, setOpen] = useState(false)
  const [why, setWhy] = useState("")
  const [busy, setBusy] = useState(false)
  const go = async () => {
    setBusy(true)
    try { await onSkip(why.trim()); setOpen(false); setWhy("") } finally { setBusy(false) }
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button size="sm" variant="ghost" className="h-7 shrink-0 px-2 text-xs text-muted-foreground">Skip</Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-2">
        <form className="flex gap-1.5" onSubmit={(e) => { e.preventDefault(); void go() }}>
          <Input autoFocus value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Why (optional)" className="h-8 text-xs" />
          <Button type="submit" size="sm" className="h-8" disabled={busy}>
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Skip"}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  )
}

type SourceKey = "all" | "talent" | "scoutai" | "outreach"
const SOURCES: { key: SourceKey; label: string }[] = [
  { key: "all", label: "All" }, { key: "talent", label: "Team / database" },
  { key: "scoutai", label: "ScoutAI" }, { key: "outreach", label: "ScoutOutreach" },
]
/** 'chat' = answered the ScoutAI open call on WhatsApp; 'scout' = added by ScoutOutreach; anything else is the talent team. */
const sourceOf = (c: ImdListCreator): Exclude<SourceKey, "all"> =>
  c.via === "chat" ? "scoutai" : c.via === "scout" ? "outreach" : "talent"
/** Where this creator came from, said on the row so nobody has to switch tabs to find out. */
const originOf = (c: ImdListCreator): string =>
  c.via === "chat" ? "ScoutAI (WhatsApp)" : c.via === "scout" ? "ScoutOutreach" : c.via === "sheet" ? "Your sheet" : "Database"

export default function ImdListDetailPage() {
  const listId = useParams().areaId as string
  const confirmAction = useConfirm()
  const { canExport, canDestroy, can, isSuperAdmin } = useAdminAccess()
  const canStock = can("influencers")
  const [list, setList] = useState<(ImdListSummary & { items: ImdListCreator[] }) | null>(null)
  // Which rows are ticked for a bulk clear or strike. Kept separate from the add-creators
  // picker, which is a different selection with a different meaning.
  const [marked, setMarked] = useState<Record<string, true>>({})
  const [gateBusy, setGateBusy] = useState(false)
  const [strikeOpen, setStrikeOpen] = useState(false)
  // Sourcing someone who is not in the database yet, without losing which brand they were for.
  const [softAddOpen, setSoftAddOpen] = useState(false)
  const [strikeWhy, setStrikeWhy] = useState("")
  const [loading, setLoading] = useState(true)
  // Error, loading and empty are three states. A read that failed used to fall through to
  // "Area not found", which tells the operator their work is gone when the truth is that a
  // request did not come back.
  const [error, setError] = useState<string | null>(null)
  // The client turned these down. Destructive and unguessable later, so it takes a reason.
  const [dropOpen, setDropOpen] = useState(false)
  const [dropWhy, setDropWhy] = useState("")
  const [roundBusy, setRoundBusy] = useState(false)
  /**
   * Editing the brief.
   *
   * The PATCH has always accepted a brief and no screen has ever sent one, so a brief written
   * wrong at release stayed wrong for the life of the area and the manager worked from a
   * sentence everyone knew was out of date. Founders only, because writing the brief is the
   * same decision as releasing it.
   */
  const [briefOpen, setBriefOpen] = useState(false)
  const [briefDraft, setBriefDraft] = useState<AreaBrief>({})
  const [briefBusy, setBriefBusy] = useState(false)

  /* The sheet. Paste a list in, let someone go for this campaign with a reason, and the
     founders' half: price and clear, then straight onto a proposal. */
  const [pasteOpen, setPasteOpen] = useState(false)
  const [passOpen, setPassOpen] = useState(false)
  const [passWhy, setPassWhy] = useState("")
  const [priceOpen, setPriceOpen] = useState(false)
  const [priceRows, setPriceRows] = useState<ImdListCreator[]>([])
  const [proposalOpen, setProposalOpen] = useState(false)
  const [proposalIds, setProposalIds] = useState<string[]>([])
  const [panel, setPanel] = useState<{ id: string; username: string } | null>(null)
  const [backOpen, setBackOpen] = useState(false)
  const [backNote, setBackNote] = useState("")
  /** The row whose rate editor a row's "Add rate" button opened. */
  const [quoteFor, setQuoteFor] = useState<string | null>(null)
  /** Who brought the creator in: the talent team, ScoutAI on WhatsApp, or ScoutOutreach. */
  const [source, setSource] = useState<SourceKey>("all")
  const [rowBusy, setRowBusy] = useState<string | null>(null)

  // add-creators picker
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [country, setCountry] = useState(ANY_COUNTRY)
  const [countries, setCountries] = useState<{ country: string; n: number }[]>([])
  const [results, setResults] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [searching, setSearching] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [picked, setPicked] = useState<Record<string, true>>({})
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await imdListsApi.get(listId)
      setList(res?.data ?? null)
    } catch (e) {
      setError((e as Error).message || "Could not load this roster")
    } finally {
      setLoading(false)
    }
  }, [listId])
  useEffect(() => { load() }, [load])

  /* ── The one flow (founder, 19 Nov 2026) ─────────────────────────────────────────────
     A round feeds ONE of its client's proposals. Talent sends creators for approval; a
     founder approves (they go straight onto that proposal) or rejects, here, on the row.
     Barter needs no sell price; paid asks for one in place when it is missing. */
  const [roundProp, setRoundProp] = useState<{ proposal: RoundProposal | null; options: RoundProposal[] } | null>(null)
  const loadRound = useCallback(async () => {
    try { setRoundProp((await rosterSheetApi.roundProposal(listId)).data) } catch { setRoundProp(null) }
  }, [listId])
  useEffect(() => { loadRound() }, [loadRound])
  const barterRound = !!roundProp?.proposal?.barter
  const [approveFor, setApproveFor] = useState<ImdListCreator[] | null>(null)
  const [approvePrices, setApprovePrices] = useState<Record<string, string>>({})

  const pickRoundProposal = async (proposalId: string) => {
    try {
      await rosterSheetApi.setRoundProposal(listId, proposalId)
      toast.success("This round now goes on that proposal")
      loadRound()
    } catch (e) { toast.error((e as Error).message || "Could not change it") }
  }

  const approveRows = async (rows: ImdListCreator[], prices?: Record<string, string>) => {
    if (!rows.length) return
    if (!roundProp?.proposal) { toast.error("Pick which proposal this round goes on first"); return }
    setGateBusy(true)
    try {
      const items = rows.map(c => ({ influencer_id: c.id, sell_aed: prices?.[c.id] ? Number(prices[c.id]) : null }))
      const r = (await rosterSheetApi.approve(listId, items)).data
      const parts = [
        r.added ? `${r.added} on ${r.proposal.title}` : null,
        r.waiting.length ? `${r.waiting.length} go${r.waiting.length === 1 ? "es" : ""} on once analytics finish` : null,
      ].filter(Boolean)
      if (parts.length) toast.success(parts.join(" · "), {
        description: r.blocked.map(b => `@${b.username}: ${b.reason}`).join(" · ") || undefined })
      if (r.needs_price.length) {
        // Paid round, no sell price yet: ask for it right here, then approve them.
        setApprovePrices({})
        setApproveFor(rows.filter(c => r.needs_price.some(n => n.influencer_id === c.id)))
      } else {
        setApproveFor(null)
      }
      setMarked({}); load()
    } catch (e) {
      toast.error((e as Error).message || "Could not approve them")
    } finally { setGateBusy(false) }
  }

  const rejectRows = async (ids: string[]) => {
    if (!ids.length) return
    setGateBusy(true)
    try {
      const r = (await rosterSheetApi.reject(listId, ids)).data
      toast.success(`${r.rejected} rejected, still in the database`)
      setMarked({}); load()
    } catch (e) {
      toast.error((e as Error).message || "Could not reject them")
    } finally { setGateBusy(false) }
  }

  // Creators already in the list are excluded server-side (exclude_list_id) — the picker
  // never offers someone you already have.
  const fetchPage = useCallback(async (p: number, append: boolean) => {
    append ? setLoadingMore(true) : setSearching(true)
    try {
      const res = await proposalApprovalApi.searchMasterDb({
        query: search || undefined,
        page: p,
        pageSize: PAGE_SIZE,
        countries: country !== ANY_COUNTRY ? [country] : undefined,
        excludeListId: listId,
      })
      const rows = res?.data?.influencers ?? []
      setTotal(res?.data?.total_count ?? rows.length)
      setResults((prev) => (append ? [...prev, ...rows] : rows))
      setPage(p)
    } catch (e) {
      toast.error((e as Error).message || "Search failed")
    } finally {
      setSearching(false); setLoadingMore(false)
    }
  }, [search, country, listId])

  useEffect(() => {
    if (!open) return
    setPicked({}); setSearch(""); setCountry(ANY_COUNTRY); setResults([]); setPage(1)
    fetchPage(1, false)
    proposalApprovalApi.getCountries().then((r) => setCountries(r?.data?.countries ?? [])).catch(() => setCountries([]))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => fetchPage(1, false), 350)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, country])

  const addPicked = async () => {
    const ids = Object.keys(picked)
    if (!ids.length) return
    setSaving(true)
    try {
      const res = await imdListsApi.addItems(listId, ids)
      const { added = 0, skipped = 0 } = res?.data ?? {}
      toast.success(`Added ${added}${skipped > 0 ? `, ${skipped} were already here` : ""}`)
      setOpen(false)
      load()
    } catch (e) {
      toast.error((e as Error).message || "Failed to add")
    } finally {
      setSaving(false)
    }
  }

  // Share links are minted on demand, not up front: a token is a live public URL, and
  // pre-generating one for every creator in every list would put the whole master database
  // online the moment a list is created.
  const [sharing, setSharing] = useState<string | null>(null)

  // Sharing the WHOLE list is a separate thing from sharing one creator: it carries an
  // expiry the operator picks, and revoking it closes the list rather than one row.
  const [listLink, setListLink] = useState<{ path: string; expires_at: string | null } | null>(null)
  const [shareOpen, setShareOpen] = useState(false)
  const [shareDays, setShareDays] = useState('30')
  const [shareReveal, setShareReveal] = useState<'with_prices' | 'no_prices'>('with_prices')
  const [shareBusy, setShareBusy] = useState(false)

  useEffect(() => {
    if (!listId) return
    imdListsApi.shareStatus(listId)
      .then((r: any) => setListLink(r.data?.live ? { path: r.data.live.path, expires_at: r.data.live.expires_at } : null))
      .catch(() => undefined)
  }, [listId])

  const mintListLink = async () => {
    const days = Number(shareDays)
    if (!Number.isFinite(days) || days < 1 || days > 365) {
      toast.error('Pick between 1 and 365 days')
      return
    }
    setShareBusy(true)
    try {
      const res: any = await imdListsApi.share(listId, { expires_in_days: days, reveal: shareReveal })
      setListLink({ path: res.data.path, expires_at: res.data.expires_at })
      await copy(res.data.path)
      toast.success(res.data.reused ? 'This list already had a live link — copied' : `Link copied. Open for ${days} days.`)
      setShareOpen(false)
    } catch (e) {
      toast.error((e as Error).message || 'Could not create the link')
    } finally {
      setShareBusy(false)
    }
  }

  const revokeListLink = async () => {
    const ok = await confirmAction({
      kind: 'destructive',
      title: 'Turn off the share link',
      body: 'Anyone holding the link stops seeing this list the moment it goes off.',
      losses: [
        { label: 'The link stops resolving for everyone who has it', warn: true },
        { label: 'The list itself and every creator on it are kept', kept: true },
        { label: 'A new link can be raised again whenever it is needed', kept: true },
      ],
      confirmLabel: 'Turn off the link',
      cancelLabel: 'Keep the link on',
    })
    if (!ok) return
    setShareBusy(true)
    try {
      await imdListsApi.revokeShare(listId)
      setListLink(null)
      toast.success('Link turned off')
    } catch (e) {
      toast.error((e as Error).message || 'Could not turn it off')
    } finally {
      setShareBusy(false)
    }
  }

  const copy = async (path: string) => {
    await navigator.clipboard.writeText(`${window.location.origin}${path}`)
    toast.success("Link copied")
  }

  const share = async (username: string, existing?: string | null) => {
    if (existing) return copy(existing)
    setSharing(username)
    try {
      const res = await creatorShareApi.create(username)
      await copy(res.data.share_path)
      // A creator Instagram won't let us measure can still be shared — the page explains
      // why and points at their profile — but the operator should know that's what the
      // recipient will get before they paste the link into an email.
      if (res.data.unavailable) {
        toast.warning(`@${username}: ${res.data.unavailable.headline}`, {
          description: "The link works and explains this to the viewer.",
        })
      }
      load()
    } catch (e) {
      toast.error((e as Error).message || "Could not create link")
    } finally {
      setSharing(null)
    }
  }

  const exportCsv = async () => {
    try {
      await imdListsApi.exportCsv(listId, list?.name || "list")
      toast.success("CSV downloaded")
    } catch (e) {
      toast.error((e as Error).message || "Export failed")
    }
  }

  const removeOne = async (influencerId: string, username: string) => {
    try {
      await imdListsApi.removeItem(listId, influencerId)
      toast.success(`Removed @${username}`)
      load()
    } catch (e) {
      toast.error((e as Error).message || "Failed to remove")
    }
  }

  const markedIds = Object.keys(marked)

  const clearMarked = async () => {
    if (!markedIds.length) return
    setGateBusy(true)
    try {
      const res = await imdListsApi.clear(listId, markedIds)
      toast.success(`${res.data.cleared} cleared to share`)
      setMarked({}); load()
    } catch (e) {
      toast.error((e as Error).message || "Could not clear")
    } finally {
      setGateBusy(false)
    }
  }

  const strikeMarked = async () => {
    if (!markedIds.length || !strikeWhy.trim()) return
    setGateBusy(true)
    try {
      const res = await imdListsApi.strike(listId, markedIds, strikeWhy.trim())
      toast.success(`${res.data.struck} taken off the table`)
      setMarked({}); setStrikeOpen(false); setStrikeWhy(""); load()
    } catch (e) {
      toast.error((e as Error).message || "Could not strike")
    } finally {
      setGateBusy(false)
    }
  }

  const talentMarked = async (action: "shortlist" | "pass" | "reset", reason?: string) => {
    const ids = markedIds.length ? markedIds : []
    if (!ids.length) return
    setGateBusy(true)
    try {
      const res = await rosterSheetApi.talent(listId, ids, action, reason)
      toast.success(action === "shortlist" ? `${res.data.updated} sent for approval`
        : action === "pass" ? `${res.data.updated} let go for this campaign, still in the database`
        : `${res.data.updated} back to work on`)
      setMarked({}); setPassOpen(false); setPassWhy(""); load()
    } catch (e) {
      toast.error((e as Error).message || "Could not update them")
    } finally {
      setGateBusy(false)
    }
  }

  /** Send one row for review straight from its own button, without the select-and-bulk-bar dance. */
  const shortlistOne = async (c: ImdListCreator) => {
    setRowBusy(c.id)
    try {
      await rosterSheetApi.talent(listId, [c.id], "shortlist")
      toast.success(`@${c.username} sent for approval`)
      load()
    } catch (e) {
      toast.error((e as Error).message || "Could not send them for approval")
    } finally {
      setRowBusy(null)
    }
  }

  /**
   * Skip one creator for this campaign. Before a founder clears them it is talent's "not this
   * time"; once cleared only a founder can take them off the table. Both need a reason on the
   * server, so an empty one is filled in rather than asked for.
   */
  const skipOne = async (c: ImdListCreator, kind: "pass" | "strike", why: string) => {
    const reason = why || "Skipped for this campaign"
    try {
      if (kind === "pass") await rosterSheetApi.talent(listId, [c.id], "pass", reason)
      else await imdListsApi.strike(listId, [c.id], reason)
      toast.success(`@${c.username} skipped`)
      load()
    } catch (e) {
      toast.error((e as Error).message || "Could not skip them")
    }
  }

  const openPrice = (rows: ImdListCreator[]) => { setPriceRows(rows); setPriceOpen(true) }

  /** A founder's answer to a shortlist, on the rows, instead of a reply to an emailed sheet. */
  const sendBack = async () => {
    if (!markedIds.length || !backNote.trim()) return
    setGateBusy(true)
    try {
      await rosterSheetApi.reviewNote(listId, markedIds, backNote.trim(), true)
      toast.success(`${markedIds.length} sent back with your note`)
      setMarked({}); setBackOpen(false); setBackNote(""); load()
    } catch (e) {
      toast.error((e as Error).message || "Could not send them back")
    } finally {
      setGateBusy(false)
    }
  }
  const openProposal = (ids: string[]) => { setProposalIds(ids); setProposalOpen(true) }

  // ── the round loop ──────────────────────────────────────────────────────────────────
  // Three things and no more: which pass we are on, who the client turned down and why, and
  // whether the round is closed.

  const dropMarked = async () => {
    if (!markedIds.length || !dropWhy.trim()) return
    setGateBusy(true)
    try {
      const res = await imdListsApi.drop(listId, markedIds, dropWhy.trim())
      toast.success(`${res.data.dropped} recorded as turned down`)
      setMarked({}); setDropOpen(false); setDropWhy(""); load()
    } catch (e) {
      toast.error((e as Error).message || "Could not record that")
    } finally {
      setGateBusy(false)
    }
  }

  const undropOne = async (influencerId: string, username: string) => {
    try {
      await imdListsApi.undrop(listId, [influencerId])
      toast.success(`@${username} is back on the table`)
      load()
    } catch (e) {
      toast.error((e as Error).message || "Could not put them back")
    }
  }

  /** Save the brief. `target_count` lives on the area as well as in the brief, so both move
   *  together or the card and the sentence start disagreeing about the same number. */
  /** The roster again, without the page going blank: somebody is still picking from the matches. */
  const refresh = useCallback(async () => {
    try { setList((await imdListsApi.get(listId))?.data ?? null) } catch { /* the next load brings them */ }
  }, [listId])

  const loadMatches = useCallback(async (q: { ai?: boolean; limit?: number }) =>
    (await imdListsApi.matches(listId, q)).data, [listId])

  const saveBrief = async () => {
    setBriefBusy(true)
    try {
      await imdListsApi.update(listId, {
        brief: briefDraft,
        target_count: briefDraft.target_count ?? null,
      })
      toast.success("Brief updated")
      setBriefOpen(false)
      await load()
    } catch (e) {
      toast.error((e as Error).message || "Could not save the brief")
    } finally {
      setBriefBusy(false)
    }
  }

  const lockRound = async () => {
    const ok = await confirmAction({
      kind: "destructive",
      title: `Close round ${list?.round_no ?? 1}`,
      body: "Nothing in this round changes again once it is closed.",
      losses: [
        { label: "The client link stops taking answers", warn: true },
        { label: "Picks and verdicts already in are frozen as the record of this round", kept: true },
        { label: "Creators still on the table carry into the next round", kept: true },
      ],
      confirmLabel: "Close the round",
      cancelLabel: "Leave the round open",
    })
    if (!ok) return
    setRoundBusy(true)
    try {
      const res = await imdListsApi.lock(listId)
      toast.success(`Round ${res.data.round_no} closed`, {
        description: `${res.data.picked} picked, ${res.data.standing} still on the table.`,
      })
      load()
    } catch (e) {
      toast.error((e as Error).message || "Could not close the round")
    } finally {
      setRoundBusy(false)
    }
  }

  const openNextRound = async () => {
    setRoundBusy(true)
    try {
      const res = await imdListsApi.nextRound(listId)
      toast.success(`Round ${res.data.round_no} is open`, {
        description: res.data.already_rejected > 0
          ? `${res.data.already_rejected} already turned down, still here so nobody is offered twice.`
          : undefined,
      })
      load()
    } catch (e) {
      toast.error((e as Error).message || "Could not open the next round")
    } finally {
      setRoundBusy(false)
    }
  }

  const locked = !!list?.locked_at
  const roundNo = list?.round_no ?? 1
  /** Internal people are known by their first name here, not by an address. */
  const who = (email: string) => email.split("@")[0].replace(/[._]/g, " ")
  const handedTo = list?.handed_to ?? []
  const droppedCount = (list?.items ?? []).filter(c => c.dropped_at).length
  /** Stocked, and neither cleared nor struck: the queue a founder owes this roster. */
  const awaitingCount = (list?.items ?? []).filter(
    c => !c.cleared_at && !c.struck_at && !c.dropped_at).length
  const dueOver = list?.due_at
    ? Math.floor((Date.now() - new Date(list.due_at).getTime()) / 86_400_000)
    : 0
  const clearedCount = (list?.items ?? []).filter(c => c.cleared_at && !c.struck_at && !c.dropped_at).length
  const pickedByClient = (list?.items ?? []).filter(c => c.client_verdict === "selected").length

  /**
   * The list, in the order the work happens rather than the order people were added.
   *
   * "Waiting on you" is the queue this screen exists to clear, so it is first. Ruled out is
   * last, dimmed, and still present: a creator the client turned down is the reason the next
   * round is built the way it is.
   */
  /* The order the work happens in, which is the order of the sheet: being worked on, sent
     to a founder for a price, ready for a proposal, let go for this one (still ours), and
     ruled out by a founder or the client. */
  type BandKey = "work" | "review" | "ready" | "passed" | "out"
  const BANDS: { key: BandKey; label: string }[] = [
    { key: "work", label: "Working on" },
    { key: "review", label: "Waiting for approval" },
    { key: "ready", label: "On the proposal" },
    { key: "passed", label: "Not this time" },
    { key: "out", label: "Ruled out" },
  ]
  const sourceCounts = useMemo(() => {
    const n: Record<SourceKey, number> = { all: 0, talent: 0, scoutai: 0, outreach: 0 }
    for (const c of list?.items ?? []) { n.all++; n[sourceOf(c)]++ }
    return n
  }, [list])
  const inSource = (c: ImdListCreator) => source === "all" || sourceOf(c) === source

  /**
   * What happens next for this creator, who does it, and the one button that does it.
   * Replaces the state words: a row says what it needs rather than what it is.
   */
  const nextStep = (c: Row): {
    text: string; tone: "act" | "wait" | "good" | "out"; why?: string | null; action?: React.ReactNode
    /** How this row is skipped, when the viewer may: talent's pass, or a founder's strike once cleared. */
    skip?: "pass" | "strike"
  } => {
    const editable = canStock && !locked
    const btn = "h-7 shrink-0 gap-1.5 px-2.5 text-xs"
    const proposalHref = c.proposal_id ? `/work/proposals/${c.proposal_id}` : "/work/proposals"
    if (c.dropped_at) {
      return { text: "Out", tone: "out", why: `Client turned down${c.dropped_in_round ? ` in round ${c.dropped_in_round}` : ""}${c.dropped_reason ? `: ${c.dropped_reason}` : ""}`,
        action: editable ? <Button size="sm" variant="ghost" className={`${btn} text-muted-foreground`} onClick={() => undropOne(c.id, c.username)}>Put back</Button> : undefined }
    }
    if (c.struck_at) return { text: "Out", tone: "out", why: `Taken off the table${c.struck_reason ? `: ${c.struck_reason}` : ""}` }
    if (c.talent_state === "passed" && !c.cleared_at) return { text: "Out", tone: "out", why: `Not this time${c.talent_reason ? `: ${c.talent_reason}` : ""}` }
    if (c.proposal_selected || c.client_verdict === "selected") {
      return { text: "Client picked", tone: "good",
        action: <Button size="sm" className={btn} asChild><Link href={proposalHref}>Book</Link></Button> }
    }
    if (c.on_proposal || (c.cleared_at && c.proposal_id)) {
      return { text: `On ${c.proposal_title || "a proposal"}`, tone: "wait",
        action: <Button size="sm" variant="outline" className={btn} asChild><Link href={proposalHref}>Open</Link></Button> }
    }
    if (c.approved_at) {
      return { text: "Approved, goes on once analytics finish", tone: "wait" }
    }
    if (c.cleared_at || c.talent_state === "shortlisted") {
      return { text: canDestroy ? "Waiting for your approval" : "Waiting for approval", tone: canDestroy ? "act" : "wait",
        why: c.review_note, skip: editable && !c.cleared_at ? "pass" : undefined,
        action: canDestroy && !locked ? (
          <span className="flex shrink-0 gap-1">
            <Button size="sm" className={btn} disabled={gateBusy} onClick={() => approveRows([c])}>
              <Check className="h-3.5 w-3.5" />Approve</Button>
            <Button size="sm" variant="outline" className={btn} disabled={gateBusy} onClick={() => rejectRows([c.id])}>
              <X className="h-3.5 w-3.5" />Reject</Button>
          </span>) : undefined }
    }
    const hasRate = c.quote_asked != null || c.quote_agreed != null
    // Barter: there is no rate to wait for, so a creator goes for approval as soon as they are found.
    if (barterRound) {
      return { text: "Found, send for approval", tone: "act", why: c.review_note, skip: editable ? "pass" : undefined,
        action: editable ? <Button size="sm" variant="outline" className={btn} disabled={rowBusy === c.id} onClick={() => shortlistOne(c)}>
          {rowBusy === c.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}Send for approval</Button> : undefined }
    }
    // ScoutOutreach has DMed (or is about to DM) them for this campaign's rate: that is its job,
    // not a person's. The rate lands here when they answer; Add rate stays reachable from Price.
    if (!hasRate && c.dm_status && ["proposed", "approved", "sending", "sent"].includes(c.dm_status)) {
      return { text: c.dm_status === "sent" ? "ScoutOutreach asked for their rate" : "ScoutOutreach will DM for their rate",
        tone: "wait", skip: editable ? "pass" : undefined }
    }
    if (!hasRate && c.dm_status === "replied") {
      return { text: "Replied on Instagram, add their rate", tone: "act", skip: editable ? "pass" : undefined,
        action: editable ? <Button size="sm" variant="outline" className={btn} onClick={() => setQuoteFor(c.id)}>
          <Pencil className="h-3.5 w-3.5" />Add rate</Button> : undefined }
    }
    if (!hasRate && c.via === "chat") {
      return { text: "ScoutAI is getting their rate", tone: "wait", skip: editable ? "pass" : undefined }
    }
    if (!hasRate) {
      return { text: "Needs a rate", tone: "act", why: c.review_note, skip: editable ? "pass" : undefined,
        action: editable ? <Button size="sm" variant="outline" className={btn} onClick={() => setQuoteFor(c.id)}>
          <Pencil className="h-3.5 w-3.5" />Add rate</Button> : undefined }
    }
    return { text: "Rate in, send for approval", tone: "act", why: c.review_note, skip: editable ? "pass" : undefined,
      action: editable ? <Button size="sm" variant="outline" className={btn} disabled={rowBusy === c.id} onClick={() => shortlistOne(c)}>
        {rowBusy === c.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}Send for approval</Button> : undefined }
  }
  const banded = useMemo(() => {
    const out: Record<BandKey, Row[]> = { work: [], review: [], ready: [], passed: [], out: [] }
    for (const c of (list?.items ?? []) as Row[]) {
      if (c.dropped_at || c.struck_at) out.out.push(c)
      else if (c.on_proposal || (c.cleared_at && c.proposal_id)) out.ready.push(c)
      else if (c.talent_state === "passed" && !c.cleared_at) out.passed.push(c)
      // Sent for approval, or cleared under the old two-step and never put on: both are a
      // founder's yes or no now, so they wait in one place.
      else if (c.cleared_at || c.talent_state === "shortlisted" || c.approved_at) out.review.push(c)
      else out.work.push(c)
    }
    return out
  }, [list])
  const bandMax = list?.brief?.budget_max ? Number(list.brief.budget_max) : null
  const markedRows = (list?.items ?? []).filter(c => marked[c.id])
  const markedCleared = markedRows.filter(c => c.cleared_at && !c.struck_at && !c.dropped_at)
  const pickedCount = Object.keys(picked).length
  const hasMore = results.length < total

  return (
    <AuthGuard>
      <SuperAdminInterface>
        <div className="mx-auto max-w-5xl space-y-ds-4 p-ds-4">
          {/* Back to the half you came from. A sample pack sent you to the client tab every
              time, which is the exact bug the inbound `?kind` link was added to fix. A
              client area goes back to its brand, so a round of "open it, go back, open the
              next" stays inside the brand you are working. */}
          <Link
            href={list?.kind === "sample" ? "/work/areas?kind=sample"
                  : list?.team_id ? `/work/areas?team=${encodeURIComponent(list.team_id)}` +
                      (list.team_name ? `&brand=${encodeURIComponent(list.team_name)}` : "")
                  : "/work/areas"}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" />
            {list?.kind === "sample" ? "All packs"
             : list?.team_name ? `All rosters for ${list.team_name}` : "All rosters"}
          </Link>

          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : error ? (
            /* A failed read says so and offers the retry. It must never look like an area
               with nothing in it: one of those means try again, the other means get to work. */
            <div className="flex flex-col items-center gap-ds-2 py-20 text-center">
              <p className="text-ds-label">This roster did not load</p>
              <p className="max-w-md text-ds-caption text-muted-foreground">{error}</p>
              <Button variant="outline" size="sm" className="mt-ds-1" onClick={load}>Try again</Button>
            </div>
          ) : !list ? (
            <p className="py-20 text-center text-muted-foreground">There is no roster at this address.</p>
          ) : (
            <>
                {/* Seven buttons of equal weight is no ranking at all. One primary, which
                    is the thing you came here to do, and everything else behind a menu in
                    the order it is actually reached for. Nothing is gone: every item below
                    is the same action, on the same gate, that had its own button. */}
                <PageHead
                  title={list.name}
                  sub={list.team_name || undefined}
                  action={
                <div className="flex flex-wrap items-center gap-2">
                  {listLink && (
                    <Button variant="outline" className="gap-2" onClick={() => copy(listLink.path)}>
                      <LinkIcon className="h-4 w-4" />Copy the link
                    </Button>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon" aria-label="More on this roster">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-60">
                      {canStock && !locked && (
                        <DropdownMenuItem onClick={() => setPasteOpen(true)}>
                          <ClipboardPaste className="mr-2 h-4 w-4" />Paste a list
                        </DropdownMenuItem>
                      )}
                      {/* One live link per roster. While one exists the control copies it
                          rather than minting a second, so "turn it off" really does close
                          the roster. */}
                      {canDestroy && !listLink && (
                        <DropdownMenuItem
                          disabled={clearedCount === 0}
                          onClick={() => setShareOpen(true)}
                        >
                          <LinkIcon className="mr-2 h-4 w-4" />
                          {clearedCount === 0 ? 'Share (clear someone first)' : 'Share this roster'}
                        </DropdownMenuItem>
                      )}
                      {canDestroy && listLink && (
                        <DropdownMenuItem disabled={shareBusy} onClick={revokeListLink}>
                          <LinkIcon className="mr-2 h-4 w-4" />Turn the link off
                        </DropdownMenuItem>
                      )}
                      {/* Closing a round and opening the next are the two ends of one loop,
                          so it is one item showing whichever end is available. */}
                      {canDestroy && (
                        <DropdownMenuItem disabled={roundBusy}
                                          onClick={locked ? openNextRound : lockRound}>
                          {locked
                            ? <><RotateCcw className="mr-2 h-4 w-4" />Open round {roundNo + 1}</>
                            : <><Lock className="mr-2 h-4 w-4" />Close round {roundNo}</>}
                        </DropdownMenuItem>
                      )}
                      {/* A CSV carries sell pricing and public share links and is built to be
                          forwarded, so only leadership may produce one. The team shares
                          creators with a client through a proposal instead. */}
                      {canExport && (
                        <DropdownMenuItem disabled={list.items.length === 0} onClick={exportCsv}>
                          <Download className="mr-2 h-4 w-4" />Download a spreadsheet
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  {/* The founders' two steps, shown only when there is something to do. */}
                  {canDestroy && !locked && banded.review.filter(c => !c.approved_at).length > 0 && (
                    <Button className="gap-2" disabled={gateBusy}
                            onClick={() => approveRows(banded.review.filter(c => !c.approved_at))}>
                      <Check className="h-4 w-4" />Approve all {banded.review.filter(c => !c.approved_at).length}
                    </Button>
                  )}
                  {canStock && !locked && (
                    <Button variant="outline" className="gap-2" onClick={() => setPasteOpen(true)}>
                      <ClipboardPaste className="h-4 w-4" />Paste a list
                    </Button>
                  )}
                  {canStock && !locked && (
                    <Button className="gap-2" onClick={() => setOpen(true)}>
                      <Plus className="h-4 w-4" />Add creators
                    </Button>
                  )}
                </div>
                  }
                />
                <div>
                  <div className="flex flex-wrap items-center gap-ds-2">
                    {/* The round is a fact about the area, so it sits with its name. It only
                        appears once there has been more than one: "round 1" on everything is
                        a label nobody reads. */}
                    {roundNo > 1 && (
                      <span className="rounded-ds-full bg-[var(--tone-info-wash)] px-2.5 py-0.5 text-ds-caption font-medium">
                        Round {roundNo}
                      </span>
                    )}
                    {locked && (
                      <span className="inline-flex items-center gap-1 rounded-ds-full bg-[var(--tone-neutral-wash)] px-2.5 py-0.5 text-ds-caption font-medium text-muted-foreground">
                        <Lock className="h-3 w-3" />Closed
                      </span>
                    )}
                  </div>
                  {list.description && <p className="mt-1 text-muted-foreground">{list.description}</p>}
                  {/* The one-line brief used to sit here, in a tinted box, roughly forty
                      pixels above the whole brief under the heading "The brief". One idea
                      under two headings, and the reader had to check whether the second one
                      said anything the first had not. The sentence is the right shape for a
                      card and for the alert; the screen where the work happens gets the
                      brief itself, once, below. */}
                  {/* Five labelled facts rather than four badges and a colour each. The one
                      that was missing is the one the talent team is actually held to:
                      how many are stocked and still waiting on a verdict. */}
                  <div className="mt-ds-3">
                    <FieldStrip fields={[
                      { label: 'Found', value: list.items.length },
                      { label: 'Waiting for approval', value: banded.review.length || '—' },
                      { label: 'On the proposal', value: banded.ready.length || '—' },
                      { label: 'Picked', value: pickedByClient || '—' },
                      { label: 'Turned down', value: droppedCount || '—' },
                      {
                        label: 'Wanted by',
                        value: list.due_at
                          ? (dueOver > 0 && !locked
                              ? <span className="text-[var(--tone-bad-ink)]">
                                  {dueOver} day{dueOver === 1 ? '' : 's'} late
                                </span>
                              : new Date(list.due_at).toLocaleDateString('en-GB',
                                  { day: 'numeric', month: 'short' }))
                          : '—',
                      },
                    ]} />
                  </div>
                  {/* Where approved creators go. One of THIS client's proposals, never anyone else's. */}
                  <div className="mt-ds-2 flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Approved creators go on</span>
                    {roundProp?.proposal ? (
                      <>
                        <Link href={`/work/proposals/${roundProp.proposal.id}`} className="font-medium hover:underline">
                          {roundProp.proposal.title}
                        </Link>
                        <span className="rounded-ds-full bg-[var(--tone-neutral-wash)] px-2 py-0.5 text-ds-caption">
                          {roundProp.proposal.barter ? "Barter, no sell price needed" : "Paid, needs a sell price"}
                        </span>
                      </>
                    ) : (
                      <span className="font-medium">
                        {roundProp && roundProp.options.length === 0 ? "This client has no open proposal yet" : "No proposal picked yet"}
                      </span>
                    )}
                    {canDestroy && roundProp && roundProp.options.length > (roundProp.proposal ? 1 : 0) && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="sm" variant="ghost" className="h-7 gap-1.5 px-2 text-xs">
                            <Pencil className="h-3 w-3" />{roundProp.proposal ? "Change" : "Pick the proposal"}
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          {roundProp.options.map(o => (
                            <DropdownMenuItem key={o.id} onClick={() => pickRoundProposal(o.id)}>
                              {o.title}<span className="ml-2 text-xs text-muted-foreground">{o.barter ? "barter" : "paid"} · {o.status.replace(/_/g, " ")}</span>
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                  {/* How this area came to be, in the three names the business already knows:
                      business development logged the brand, a founder released it, and it
                      went to the talent team. Nobody is asked for any of this at release,
                      because all three are already recorded. Each part is dropped when it is
                      not known rather than printed as a blank. */}
                  {(list.logged_by_email || list.released_by_email || handedTo.length > 0) && (
                    <p className="mt-ds-2 text-ds-caption text-muted-foreground">
                      {[
                        list.logged_by_email && `Logged by ${who(list.logged_by_email)}`,
                        list.released_by_email && `released by ${who(list.released_by_email)}`,
                        handedTo.length > 0 && `with ${handedTo.map(who).join(", ")}`,
                      ].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  {listLink?.expires_at && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Link open until {new Date(listLink.expires_at).toLocaleDateString('en-GB',
                        { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  )}
                </div>

              {/* A closed round is a state, not a failure, so it is a tint and a sentence
                  rather than a card or an alert. One hairline above it separates it from the
                  header without adding another box to the page. */}
              {locked && (
                <div className="flex flex-wrap items-baseline gap-ds-2 border-t pt-ds-3 text-ds-caption">
                  <span className="font-medium text-foreground">Round {roundNo} is closed.</span>
                  <span className="text-muted-foreground"
                        title="Nothing here changes and the client link no longer takes answers.">
                    Frozen{list.locked_by_email ? ` by ${list.locked_by_email.split("@")[0]}` : ""}
                  </span>
                </div>
              )}

              {/* The brief, in full.
                  The header carries it as one sentence, which is the right shape for a
                  glance and the wrong shape for the screen where the work happens. A manager
                  about to write to a creator needs the usage term, the go-live window and the
                  brands to avoid as separate facts she can check, and until now none of those
                  existed anywhere. Not a card: a hairline and an eyebrow, like the closed
                  round above it. */}
              <section className="flex flex-col gap-ds-3 border-t pt-ds-3">
                <div className="flex items-center justify-between gap-ds-3">
                  <p className="text-ds-overline uppercase text-muted-foreground">The brief</p>
                  {canDestroy && !briefOpen && (
                    <Button size="sm" variant="ghost" className="h-7 gap-1.5 px-2 text-xs"
                            onClick={() => { setBriefDraft(list.brief || {}); setBriefOpen(true) }}>
                      <Pencil className="h-3 w-3" />{list.brief ? "Edit" : "Write the brief"}
                    </Button>
                  )}
                </div>
                {/* Changed in place, with the same answers the founder approved. */}
                {briefOpen ? (
                  <div className="flex flex-col gap-ds-4">
                    <BriefAnswers brief={briefDraft} onChange={setBriefDraft} founder={canDestroy} />
                    <div className="flex gap-ds-2">
                      <Button size="sm" onClick={saveBrief} disabled={briefBusy}>
                        {briefBusy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}Save the brief
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setBriefOpen(false)} disabled={briefBusy}>Cancel</Button>
                    </div>
                  </div>
                ) : <RoundBrief brief={list.brief || {}} due={list.due_at} />}
              </section>

              {list.kind === "client" && canStock && !locked && (
                <section className="flex flex-col gap-ds-3 border-t pt-ds-3">
                  <p className="text-ds-overline uppercase text-muted-foreground">Creators we already have for this</p>
                  <RoundMatches key={listId + JSON.stringify(list.brief || {})} load={loadMatches} listId={listId} onAdded={refresh} />
                </section>
              )}

              {/* ScoutOutreach's tab: the funnel for this campaign and the way into Scout, where
                  the open call, the reach, the review and adding to a proposal all happen.
                  Responses still land below as ordinary rows. */}
              {list.kind === "client" && (
                <section className="flex flex-col gap-ds-3 border-t pt-ds-3">
                  <p className="text-ds-overline uppercase text-muted-foreground">ScoutOutreach</p>
                  <ScoutStrip listId={listId} />
                </section>
              )}

              {/* The gate. Anyone may stock an area; only a founder decides which of them a
                  client sees, which is what lets the talent team keep adding all week
                  behind a link that is already open. */}
              {canStock && !locked && markedIds.length > 0 && (
                /* The one edge that earns itself on this screen: a bar that floats over the
                   list needs to say where it ends. Radius from the token scale. */
                <div className="sticky top-2 z-10 flex flex-wrap items-center gap-ds-2 rounded-ds-lg border bg-background/95 p-ds-2 shadow-sm backdrop-blur">
                  <span className="text-sm font-medium">{markedIds.length} selected</span>
                  <div className="ml-auto flex flex-wrap justify-end gap-2">
                    <Button size="sm" variant="ghost" onClick={() => setMarked({})}>Cancel</Button>
                    {/* Talent's own pass. Sending for review is "these are good, please
                        price them"; not this time keeps them in the database with the reason. */}
                    {markedRows.some(c => c.talent_state === "passed") && (
                      <Button size="sm" variant="outline" className="gap-1.5" disabled={gateBusy}
                              onClick={() => talentMarked("reset")}>
                        <Undo2 className="h-3.5 w-3.5" />Back to working on
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="gap-1.5" disabled={gateBusy}
                            onClick={() => setPassOpen(true)}>
                      <CircleSlash className="h-3.5 w-3.5" />Not this time
                    </Button>
                    <Button size="sm" variant="outline" className="gap-1.5" disabled={gateBusy}
                            onClick={() => talentMarked("shortlist")}>
                      <Send className="h-3.5 w-3.5" />Send for approval
                    </Button>
                    {/* Recording the client's answer is not a founder's decision, it is
                        writing down something they have already said, so anyone stocking the
                        area can do it. Striking and clearing stay leadership's. */}
                    <Button size="sm" variant="outline" className="gap-1.5" disabled={gateBusy}
                            onClick={() => setDropOpen(true)}>
                      <ThumbsDown className="h-3.5 w-3.5" />Client turned down
                    </Button>
                    {canDestroy && (
                      <>
                        <Button size="sm" variant="outline" className="gap-1.5" disabled={gateBusy}
                                onClick={() => setBackOpen(true)}>
                          <Undo2 className="h-3.5 w-3.5" />Send back with a note
                        </Button>
                        <Button size="sm" variant="outline" className="gap-1.5" disabled={gateBusy}
                                onClick={() => rejectRows(markedIds)}>
                          <X className="h-3.5 w-3.5" />Reject {markedIds.length}
                        </Button>
                        <Button size="sm" className="gap-1.5" disabled={gateBusy}
                                onClick={() => approveRows((markedRows as Row[]).filter(c => !c.dropped_at && !c.on_proposal))}>
                          <Check className="h-3.5 w-3.5" />Approve {markedIds.length}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {list.items.length === 0 ? (
                /* A dashed card round the sentence "there is nobody here" — box comes off. */
                <div className="py-16 text-center">
                  <p className="font-medium">Nobody on this roster yet</p>
                  <p className="mt-ds-1 text-sm text-muted-foreground">Add from the database, or by handle.</p>
                </div>
              ) : (
                /* Six badges and three buttons on every row, twenty rows deep.
                   Followers, engagement, country and tier are the same kind of fact on every
                   creator, so they are columns: in a column they line up and can be compared
                   without being read. The four verdict badges were four ways of saying one
                   thing, so they are one State column, and the reason a creator was turned
                   down stays on the row where the next round will need it.

                   The bands are the order the work happens in. Anyone stocked and not yet
                   ruled on is what this screen is asking a founder for, so they sit at the
                   top rather than wherever they were added, and the people already ruled out
                   sit at the bottom, dimmed. */
                <div className="flex flex-col gap-ds-2">
                {/* Where they came from: the talent team, ScoutAI on WhatsApp, or ScoutOutreach. */}
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Source">
                  {SOURCES.filter(s => s.key === "all" || sourceCounts[s.key] > 0 || source === s.key).map(s => (
                    <button key={s.key} type="button" role="tab" aria-selected={source === s.key}
                            onClick={() => setSource(s.key)}
                            className={`rounded-full border px-3 py-1 text-xs transition-colors ${source === s.key
                              ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40"}`}>
                      {s.label} <span className="tabular-nums opacity-60">{sourceCounts[s.key]}</span>
                    </button>
                  ))}
                </div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {canStock && !locked && <TableHead className="w-8" />}
                        <TableHead>Creator</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Next step</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {BANDS.map(band => {
                        const rows = banded[band.key].filter(inSource)
                        if (!rows.length) return null
                        return (
                          <React.Fragment key={band.key}>
                            <TableRow className="hover:bg-transparent">
                              <TableCell colSpan={canStock && !locked ? 4 : 3} className="py-0">
                                <GroupLabel>{band.label}</GroupLabel>
                              </TableCell>
                            </TableRow>
                            {rows.map((c) => (
                              <TableRow
                                key={c.item_id}
                                className={`group ${c.struck_at || c.dropped_at || c.talent_state === "passed" ? "opacity-55" : ""} ${
                                  marked[c.id] ? "bg-[var(--tone-info-wash)]" : ""}`}
                              >
                                {canStock && !locked && (
                                  <TableCell>
                                    <Checkbox
                                      checked={!!marked[c.id]}
                                      onCheckedChange={(v: boolean | string) => setMarked(prev => {
                                        const next = { ...prev }
                                        if (v) next[c.id] = true
                                        else delete next[c.id]
                                        return next
                                      })}
                                      aria-label={`Select @${c.username}`}
                                    />
                                  </TableCell>
                                )}
                                <TableCell className="min-w-[15rem] max-w-[22rem]">
                                  <span className="flex min-w-0 items-center gap-ds-3">
                                    <Avatar className="h-9 w-9">
                                      <AvatarImage src={cdnAvatar(c.profile_image_url)} />
                                      <AvatarFallback>{(c.username || "?")[0]?.toUpperCase()}</AvatarFallback>
                                    </Avatar>
                                    <button type="button" className="min-w-0 text-left"
                                            onClick={() => setPanel({ id: c.id, username: c.username })}>
                                      <span className="block truncate text-sm font-medium hover:underline">@{c.username}</span>
                                      <span className="block truncate text-xs text-muted-foreground"
                                            title={[c.full_name, c.country, c.tiktok_username ? "TikTok" : null, c.youtube_handle ? "YouTube" : null].filter(Boolean).join(" · ")}>
                                        {[fmt(c.followers_count), originOf(c)].filter(Boolean).join(" · ")}
                                      </span>
                                      {(c as Row).earlier_proposal && (
                                        <span className="block truncate text-ds-caption text-[var(--tone-info-ink)]">
                                          Was on {(c as Row).earlier_proposal}
                                        </span>
                                      )}
                                      {(c.relationship_tags?.length || c.passed_elsewhere_reason) ? (
                                        <span className="block truncate text-ds-caption text-[var(--tone-good-ink)]">
                                          {c.relationship_tags?.slice(0, 2).join(" · ")}
                                          {c.passed_elsewhere_reason && (
                                            <span className="text-muted-foreground">
                                              {c.relationship_tags?.length ? " · " : ""}let go before: {c.passed_elsewhere_reason}
                                            </span>
                                          )}
                                        </span>
                                      ) : null}
                                    </button>
                                  </span>
                                </TableCell>
                                <TableCell className="min-w-[8rem] max-w-[12rem]">
                                  <QuoteCell listId={listId} c={c} bandMax={bandMax}
                                             editable={canStock && !locked && !c.dropped_at}
                                             open={quoteFor === c.id}
                                             onOpenChange={(o) => setQuoteFor(o ? c.id : null)}
                                             onSaved={load} />
                                  {c.last_agreed_aed_cents != null && (
                                    <span className="block truncate text-ds-caption text-muted-foreground"
                                          title={c.last_agreed_context || undefined}>
                                      Last time {aed(c.last_agreed_aed_cents)}
                                    </span>
                                  )}
                                </TableCell>
                                {(() => {
                                  const n = nextStep(c as Row)
                                  return (
                                    <>
                                      <TableCell className="w-full">
                                       <span className="flex items-center justify-between gap-3">
                                        {/* Who needs to do what. "Out" keeps its reason on hover;
                                            a founder's note on a live row stays visible. */}
                                        {n.tone === "out" ? (
                                          <span className="text-sm text-muted-foreground underline decoration-dotted underline-offset-4"
                                                title={n.why || undefined}>Out</span>
                                        ) : (
                                          <span className="flex min-w-0 flex-col gap-0.5">
                                            <span className={`truncate text-sm font-medium ${n.tone === "good" ? "text-[var(--tone-good-ink)]"
                                              : n.tone === "wait" ? "text-muted-foreground" : ""}`}>{n.text}</span>
                                            {n.why && (
                                              <span className="max-w-[14rem] truncate text-ds-caption text-[var(--tone-warn-ink)]" title={n.why}>
                                                {n.why}
                                              </span>
                                            )}
                                          </span>
                                        )}
                                  <span className="flex shrink-0 items-center justify-end gap-1">
                                    {n.action}
                                    {n.skip && <SkipButton onSkip={(why) => skipOne(c, n.skip!, why)} />}
                                    {/* Share and Remove, tucked: each row shows the next step, one
                                        button, Skip, and this menu. */}
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" aria-label={`More for @${c.username}`}>
                                          {sharing === c.username ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
                                        </Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end" className="w-52">
                                        <DropdownMenuItem disabled={sharing === c.username} onClick={() => share(c.username, c.share_path)}>
                                          {c.share_token ? <Copy className="mr-2 h-4 w-4" /> : <Link2 className="mr-2 h-4 w-4" />}
                                          {c.share_token ? `Copy link (${c.share_views ?? 0} view${c.share_views === 1 ? "" : "s"})` : "Share analytics link"}
                                        </DropdownMenuItem>
                                        {canStock && !locked && (
                                          <DropdownMenuItem onClick={() => removeOne(c.id, c.username)} className="text-[var(--tone-bad-ink)]">
                                            <X className="mr-2 h-4 w-4" />Remove from roster
                                          </DropdownMenuItem>
                                        )}
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </span>
                                       </span>
                                </TableCell>
                                    </>
                                  )
                                })()}
                              </TableRow>
                            ))}
                          </React.Fragment>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
                </div>
              )}
            </>
          )}
        </div>

        <PasteDialog open={pasteOpen} onOpenChange={setPasteOpen} listId={listId} onDone={load} />
        <Dialog open={!!approveFor} onOpenChange={(o: boolean) => { if (!o) setApproveFor(null) }}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Sell price, then they go on</DialogTitle>
              <DialogDescription>
                {roundProp?.proposal?.title} is paid, so each creator needs the price the client sees (AED, per reel).
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-2">
              {(approveFor || []).map(c => (
                <div key={c.id} className="flex items-center justify-between gap-3">
                  <span className="truncate text-sm font-medium">@{c.username}
                    {c.quote_agreed_aed_cents ? <span className="ml-2 text-xs text-muted-foreground">agreed {Math.round(c.quote_agreed_aed_cents / 100).toLocaleString()}</span> : null}
                  </span>
                  <Input className="h-8 w-32 text-right tabular-nums" inputMode="decimal" placeholder="AED"
                         value={approvePrices[c.id] || ""}
                         onChange={e => setApprovePrices(p => ({ ...p, [c.id]: e.target.value.replace(/[^0-9.]/g, "") }))} />
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setApproveFor(null)} disabled={gateBusy}>Cancel</Button>
              <Button disabled={gateBusy || !(approveFor || []).every(c => Number(approvePrices[c.id]) > 0)}
                      onClick={() => approveRows(approveFor || [], approvePrices)}>
                {gateBusy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}Approve {(approveFor || []).length}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <PriceClearDialog open={priceOpen} onOpenChange={setPriceOpen} listId={listId}
                          rows={priceRows} onDone={() => { setMarked({}); load() }} />
        <ToProposalDialog open={proposalOpen} onOpenChange={setProposalOpen} listId={listId}
                          brand={list?.team_name} ids={proposalIds} onDone={() => { setMarked({}); load() }} />
        <CreatorPanel influencerId={panel?.id ?? null} username={panel?.username}
                      open={!!panel} onOpenChange={(o) => { if (!o) setPanel(null) }}
                      founder={canDestroy} onChanged={load} />

        <Dialog open={backOpen} onOpenChange={setBackOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send {markedIds.length} back</DialogTitle>
              <DialogDescription>Back to the working list, with your note on the row.</DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-1.5">
              <Label>Your note</Label>
              <Textarea value={backNote} rows={3}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setBackNote(e.target.value)}
                        placeholder="e.g. too expensive for this brief, find options at 3.5k to 4k" />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setBackOpen(false)} disabled={gateBusy}>Cancel</Button>
              <Button onClick={sendBack} disabled={gateBusy || !backNote.trim()}>
                {gateBusy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}Send back
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Not for this campaign. Not a rejection: they stay in the database and on the
            roster, and the reason travels with them to the next brief. */}
        <Dialog open={passOpen} onOpenChange={setPassOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Not this time: {markedIds.length} creator{markedIds.length === 1 ? "" : "s"}</DialogTitle>
              <DialogDescription>They stay in the database. The reason travels with them.</DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-1.5">
              <Label>Why not for this one</Label>
              <Textarea value={passWhy} rows={3}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setPassWhy(e.target.value)}
                        placeholder="e.g. above the budget for this brief, no barter, not the right category" />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setPassOpen(false)} disabled={gateBusy}>Cancel</Button>
              <Button onClick={() => talentMarked("pass", passWhy.trim())} disabled={gateBusy || !passWhy.trim()}>
                {gateBusy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}Not this time
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Not in the master database yet. They go to the waiting room for pricing and come
            back into this area on approval. */}
        <AddCreatorsDialog
          open={softAddOpen}
          onOpenChange={setSoftAddOpen}
          areaId={listId}
          areaName={list?.name}
          onAdded={load}
        />

        {/* The client's answer, written down. Same shape as striking, opposite author: this
            one records what they said, that one records what we decided. */}
        <Dialog open={dropOpen} onOpenChange={setDropOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                The client turned down {markedIds.length} creator{markedIds.length === 1 ? "" : "s"}
              </DialogTitle>
              <DialogDescription>Kept on the roster with the reason. You can put them back.</DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-1.5">
              <Label>What did they say</Label>
              <Textarea value={dropWhy} rows={3}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDropWhy(e.target.value)}
                        placeholder="e.g. too small for the launch, worked with a competitor last month, tone is wrong for us" />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDropOpen(false)} disabled={gateBusy}>Cancel</Button>
              <Button onClick={dropMarked} disabled={gateBusy || !dropWhy.trim()}>
                {gateBusy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}Record it
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={strikeOpen} onOpenChange={setStrikeOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Take {markedIds.length} off the table</DialogTitle>
              <DialogDescription>Hidden from this brand. They keep their research.</DialogDescription>
            </DialogHeader>
            <div className="space-y-1.5">
              <Label>Why</Label>
              <Textarea value={strikeWhy} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setStrikeWhy(e.target.value)} rows={3}
                        placeholder="e.g. competitor conflict, rate above budget, client passed last time" />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setStrikeOpen(false)} disabled={gateBusy}>Cancel</Button>
              <Button onClick={strikeMarked} disabled={gateBusy || !strikeWhy.trim()}>
                {gateBusy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}Take off the table
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[92vh] overflow-hidden p-0">
            <DialogHeader className="border-b p-5">
              <DialogTitle>Add creators</DialogTitle>
              <DialogDescription>Anyone already on this roster is hidden.</DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-2 border-b p-4 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Search by username or name…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
              </div>
              <Select value={country} onValueChange={setCountry}>
                <SelectTrigger className="sm:w-48">
                  <Globe className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
                  <SelectValue placeholder="Any country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ANY_COUNTRY}>Any country</SelectItem>
                  {countries.map((c) => <SelectItem key={c.country} value={c.country}>{c.country} ({c.n})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="max-h-[50vh] space-y-1.5 overflow-y-auto p-4">
              {searching ? (
                <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
              ) : results.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  {search || country !== ANY_COUNTRY ? "No creators match these filters." : "Everyone we hold is already on this roster."}
                </p>
              ) : (
                <>
                  <div className="flex items-center justify-between px-1 pb-1">
                    <button
                      type="button"
                      onClick={() => setPicked((prev) => {
                        const all = results.every((c) => prev[c.id])
                        if (all) return {}
                        return Object.fromEntries(results.map((c) => [c.id, true as const]))
                      })}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      {results.every((c) => picked[c.id]) ? "Clear these" : `Select these ${results.length}`}
                    </button>
                    <span className="text-xs text-muted-foreground">Showing {results.length} of {total}</span>
                  </div>

                  {results.map((c) => {
                    const on = !!picked[c.id]
                    return (
                      <button
                        type="button" key={c.id}
                        onClick={() => setPicked((prev) => {
                          const next = { ...prev }
                          if (next[c.id]) delete next[c.id]; else next[c.id] = true
                          return next
                        })}
                        className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${on ? "border-primary/40 bg-primary/5" : "hover:border-foreground/20"}`}
                      >
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${on ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40"}`}>
                          {on && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={cdnAvatar(c.profile_image_url || c.profile_pic_url)} />
                          <AvatarFallback>{(c.username || "?")[0]?.toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">@{c.username}</span>
                          <span className="block truncate text-xs text-muted-foreground">{c.full_name}</span>
                        </span>
                        <span className="shrink-0 text-right text-xs text-muted-foreground">{fmt(c.followers_count)} followers</span>
                        {c.country && <Badge variant="secondary" className="shrink-0">{c.country}</Badge>}
                      </button>
                    )
                  })}

                  {hasMore && (
                    <Button variant="outline" className="w-full" disabled={loadingMore} onClick={() => fetchPage(page + 1, true)}>
                      {loadingMore ? <Loader2 className="h-4 w-4 animate-spin" /> : `Load ${Math.min(PAGE_SIZE, total - results.length)} more`}
                    </Button>
                  )}
                </>
              )}
            </div>

            <DialogFooter className="border-t p-4">
              <div className="mr-auto text-sm text-muted-foreground">{pickedCount} selected</div>
              <Button variant="outline" onClick={() => setOpen(false)} disabled={saving}>Cancel</Button>
              <Button onClick={addPicked} disabled={saving || pickedCount === 0} className="gap-1.5">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Add {pickedCount > 0 ? pickedCount : ""}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share this roster</DialogTitle>
            <DialogDescription title="A creator with no sell price is left off a link that shows prices.">
              Cleared creators only. No login, never a cost price.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label className="text-xs">Open for</Label>
              <div className="mt-1.5 flex items-center gap-2">
                <Input type="number" min={1} max={365} value={shareDays}
                       onChange={(e) => setShareDays(e.target.value)} className="w-24" />
                <span className="text-sm text-muted-foreground">days</span>
              </div>
            </div>

            <div>
              <Label className="text-xs">What they see</Label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setShareReveal('with_prices')}
                        className={`rounded-md border p-3 text-left transition-colors ${
                          shareReveal === 'with_prices' ? 'border-foreground/40 bg-muted/50' : 'hover:bg-muted/30'}`}>
                  <span className="text-sm font-medium">Creators and prices</span>
                </button>
                <button type="button" onClick={() => setShareReveal('no_prices')}
                        className={`rounded-md border p-3 text-left transition-colors ${
                          shareReveal === 'no_prices' ? 'border-foreground/40 bg-muted/50' : 'hover:bg-muted/30'}`}>
                  <span className="text-sm font-medium">Creators only</span>
                </button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShareOpen(false)} disabled={shareBusy}>Cancel</Button>
            <Button onClick={mintListLink} disabled={shareBusy}>Create link and copy</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </SuperAdminInterface>
    </AuthGuard>
  )
}
