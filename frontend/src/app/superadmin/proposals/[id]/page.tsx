"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { useBack, useCrumbName } from "@/lib/consoleTrail"
import { SuperadminLayout } from "@/components/layouts/SuperadminLayout"
import { adminProposalApi, AdminProposalDetail, AdminProposalInfluencer } from "@/services/adminProposalMasterApi"
import { toast } from "sonner"
import { PageHead } from "@/components/console/primitives"
import { Dash, Failed, ReadStateRow } from "@/components/console/surfaces"
import { fullName, shortName } from "@/lib/destinations"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import { StandardMetricCard } from "@/components/ui/standard-metric-card"
import { ProposalStatusBadge } from "@/components/proposals/ProposalStatusBadge"
import { formatCurrency, formatCount, formatDate, proposalMotion, chartColorVar, sellFor, costFor } from "@/components/proposals/proposal-utils"
import { motion, useInView } from "motion/react"
import {
  ArrowLeft,
  Send,
  CheckCircle,
  XCircle,
  FileText,
  MessageSquare,
  Plus,
  MoreHorizontal,
  Trash2,
  Clock,
  Coins,
  Lock,
  RotateCcw,
  Users,
  TrendingUp,
  Loader2,
  Star,
  PartyPopper,
  Layers,
} from "lucide-react"
import { ProposalBadge, BADGE_COLORS, type ProposalBadgeColor } from "@/components/proposals/ProposalBadge"
import { SellingMode } from '@/components/superadmin/proposals/SellingMode'
import { ConfirmationPanel } from '@/components/superadmin/proposals/ConfirmationPanel'
import { ReopenProposal } from '@/components/superadmin/proposals/ReopenProposal'
import { SettleAndOpen } from '@/components/superadmin/proposals/SettleAndOpen'
import { AddOnUptake } from '@/components/superadmin/proposals/AddOnUptake'
import { ClientSheetDialog } from '@/components/superadmin/proposals/ClientSheetDialog'
import { ProposalCommercialDialog } from '@/components/superadmin/proposals/ProposalCommercialDialog'
import { proposalToolsApi } from '@/services/proposalToolsApi'

export const dynamic = "force-dynamic"

// =============================================================================
// HELPERS
// =============================================================================

const TIMELINE_ICONS: Record<string, React.ElementType> = {
  created: FileText,
  sent: Send,
  more_requested: MessageSquare,
  more_added: Plus,
  approved: CheckCircle,
  rejected: XCircle,
  reopened: RotateCcw,
}

// Both of these used to read only the `post` price. A roster priced in reels — most of
// them — has nothing under `post`, so the table showed AED 0 and a 0% margin on a proposal
// worth hundreds of thousands. They now price the way the backend totals the proposal.
const getSellPrice = (inf: AdminProposalInfluencer): number => sellFor(inf)
const getCostPrice = (inf: AdminProposalInfluencer): number => costFor(inf)

// =============================================================================
// PAGE COMPONENT
// =============================================================================

export default function ProposalDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [data, setData] = useState<AdminProposalDetail | null>(null)
  useCrumbName(id, data?.proposal?.title || data?.proposal?.campaign_name)
  const back = useBack("/work/proposals")
  const [sheetOpen, setSheetOpen] = useState(false)
  const [commercialOpen, setCommercialOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  /* A read that broke is not a proposal that does not exist, and it is not a roster of
     nobody priced at zero. Tracked so neither claim can be made from a 500. */
  const [failed, setFailed] = useState(false)
  const [sending, setSending] = useState(false)
  /* Taking several creators off at once. A roster arrives as a pasted list and is trimmed
     the same way - one at a time through a row menu turns a twenty-name cut into twenty
     confirmations. Confirmed creators are never selectable: they are booked. */
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [removeOpen, setRemoveOpen] = useState(false)
  const [removing, setRemoving] = useState(false)
  /* Putting our name on a creator for this client. The reason is written here rather than
     picked from a list, because the useful ones are about this brand ("their audience is
     our exact shopper") and no list would have held that. */
  const [recFor, setRecFor] = useState<AdminProposalInfluencer | null>(null)
  const [recNote, setRecNote] = useState("")
  const [recSaving, setRecSaving] = useState(false)
  /* A label on some of the roster, e.g. "Truth and Dare Event" for the creators booked for
     an event on top of the main campaign. The client sees it on the card. */
  const [badgeFor, setBadgeFor] = useState<string[] | null>(null)
  const [badgeLabel, setBadgeLabel] = useState("")
  const [badgeColor, setBadgeColor] = useState<ProposalBadgeColor>("pink")
  const [badgeSaving, setBadgeSaving] = useState(false)
  /* Sub-campaigns: an event inside the client's agreement. Which campaign the roster shows,
     and the dialog that creates one. */
  const [campTab, setCampTab] = useState<string>("all")
  const [subOpen, setSubOpen] = useState(false)
  const [subName, setSubName] = useState("")
  const [subDate, setSubDate] = useState("")
  const [subTarget, setSubTarget] = useState("")
  const [subSaving, setSubSaving] = useState(false)
  const [agrOpen, setAgrOpen] = useState(false)
  const [agrAllowance, setAgrAllowance] = useState("")
  const [agrPeriod, setAgrPeriod] = useState<"month" | "total">("month")
  const [newPropOpen, setNewPropOpen] = useState(false)
  const [newPropTitle, setNewPropTitle] = useState("")
  const [agrSaving, setAgrSaving] = useState(false)

  async function startAgreement() {
    setAgrSaving(true)
    try {
      await adminProposalApi.startAgreement(id, { allowance: Number(agrAllowance), period: agrPeriod })
      toast.success("Agreement started. This proposal now stays open until its allowance is used")
      setAgrOpen(false)
      loadDetail()
    } catch (err: any) {
      toast.error(err.message || "Could not start the agreement")
    } finally {
      setAgrSaving(false)
    }
  }

  async function addAgreementProposal() {
    setAgrSaving(true)
    try {
      const res = await adminProposalApi.addAgreementProposal(id, { title: newPropTitle.trim() })
      toast.success("New proposal added to the agreement")
      setNewPropOpen(false)
      router.push(`/work/proposals/${res.data.id}`)
    } catch (err: any) {
      toast.error(err.message || "Could not add the proposal")
    } finally {
      setAgrSaving(false)
    }
  }

  async function createSub() {
    setSubSaving(true)
    try {
      await adminProposalApi.createSubCampaign(id, { name: subName.trim(), date: subDate || undefined, target: subTarget ? Number(subTarget) : undefined })
      toast.success(`"${subName.trim()}" created inside this campaign`)
      setSubOpen(false); setSubName(""); setSubDate(""); setSubTarget("")
      loadDetail()
    } catch (err: any) {
      toast.error(err.message || "Could not create the sub-campaign")
    } finally {
      setSubSaving(false)
    }
  }

  async function bookFor(ids: string[], subId: string | null) {
    try {
      const res = await adminProposalApi.bookIntoCampaign(id, { influencer_ids: ids, sub_campaign_id: subId })
      toast.success(res.message)
      setPicked(new Set())
      loadDetail()
    } catch (err: any) {
      toast.error(err.message || "Could not change the campaign")
    }
  }

  function openBadge(ids: string[], current?: AdminProposalInfluencer["badge"]) {
    setBadgeFor(ids)
    setBadgeLabel(current?.label || "")
    setBadgeColor(((current?.color as ProposalBadgeColor) || "pink"))
  }

  async function saveBadge(ids: string[], label: string, color: ProposalBadgeColor) {
    setBadgeSaving(true)
    try {
      const res = await adminProposalApi.setBadge(id, { influencer_ids: ids, label: label.trim(), color })
      const n = res.data.updated
      toast.success(label.trim()
        ? `"${label.trim()}" on ${n} creator${n === 1 ? "" : "s"}`
        : `Badge removed from ${n} creator${n === 1 ? "" : "s"}`)
      setBadgeFor(null)
      setPicked(new Set())
      loadDetail()
    } catch (err: any) {
      toast.error(err.message || "Could not save the badge")
    } finally {
      setBadgeSaving(false)
    }
  }

  async function loadDetail() {
    try {
      setLoading(true)
      setFailed(false)
      const detail = await adminProposalApi.getDetail(id)
      setData(detail)
    } catch (err: any) {
      setFailed(true)
      setData(null)
      toast.error(err.message || "Failed to load proposal")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (id) loadDetail()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function handleSend() {
    try {
      setSending(true)
      await adminProposalApi.sendToBrand(id)
      toast.success("Proposal sent to brand")
      loadDetail()
    } catch (err: any) {
      toast.error(err.message || "Failed to send proposal")
    } finally {
      setSending(false)
    }
  }

  async function handleRemoveInfluencer(influencerId: string) {
    try {
      await adminProposalApi.removeInfluencer(id, influencerId)
      toast.success("Influencer removed")
      loadDetail()
    } catch (err: any) {
      toast.error(err.message || "Failed to remove influencer")
    }
  }

  async function saveRecommendation() {
    if (!recFor) return
    setRecSaving(true)
    try {
      await adminProposalApi.setRecommended(id, recFor.id, {
        recommended: true, note: recNote.trim(),
      })
      toast.success(`@${recFor.username || "Creator"} is now recommended to the client`)
      setRecFor(null)
      loadDetail()
    } catch (err: any) {
      toast.error(err.message || "Could not save the recommendation")
    } finally {
      setRecSaving(false)
    }
  }

  async function dropRecommendation(inf: AdminProposalInfluencer) {
    try {
      await adminProposalApi.setRecommended(id, inf.id, { recommended: false })
      toast.success(`@${inf.username || "Creator"} is no longer recommended`)
      loadDetail()
    } catch (err: any) {
      toast.error(err.message || "Could not remove the recommendation")
    }
  }

  async function handleBulkRemove() {
    setRemoving(true)
    try {
      const res = await adminProposalApi.bulkRemoveInfluencers(id, [...picked])
      toast.success(res.message)
      setPicked(new Set())
      setRemoveOpen(false)
      loadDetail()
    } catch (err: any) {
      toast.error(err.message || "Could not remove those creators")
    } finally {
      setRemoving(false)
    }
  }

  function togglePick(rowId: string) {
    setPicked(prev => {
      const next = new Set(prev)
      next.has(rowId) ? next.delete(rowId) : next.add(rowId)
      return next
    })
  }

  if (loading) {
    return (
      <SuperadminLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </SuperadminLayout>
    )
  }

  /* The request broke. "Proposal not found" over a 500 told operators a proposal had been
     deleted, so the whole page says what actually happened and offers the read again. */
  if (failed) {
    return (
      <SuperadminLayout>
        <div className="min-h-[400px]">
          <Failed what="this proposal" onRetry={loadDetail} />
          <Button variant="outline" onClick={back}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Proposals
          </Button>
        </div>
      </SuperadminLayout>
    )
  }

  if (!data) {
    return (
      <SuperadminLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <p className="text-muted-foreground">Proposal not found</p>
          <Button variant="outline" onClick={back}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Proposals
          </Button>
        </div>
      </SuperadminLayout>
    )
  }

  const { proposal, influencers, financials, timeline } = data
  // What we pay, and therefore our margin, is leadership's number. The backend already
  // refuses to send it to anyone else; this leaves the columns out entirely, because a
  // column of dashes where money used to be only invites someone to ask why.
  const showCost = data.scope === "leadership"
  // Sell is the other half of the same rule: talent managers negotiate what we pay and are
  // never shown what we charge. Unknown scope keeps sell, because sell was never the leak.
  const showSell = data.scope !== "talent" && data.scope !== "none"
  const status = proposal.status as string
  const canEdit = status === "draft"
  // A proposal may only be sent to the client once it has cleared internal approval
  // (or the client asked for more). Direct draft→sent is gone - it must run the chain.
  const canSend = status === "internally_approved" || status === "more_requested"
  // Internal-pipeline states are managed in the approval workspace, not here.
  const isInternalStage = ["building", "pending_internal_review", "internal_changes_requested", "internally_approved"].includes(status)
  const showBrandResponse = ["in_review", "more_requested", "client_confirmed", "approved", "rejected"].includes(status)
  const lastTimelineEvent = timeline.length > 0 ? timeline[timeline.length - 1].event : null

  // Confirmed creators are booked - the backend refuses to remove them, so they are not
  // offered. Everyone else on the roster can go.
  const camps = data.campaigns
  // Sub-campaign tabs only while rows are actually booked into one (agreements replaced them).
  const subs = influencers.some(i => i.sub_campaign) ? (camps?.subs ?? []) : []
  const agreement = data.agreement ?? null
  const awaitingBooking = influencers.filter(i => i.awaiting_booking).length
  const rowsShown = campTab === "all" ? influencers
    : campTab === "main" ? influencers.filter(i => !i.sub_campaign)
    : influencers.filter(i => i.sub_campaign?.id === campTab)
  const removable = influencers.filter(i => !i.locked)
  const allPicked = removable.length > 0 && removable.every(i => picked.has(i.id))
  const pickedList = influencers.filter(i => picked.has(i.id))

  // Compute table totals
  const totalSell = showSell ? influencers.reduce((s, i) => s + getSellPrice(i), 0) : 0
  const totalCost = showCost ? influencers.reduce((s, i) => s + getCostPrice(i), 0) : 0

  return (
    <SuperadminLayout>
      <div className="space-y-6">
        {/* ================================================================= */}
        {/* 1. HEADER CARD                                                    */}
        {/* ================================================================= */}
        <Card className="overflow-hidden">
          {proposal.cover_image_url && (
            <div className="h-40 w-full bg-muted">
              <img
                src={proposal.cover_image_url}
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
          )}
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={back}
              >
                <ArrowLeft className="mr-1 h-4 w-4" />
                Back
              </Button>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="min-w-0 flex-1">
                <PageHead
                  title={proposal.title || proposal.campaign_name || fullName("/work/proposals/[id]")}
                  sub={[proposal.campaign_name && `Campaign: ${proposal.campaign_name}`, proposal.user_email && `Brand: ${proposal.user_email}`].filter(Boolean).join(" · ") || undefined}
                  action={
                    <Button
                      size="sm"
                      onClick={() => router.push(`/work/proposals/${id}/approval`)}
                    >
                      Approval workflow
                    </Button>
                  }
                />
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <ProposalStatusBadge status={status} />
                {/* Where the product goes, who visits, and when each post is due. The screen
                    existed with nothing linking to it. Shown for every quote: a paid creator
                    still has a posting deadline. */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push(`/work/proposals/${id}/mechanics`)}
                >
                  {shortName("/work/proposals/[id]/mechanics")}
                </Button>
                {canEdit && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      router.push(`/work/proposals/create?edit=${id}`)
                    }
                  >
                    Edit
                  </Button>
                )}
                {/* Leadership only: the sheet carries cost, and the client sheet is ours to send. */}
                {showCost && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" aria-label="More">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setCommercialOpen(true)}>
                        Commercial: fit to a budget, lock
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setSheetOpen(true)}>
                        Add creators from a client sheet
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => proposalToolsApi.downloadClientSheet(id)
                        .catch((e: Error) => toast.error(e.message))}>
                        Download client sheet
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
                {canSend && (
                  <Button variant="outline" size="sm" disabled={sending} onClick={handleSend}>
                    <Send className="mr-1 h-4 w-4" />
                    {sending ? "Sending..." : "Send to client"}
                  </Button>
                )}
              </div>
            </div>
            {proposal.description && (
              <>
                <Separator className="mt-4" />
                <p className="text-sm text-muted-foreground pt-2">
                  {proposal.description}
                </p>
              </>
            )}
            {proposal.proposal_notes && (
              <p className="text-sm text-muted-foreground mt-1 italic">
                Notes: {proposal.proposal_notes}
              </p>
            )}
          </CardHeader>
        </Card>

        {/* ================================================================= */}
        {/* 2. STATUS TIMELINE                                                */}
        {/* ================================================================= */}
        {timeline.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Status Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative pl-6">
                <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-border" />
                <motion.div
                  variants={proposalMotion.staggerContainer}
                  initial="hidden"
                  animate="visible"
                  className="space-y-6"
                >
                  {timeline.map((event, idx) => {
                    const Icon = TIMELINE_ICONS[event.event] || Clock
                    const isActive = event.event === lastTimelineEvent
                    return (
                      <motion.div key={idx} variants={proposalMotion.staggerItem} className="relative flex gap-4 items-start">
                        <div
                          className={`absolute -left-6 flex h-6 w-6 items-center justify-center rounded-full border-2 bg-background ${
                            isActive
                              ? "border-primary text-primary"
                              : "border-muted-foreground/30 text-muted-foreground"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-sm font-medium capitalize ${
                              isActive ? "text-primary" : "text-foreground"
                            }`}
                          >
                            {event.event.replace(/_/g, " ")}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(event.timestamp)}
                          </p>
                          {event.notes && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {event.notes}
                            </p>
                          )}
                        </div>
                      </motion.div>
                    )
                  })}
                </motion.div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ================================================================= */}
        {/* 3. FINANCIAL SUMMARY                                              */}
        {/* ================================================================= */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Budget and picks</CardTitle>
          </CardHeader>
          <CardContent>
            <motion.div
              variants={proposalMotion.staggerContainer}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {/* Budget, what the client picked, and the margin. "Total Sell / Total Cost"
                  added up every creator on the roster we showed them (White Friday read
                  AED 953,477 on a 58,150 budget), a figure nobody agreed to. */}
              {(() => {
                const pickedCount = financials.picked_count ?? 0
                const rosterCount = financials.roster_count ?? influencers.length
                const cards: Array<{ icon: typeof Coins; label: string; value: string; subtitle?: string }> = []
                cards.push({ icon: Coins, label: "Budget",
                  value: financials.budget == null ? "–" : formatCurrency(financials.budget),
                  subtitle: "the client's" })
                cards.push({ icon: Users, label: "Picked",
                  value: !pickedCount ? "None yet"
                    : (showSell && financials.picked_value != null ? formatCurrency(financials.picked_value) : `${pickedCount}`),
                  subtitle: `${pickedCount} of ${rosterCount} creators` })
                return cards.map((c) => (
                  <motion.div key={c.label} variants={proposalMotion.staggerItem}>
                    <StandardMetricCard icon={c.icon} label={c.label} value={c.value} subtitle={c.subtitle} />
                  </motion.div>
                ))
              })()}
            </motion.div>
          </CardContent>
        </Card>

        {/* ================================================================= */}
        {/* 4. CONFIRMATION — locking it, or the receipt once it is locked     */}
        {/* ================================================================= */}
        <ClientSheetDialog proposalId={id} open={sheetOpen} onOpenChange={setSheetOpen} onAdded={loadDetail} />
        <ProposalCommercialDialog proposalId={id} open={commercialOpen} onOpenChange={setCommercialOpen}
          influencers={influencers} budget={financials.budget ?? null} onChanged={loadDetail} />
        <ConfirmationPanel proposalId={id} />

        {/* The client has said yes and no campaign is open yet: settle what we pay each
            creator, then open it. Renders nothing at any other stage. */}
        <SettleAndOpen proposalId={id} onDone={loadDetail} />

        {/* Partially confirmed: what is booked, what is left of the budget, and the way
            back to the client for the rest. Renders nothing on a proposal that is not. */}
        <ReopenProposal proposalId={id} onDone={loadDetail} />

        {/* Whether they bought the priced add-on, and putting it on or taking it off by
            hand. Renders nothing when the proposal carries no add-on. */}
        <AddOnUptake
          proposalId={id}
          modifier={proposal.price_modifier}
          influencers={influencers}
          onDone={loadDetail}
        />

        {/* ================================================================= */}
        {/* 5. INFLUENCERS TABLE                                              */}
        {/* ================================================================= */}
        <SellingMode proposalId={id} />

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="text-lg">Influencers</CardTitle>
              <CardDescription>
                {influencers.length} influencer{influencers.length !== 1 && "s"} in
                this proposal
                {influencers.length !== removable.length && (
                  <> · {influencers.length - removable.length} confirmed and cannot be removed</>
                )}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
            {!agreement && (
              <Button size="sm" variant="outline" onClick={() => setAgrOpen(true)}>
                <Layers className="mr-1.5 h-4 w-4" />
                Start an agreement
              </Button>
            )}
            {agreement && (
              <Button size="sm" variant="outline" onClick={() => setNewPropOpen(true)}>
                <Plus className="mr-1.5 h-4 w-4" />
                New proposal in agreement
              </Button>
            )}
            {subs.length > 0 && camps?.main && (
              <Button size="sm" variant="outline" onClick={() => setSubOpen(true)}>
                <Plus className="mr-1.5 h-4 w-4" />
                New sub-campaign
              </Button>
            )}
            {picked.size > 0 && subs.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="outline">Book {picked.size} for…</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Confirmed creators stay booked and are offered again</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => bookFor([...picked], null)}>{camps?.main?.name || "Main campaign"}</DropdownMenuItem>
                  {subs.map(sc => (<DropdownMenuItem key={sc.id} onClick={() => bookFor([...picked], sc.id)}>{sc.name}</DropdownMenuItem>))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {/* Only once something is ticked, so the destructive action is never the
                resting state of the header. */}
            {picked.size > 0 && (
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => openBadge([...picked])}>
                  <PartyPopper className="mr-1.5 h-4 w-4 text-pink-500" />
                  Badge {picked.size}
                </Button>
                <Button size="sm" variant="destructive" onClick={() => setRemoveOpen(true)}>
                  <Trash2 className="mr-1.5 h-4 w-4" />
                  Remove {picked.size}
                </Button>
              </div>
            )}
            </div>
          </CardHeader>
          <CardContent>
            {agreement && (
              <div className="mb-4 rounded-lg border bg-muted/30 p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Agreement</div>
                    <div className="truncate text-sm font-semibold">{agreement.name}</div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {agreement.period_label ? `${agreement.period_label}: ` : ""}
                    <b className="text-foreground">{agreement.used} of {agreement.allowance ?? "?"}</b> confirmed
                    {agreement.left != null && <> · {agreement.left} left</>}
                    {awaitingBooking > 0 && <> · <b className="text-amber-600">{awaitingBooking} waiting to be booked</b></>}
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {agreement.proposals.map(p => (
                    <a key={p.id} href={`/work/proposals/${p.id}`}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition ${p.current ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40"}`}>
                      <span className="max-w-[220px] truncate">{p.title}</span>
                      <span className="font-normal opacity-70">{p.confirmed} confirmed · {p.booked} booked</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
            {subs.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {[{ key: "all", label: "Everything", rows: influencers }, { key: "main", label: camps?.main?.name || "Main campaign", rows: influencers.filter(i => !i.sub_campaign) },
                  ...subs.map(sc => ({ key: sc.id, label: sc.name, rows: influencers.filter(i => i.sub_campaign?.id === sc.id) }))].map(t => (
                  <button key={t.key} type="button" onClick={() => setCampTab(t.key)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition ${campTab === t.key ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40"}`}>
                    <span className="max-w-[200px] truncate">{t.label}</span>
                    <span className="font-normal opacity-70">{t.rows.filter(r => r.locked).length} confirmed · {t.rows.length}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]">
                      <Checkbox
                        checked={allPicked}
                        disabled={removable.length === 0}
                        aria-label="Select every creator that can be removed"
                        onCheckedChange={(on: boolean | "indeterminate") =>
                          setPicked(on ? new Set(removable.map(i => i.id)) : new Set())
                        }
                      />
                    </TableHead>
                    <TableHead className="min-w-[180px]">Influencer</TableHead>
                    <TableHead className="text-right">Followers</TableHead>
                    <TableHead className="text-right">Engagement</TableHead>
                    <TableHead>Tier</TableHead>
                    {showSell && <TableHead className="text-right">Sell Price</TableHead>}
                    {showCost && <TableHead className="text-right">Cost Price</TableHead>}
                    {showCost && <TableHead className="text-right">Margin</TableHead>}
                    <TableHead>Selected</TableHead>
                    <TableHead className="min-w-[120px]">Admin Notes</TableHead>
                    <TableHead className="w-[50px]" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {/* `failed` is the page's own flag. The whole page returns the failure
                      above this point, so it is false here by construction, and the prop
                      keeps it that way: nobody can add a read to this table without saying
                      what happens when it breaks. */}
                  <ReadStateRow
                    failed={failed}
                    empty={influencers.length === 0}
                    what="this proposal's roster"
                    onRetry={loadDetail}
                    colSpan={9 + (showCost ? 2 : 0) - (showSell ? 0 : 1)}
                    nothing="No influencers added yet"
                  >
                    {rowsShown.map((inf) => {
                      const sell = showSell ? getSellPrice(inf) : 0
                      const cost = showCost ? getCostPrice(inf) : 0
                      /* No sell price means there is no margin to state, not a margin of
                         nothing. A percentage with no denominator is a made-up figure. */
                      const margin = sell > 0 ? ((sell - cost) / sell) * 100 : null
                      return (
                        <TableRow key={inf.id} data-state={picked.has(inf.id) ? "selected" : undefined}>
                          <TableCell>
                            <Checkbox
                              checked={picked.has(inf.id)}
                              disabled={!!inf.locked}
                              onCheckedChange={() => togglePick(inf.id)}
                              aria-label={`Select ${inf.username || "creator"}`}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarImage
                                  src={inf.profile_image_url || ""}
                                  alt={inf.username || ""}
                                />
                                <AvatarFallback>
                                  {(inf.username || "?")[0].toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col min-w-0">
                                <span className="font-medium text-sm">
                                  {inf.username || "Unknown"}
                                </span>
                                {inf.recommended ? (
                                  <span
                                    title={inf.recommended_note || undefined}
                                    className="mt-0.5 inline-flex w-fit max-w-full items-center gap-1 rounded-full bg-lime-400 px-2 py-0.5 text-[10px] font-bold leading-none text-lime-950"
                                  >
                                    <Star className="size-2.5 shrink-0 fill-current" />
                                    <span className="truncate">
                                      {inf.recommended_note || "Recommended by us"}
                                    </span>
                                  </span>
                                ) : inf.full_name ? (
                                  <span className="text-xs text-muted-foreground">
                                    {inf.full_name}
                                  </span>
                                ) : null}
                                <ProposalBadge badge={inf.badge} className="mt-1 px-2 py-0.5 text-[10px]" />
                                {inf.awaiting_booking && (
                                  <span className="mt-1 w-fit rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                                    Client confirmed · book into campaign
                                  </span>
                                )}
                                {subs.length > 0 && (
                                  <span className="mt-1 w-fit rounded-full border px-2 py-0.5 text-[10px] text-muted-foreground">
                                    {inf.sub_campaign ? (inf.sub_campaign.name || "Sub-campaign") : (camps?.main?.name || "Main campaign")}
                                  </span>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCount(inf.followers_count)}
                          </TableCell>
                          <TableCell className="text-right">
                            {inf.engagement_rate != null
                              ? inf.engagement_rate.toFixed(2) + "%"
                              : "-"}
                          </TableCell>
                          <TableCell>
                            {inf.tier ? (
                              <Badge variant="outline" className="capitalize">
                                {inf.tier}
                              </Badge>
                            ) : (
                              "-"
                            )}
                          </TableCell>
                          {showSell && (
                            <TableCell className="text-right">
                              {formatCurrency(sell)}
                            </TableCell>
                          )}
                          {showCost && (
                            <TableCell className="text-right">
                              {formatCurrency(cost)}
                            </TableCell>
                          )}
                          {showCost && (
                            <TableCell className="text-right">
                              {margin == null
                                ? <Dash reason="unset" what="sell price, so no margin" />
                                : `${margin.toFixed(1)}%`}
                            </TableCell>
                          )}
                          <TableCell>
                            {inf.locked ? (
                              <Badge className="gap-1 bg-emerald-600 hover:bg-emerald-600">
                                <Lock className="h-3 w-3" />
                                Confirmed
                              </Badge>
                            ) : inf.selected_by_user ? (
                              <Badge variant="default">
                                Selected
                              </Badge>
                            ) : (
                              <Badge variant="secondary">Not Selected</Badge>
                            )}
                            {inf.modifier_taken && (
                              <Badge variant="outline" className="ml-1 text-[10px]">
                                + add-on
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {inf.admin_notes || "-"}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {inf.recommended ? (
                                  <>
                                    <DropdownMenuItem onClick={() => { setRecFor(inf); setRecNote(inf.recommended_note || "") }}>
                                      <Star className="mr-2 h-4 w-4 fill-current text-lime-500" />
                                      Edit the reason
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => dropRecommendation(inf)}>
                                      <Star className="mr-2 h-4 w-4" />
                                      Stop recommending
                                    </DropdownMenuItem>
                                  </>
                                ) : (
                                  <DropdownMenuItem onClick={() => { setRecFor(inf); setRecNote("") }}>
                                    <Star className="mr-2 h-4 w-4" />
                                    Recommend to client
                                  </DropdownMenuItem>
                                )}
                                {[...(inf.sub_campaign ? [{ id: null as string | null, name: camps?.main?.name || "Main campaign" }] : []),
                                  ...subs.filter(sc => sc.id !== inf.sub_campaign?.id).map(sc => ({ id: sc.id as string | null, name: sc.name }))].map(t => (
                                  <DropdownMenuItem key={t.id ?? "main"} onClick={() => bookFor([inf.id], t.id)}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    {inf.locked || inf.selected_by_user ? `Also offer for ${t.name}` : `Move to ${t.name}`}
                                  </DropdownMenuItem>
                                ))}
                                <DropdownMenuItem onClick={() => openBadge([inf.id], inf.badge)}>
                                  <PartyPopper className="mr-2 h-4 w-4 text-pink-500" />
                                  {inf.badge ? "Edit the badge" : "Add a badge"}
                                </DropdownMenuItem>
                                {inf.badge && (
                                  <DropdownMenuItem onClick={() => saveBadge([inf.id], "", "pink")}>
                                    <PartyPopper className="mr-2 h-4 w-4" />
                                    Remove the badge
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem
                                  disabled={!!inf.locked}
                                  className="text-destructive focus:text-destructive"
                                  onClick={() => handleRemoveInfluencer(inf.id)}
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  {inf.locked ? "Confirmed - cannot remove" : "Remove"}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </ReadStateRow>
                </TableBody>
                {influencers.length > 0 && (
                  <TableFooter>
                    <TableRow>
                      <TableCell colSpan={5} className="font-medium">
                        Totals
                      </TableCell>
                      {showSell && (
                        <TableCell className="text-right font-medium">
                          {formatCurrency(totalSell)}
                        </TableCell>
                      )}
                      {showCost && (
                        <TableCell className="text-right font-medium">
                          {formatCurrency(totalCost)}
                        </TableCell>
                      )}
                      {showCost && (
                        <TableCell className="text-right font-medium">
                          {totalSell > 0
                            ? (((totalSell - totalCost) / totalSell) * 100).toFixed(1) +
                              "%"
                            : <Dash reason="unset" what="sell pricing on this roster" />}
                        </TableCell>
                      )}
                      <TableCell colSpan={3} />
                    </TableRow>
                  </TableFooter>
                )}
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Removing a batch. A dialog rather than window.confirm because it has something
            to say: which creators the client has already picked, so nobody quietly deletes
            somebody the client is expecting to see. */}
        {/* Recommending one creator to this client. The client reads this line on the card,
            so it is written as we would say it to them, and it is theirs alone — the same
            creator on the next brand's proposal starts blank. */}
        <Dialog open={!!recFor} onOpenChange={(o: boolean) => !recSaving && !o && setRecFor(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Recommend @{recFor?.username || "creator"} to this client</DialogTitle>
              <DialogDescription>
                They move to the front of the client&apos;s wall and wear a green
                &ldquo;Recommended by us&rdquo; badge. Only on this proposal.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-2">
              <Label htmlFor="rec-note">Why, in one line (optional)</Label>
              <Input
                id="rec-note"
                value={recNote}
                maxLength={80}
                autoFocus
                placeholder="Their audience is your exact shopper"
                onChange={e => setRecNote(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !recSaving) saveRecommendation() }}
              />
              <p className="text-xs text-muted-foreground">
                The client sees this. Leave it blank and the badge just says
                &ldquo;Recommended by us&rdquo;. {80 - recNote.length} characters left.
              </p>
            </div>

            <DialogFooter>
              <Button variant="ghost" onClick={() => setRecFor(null)} disabled={recSaving}>
                Cancel
              </Button>
              <Button onClick={saveRecommendation} disabled={recSaving}>
                {recSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {recFor?.recommended ? "Save" : "Recommend"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={agrOpen} onOpenChange={(o: boolean) => !agrSaving && setAgrOpen(o)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Start an agreement</DialogTitle>
              <DialogDescription>
                For a client who buys creators by the month. This proposal becomes the first in the agreement; it stays
                open after each confirmation until the allowance is used, and new proposals (an event, the next brief)
                share the same allowance.
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label htmlFor="agr-n">Creators</Label>
                <Input id="agr-n" type="number" min={1} value={agrAllowance} autoFocus onChange={e => setAgrAllowance(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Per</Label>
                <div className="flex gap-2">
                  {(["month", "total"] as const).map(p => (
                    <Button key={p} type="button" size="sm" variant={agrPeriod === p ? "default" : "outline"} onClick={() => setAgrPeriod(p)}>
                      {p === "month" ? "Month" : "Whole agreement"}
                    </Button>
                  ))}
                </div></div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setAgrOpen(false)} disabled={agrSaving}>Cancel</Button>
              <Button onClick={startAgreement} disabled={agrSaving || !(Number(agrAllowance) > 0)}>
                {agrSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Start
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={newPropOpen} onOpenChange={(o: boolean) => !agrSaving && setNewPropOpen(o)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New proposal in this agreement</DialogTitle>
              <DialogDescription>
                Same client, deal and product. It starts as a draft with no creators; whatever the client confirms on it
                counts against the same allowance, and its campaign sits under the agreement&apos;s main campaign.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-1.5"><Label htmlFor="np-title">Title</Label>
              <Input id="np-title" value={newPropTitle} maxLength={200} autoFocus placeholder="Truth & Dare Night · 29 Nov" onChange={e => setNewPropTitle(e.target.value)} /></div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setNewPropOpen(false)} disabled={agrSaving}>Cancel</Button>
              <Button onClick={addAgreementProposal} disabled={agrSaving || !newPropTitle.trim()}>
                {agrSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={subOpen} onOpenChange={(o: boolean) => !subSaving && setSubOpen(o)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New sub-campaign</DialogTitle>
              <DialogDescription>
                Inside {camps?.main?.name || "this campaign"}, e.g. an event night. It shares the agreement&apos;s slots, and
                the client sees it as its own tab on the proposal and on their campaigns page.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5"><Label htmlFor="sub-name">Name</Label>
                <Input id="sub-name" value={subName} maxLength={120} autoFocus placeholder="Truth & Dare Night · 29 Nov" onChange={e => setSubName(e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label htmlFor="sub-date">Date</Label><Input id="sub-date" type="date" value={subDate} onChange={e => setSubDate(e.target.value)} /></div>
                <div className="space-y-1.5"><Label htmlFor="sub-target">Creators</Label><Input id="sub-target" type="number" min={1} value={subTarget} onChange={e => setSubTarget(e.target.value)} /></div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setSubOpen(false)} disabled={subSaving}>Cancel</Button>
              <Button onClick={createSub} disabled={subSaving || !subName.trim()}>
                {subSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={!!badgeFor} onOpenChange={(o: boolean) => !badgeSaving && !o && setBadgeFor(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                Badge {badgeFor?.length ?? 0} creator{badgeFor?.length === 1 ? "" : "s"}
              </DialogTitle>
              <DialogDescription>
                A label on their card, e.g. what they are booked for. The client sees it.
                Only on this proposal.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="badge-label">Label</Label>
                <Input
                  id="badge-label"
                  value={badgeLabel}
                  maxLength={40}
                  autoFocus
                  placeholder="Truth and Dare Event"
                  onChange={e => setBadgeLabel(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter" && !badgeSaving && badgeFor) saveBadge(badgeFor, badgeLabel, badgeColor)
                  }}
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {BADGE_COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setBadgeColor(c)}
                    className={`rounded-full p-0.5 ring-2 ${badgeColor === c ? "ring-foreground" : "ring-transparent"}`}
                    aria-label={c}
                  >
                    <ProposalBadge badge={{ label: badgeLabel.trim() || "Label", color: c }} />
                  </button>
                ))}
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setBadgeFor(null)} disabled={badgeSaving}>
                Cancel
              </Button>
              <Button
                onClick={() => badgeFor && saveBadge(badgeFor, badgeLabel, badgeColor)}
                disabled={badgeSaving || !badgeLabel.trim()}
              >
                {badgeSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={removeOpen} onOpenChange={(o: boolean) => !removing && setRemoveOpen(o)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                Remove {picked.size} creator{picked.size === 1 ? "" : "s"}?
              </DialogTitle>
              <DialogDescription asChild>
                <div className="space-y-3 text-sm">
                  <p>They come off this proposal. This cannot be undone.</p>
                  {pickedList.some(i => i.selected_by_user) && (
                    <p className="rounded-md bg-amber-500/10 p-2.5 text-amber-700 dark:text-amber-400">
                      The client has already picked{" "}
                      {pickedList.filter(i => i.selected_by_user).map(i => "@" + i.username).join(", ")}
                      {". "}Tell them, or they will look for them.
                    </p>
                  )}
                </div>
              </DialogDescription>
            </DialogHeader>

            <div className="max-h-56 overflow-auto rounded-md border">
              {pickedList.map(i => (
                <div key={i.id} className="flex items-center gap-2.5 border-b p-2.5 text-sm last:border-b-0">
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={i.profile_image_url || ""} alt={i.username || ""} />
                    <AvatarFallback>{(i.username || "?")[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <span className="flex-1 truncate">{i.username}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {formatCurrency(getSellPrice(i))}
                  </span>
                </div>
              ))}
            </div>

            <DialogFooter>
              <Button variant="ghost" onClick={() => setRemoveOpen(false)} disabled={removing}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleBulkRemove} disabled={removing}>
                {removing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Remove {picked.size}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ================================================================= */}
        {/* 5. BRAND RESPONSE SECTION                                         */}
        {/* ================================================================= */}
        {showBrandResponse && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Brand Response</CardTitle>
              <CardDescription>
                Feedback and notes from the brand
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {proposal.brand_notes && (
                <div>
                  <p className="text-sm font-medium mb-1">Brand Notes</p>
                  <p className="text-sm text-muted-foreground rounded-md bg-muted p-3">
                    {proposal.brand_notes}
                  </p>
                </div>
              )}
              {proposal.request_more_notes && (
                <div>
                  <p className="text-sm font-medium mb-1">
                    Request More Notes
                  </p>
                  <p className="text-sm text-muted-foreground rounded-md bg-muted p-3">
                    {proposal.request_more_notes}
                  </p>
                </div>
              )}
              {!proposal.brand_notes && !proposal.request_more_notes && (
                <p className="text-sm text-muted-foreground">
                  No brand feedback yet.
                </p>
              )}
              {status === "more_requested" && (
                <>
                  <Separator />
                  <Button
                    onClick={() =>
                      router.push(
                        `/work/proposals/create?addMore=${id}`
                      )
                    }
                  >
                    <Plus className="mr-1 h-4 w-4" />
                    Add More Influencers
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </SuperadminLayout>
  )
}
