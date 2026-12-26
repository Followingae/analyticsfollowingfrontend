"use client"

import { useCallback, useEffect, useState } from "react"
import { useAdminAccess } from "@/hooks/useAdminAccess"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import {
  Check, X, Loader2, BarChart3, Instagram, Film, ImageIcon, Camera, Layers,
  Gift, Coins, QrCode, CheckCircle2, Clock, Sparkles, ExternalLink, BadgeCheck, Bot, Pencil,
  Mail, Phone, MessageCircle, Lock, MapPin, Copy, Download,
} from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FirstPartyAudienceAnalytics } from "@/components/analytics/FirstPartyAudienceAnalytics"
import { API_CONFIG, getAuthHeaders } from "@/config/api"
import { fetchWithAuth } from "@/utils/apiInterceptor"
import { toast } from "sonner"
import { inflinkCampaignsApi } from "@/services/faAdminApi"
import { OfferSlotsDialog } from "@/components/visits/OfferSlotsDialog"
import { CreatorMessagesSheet } from "./CreatorMessagesSheet"
import { VisitReleaseSection, type VisitState, type CancellationRecord } from "./VisitReleaseSection"
import type { SlotBookings, VisitSchedule } from "@/services/merchantApi"

type CampaignType = "cashback" | "paid_deal" | "barter"

// Direct-to-R2 upload via presigned PUT. Uses XHR (not fetch) so we get real
// upload progress and a hard timeout — the file streams straight to R2, bypassing
// the API/nginx/Cloudflare body-size limits that make large reels hang forever.
function xhrPutToR2(
  url: string,
  file: File,
  contentType: string,
  onProgress: (pct: number) => void,
  timeoutMs = 30 * 60 * 1000, // 30 min ceiling for very large videos on slow uplinks
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("PUT", url)
    // Content-Type MUST match what the presigned URL was signed with, and no other
    // headers (no Authorization) — the signature is in the query string.
    xhr.setRequestHeader("Content-Type", contentType)
    xhr.timeout = timeoutMs
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`Upload failed (${xhr.status})`))
    xhr.onerror = () => reject(new Error("Network error during upload"))
    xhr.ontimeout = () => reject(new Error("Upload timed out. The file may be too large, or the connection dropped."))
    xhr.send(file)
  })
}

// Compact number for the Apify snapshot tiles (283710 -> "283.7K").
const fmtCompact = (n?: number | null): string => {
  if (n == null) return "—"
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

// First-party Instagram vs AI/Apify-estimated analytics envelope, served per
// participant by GET /fa-progress (member.analytics). When has_first_party is
// false the demographics/insights are null — we never fabricate them.
export interface CreatorAnalyticsBundle {
  analytics_source?: "instagram_first_party" | "ai_estimated"
  has_first_party?: boolean
  demographics?: {
    gender_distribution?: Record<string, number> | null
    age_distribution?: Record<string, number> | null
    location_distribution?: Record<string, number> | null
    sample_size?: number | null
    confidence_score?: number | null
    analysis_method?: string | null
  } | null
  insights?: {
    reach?: number | null
    impressions?: number | null
    profile_views?: number | null
    accounts_engaged?: number | null
    total_interactions?: number | null
    period?: string | null
  } | null
  fetched_at?: string | null
}

// Loose shape — mirrors the participant object from /fa-progress.
export interface ParticipantLike {
  participant_id: string
  member_id: string | null
  is_offline?: boolean
  status: string
  source: "curated" | "applied"
  via?: "inflink" | null
  asked_price_aed?: number | null
  price_accepted?: boolean | null
  paid_at?: string | null
  application_mode?: "receipt" | "intent" | null
  receipt?: { merchant?: string | null; amount?: number | null; date?: string | null; image_url?: string | null; status?: string | null } | null
  member: {
    full_name?: string; instagram_username?: string; avatar_url?: string; tier?: string
    followers_count?: number; engagement_rate?: number | null; posts_count?: number; analytics_pending?: boolean
    bio?: string | null; content_niche?: string[] | null
    // Following-staff only. Backend returns null for brand users and for offline
    // (team-suggested) creators, who have no app account.
    contact?: { email?: string | null; phone?: string | null } | null
    // First-party (Instagram Graph) vs AI/Apify-estimated analytics envelope.
    analytics?: CreatorAnalyticsBundle | null
  }
  lifecycle: { invited_at?: string | null; brand_approved_at?: string | null; creator_accepted_at?: string | null; joined_at?: string | null; completed_at?: string | null }
  cashback: { scan_count: number; total_transaction_amount: number; total_cashback_amount: number }
  paid_deal: { payout_cents: number | null }
  barter: { items: any }
  deliverables: { pending: number; submitted: number; verified: number }
  /** Only present on a brand_ships campaign. The server omits it entirely otherwise, so
   *  `participant.shipping &&` is the whole gate - no mode check is needed here. */
  shipping?: {
    given: boolean
    stage: "awaiting_address" | "ready" | "dispatched" | "received"
    address_line?: string | null
    address_city?: string | null
    address_country?: string | null
    address_phone?: string | null
    contact_email?: string | null
    address_maps_url?: string | null
    address_at?: string | null
    dispatched_at?: string | null
    dispatch_ref?: string | null
    dispatch_courier?: string | null
    received_at?: string | null
  } | null
}

const SHIP_LABEL: Record<string, string> = {
  awaiting_address: "Waiting on their address",
  ready: "Ready to send",
  dispatched: "On its way",
  received: "Delivered",
}

interface Deliverable {
  id: string
  type: string
  quantity: number
  status: "pending" | "submitted" | "verified" | "rejected" | string
  // Two-stage flow: content review (content_status) → proof of posting (status).
  content_status?: "pending" | "submitted" | "approved" | "revision_requested" | string | null
  content_url?: string | null
  content_urls?: string[] | null
  revision_count?: number | null
  revision_limit?: number | null
  rejection_reason?: string | null
  proof_url: string | null
  submitted_at: string | null
  verified_at: string | null
  deadline: string | null
  cashback_linked: number | null
}

const fmtCount = (n?: number | null) =>
  n == null ? "—" : n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `${(n / 1_000).toFixed(1)}K` : String(n)
const fmtAED = (a: number) => `⃃${a.toLocaleString("en-AE", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
const fmtDate = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "—")

const DTYPE: Record<string, { icon: typeof Film; label: string }> = {
  reel: { icon: Film, label: "Reel" },
  video: { icon: Film, label: "Video" },
  story: { icon: Camera, label: "Story" },
  post: { icon: ImageIcon, label: "Post" },
  carousel: { icon: Layers, label: "Carousel" },
}
const dtypeMeta = (t: string) => DTYPE[t] ?? { icon: ImageIcon, label: t.charAt(0).toUpperCase() + t.slice(1) }

// Real submitted-proof rendering: detect media kind from the URL so we can inline
// the actual image/video the creator uploaded (R2/CDN), with a link fallback.
const isImageProof = (u: string) => /\.(jpe?g|png|webp|gif|heic|heif|avif)(\?|#|$)/i.test(u)
const isVideoProof = (u: string) => /\.(mp4|mov|webm|m4v)(\?|#|$)/i.test(u)

// Deterministic gradient — only a loading backdrop behind the real proof image.
function gradientFor(seed: string): string {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 360
  return `linear-gradient(135deg, hsl(${h} 70% 62%), hsl(${(h + 38) % 360} 72% 48%))`
}

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  campaignId: string
  campaignType: CampaignType
  participant: ParticipantLike | null
  onChanged?: () => void
  /** The campaign's visit times. With set times, approving asks which ones to offer. */
  visitSchedule?: VisitSchedule | null
  slotBookings?: SlotBookings | null
  /** Unread messages from this creator, for the dot on the Message button. */
  unreadMessages?: number
  /** Open straight onto the messages (the bell links here). */
  openMessages?: boolean
  onMessagesRead?: () => void
}

/** Messaging is open to app creators once the brand has approved them onto the campaign. */
const MESSAGE_STATUSES = new Set(["accepted", "active", "completed"])

export function ParticipantDetailSheet({ open, onOpenChange, campaignId, campaignType, participant, onChanged, visitSchedule, slotBookings, unreadMessages = 0, openMessages, onMessagesRead }: Props) {
  const [messagesOpen, setMessagesOpen] = useState(false)
  useEffect(() => { if (open && openMessages) setMessagesOpen(true) }, [open, openMessages, participant?.participant_id])
  const canMessage = !!participant?.member_id && !participant?.is_offline && MESSAGE_STATUSES.has(participant?.status ?? "")
  const slotsMode = visitSchedule?.mode === 'slots'
  const [offerOpen, setOfferOpen] = useState(false)
  const [deliverables, setDeliverables] = useState<Deliverable[]>([])
  const [loadingDel, setLoadingDel] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [courier, setCourier] = useState("")
  const [trackingRef, setTrackingRef] = useState("")

  /* Marking a parcel sent, and marking it arrived.
   *
   * Both refuse server-side before there is an address to have sent it to, so a mis-click
   * here reads back as a refusal rather than as a dispatch that never happened. */
  const shipAction = useCallback(async (
    what: "dispatch" | "received", body?: Record<string, string>,
  ) => {
    if (!participant) return
    setBusy(what)
    try {
      const res = await fetchWithAuth(
        `${API_CONFIG.BASE_URL}/api/v1/campaigns/${campaignId}/participants/${participant.participant_id}/${what}`,
        {
          method: "POST",
          headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
          body: JSON.stringify(body ?? {}),
        },
      )
      if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.detail || await res.text())
      toast.success(what === "dispatch" ? "Marked dispatched, the creator has been told" : "Marked delivered")
      setCourier(""); setTrackingRef("")
      onChanged?.()
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(null)
    }
  }, [participant, campaignId, onChanged])

  const markDispatched = useCallback(
    () => shipAction("dispatch", { courier, reference: trackingRef }), [shipAction, courier, trackingRef])
  const markReceived = useCallback(() => shipAction("received"), [shipAction])
  const [rejectReason, setRejectReason] = useState("")
  const [analyticsOpen, setAnalyticsOpen] = useState(false)
  // Unique coupon code assigned to this participant (team-suggested / member).
  const [couponCode, setCouponCode] = useState<string | null>(null)
  // In person: the visit from the creator's record. Cancellation record: staff only.
  const [visit, setVisit] = useState<VisitState | null>(null)
  const [cancellation, setCancellation] = useState<CancellationRecord | null>(null)
  // Offline content upload (talent manager / superadmin on behalf of the creator).
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const [uploadPct, setUploadPct] = useState<number | null>(null)

  const username = participant?.member.instagram_username
  // Show analytics for offline/team-suggested creators too — the "Our Analytics"
  // (Apify snapshot) tab renders from their matched public-profile data, so there's
  // no reason to hide it anymore. First-party stays gated behind actual OAuth.
  const canShowAnalytics = !!username
  const analytics = participant?.member.analytics
  const hasFirstParty = !!analytics?.has_first_party
  // A "direct Instagram signup" is a first-party-connected creator whose analytics
  // bundle resolves to Instagram Graph (not AI/Apify). For these we have no
  // meaningful "Our Analytics" (AI/Apify) data, so we hide that tab and show only
  // the authoritative first-party Instagram view.
  const isDirectInstagram = hasFirstParty && analytics?.analytics_source === "instagram_first_party"
  const showOurAnalytics = !isDirectInstagram

  const loadDeliverables = useCallback(async () => {
    if (!participant) return
    setLoadingDel(true)
    try {
      const res = await fetchWithAuth(
        `${API_CONFIG.BASE_URL}/api/v1/campaigns/${campaignId}/participants/${participant.participant_id}/deliverables`,
        { headers: getAuthHeaders() }
      )
      if (!res.ok) throw new Error(await res.text())
      const body = await res.json()
      setDeliverables(body?.data?.deliverables ?? [])
      setCouponCode(body?.data?.coupon_code ?? null)
      setVisit(body?.data?.visit ?? null)
      setCancellation(body?.data?.cancellation ?? null)
    } catch {
      setDeliverables([])
      setCouponCode(null)
      setVisit(null)
      setCancellation(null)
    } finally {
      setLoadingDel(false)
    }
  }, [campaignId, participant])

  // Upload deliverable content on behalf of an offline / team-suggested creator
  // (they're not in the app). Flows into the same brand approve-content review.
  // Shared presigned direct-to-R2 upload for offline/team-suggested deliverables.
  // kind="content" -> stage 1 (brand review); kind="proof" -> stage 2 (proof of
  // posting, submitted on the creator's behalf → Following team verifies).
  const runPresignedUpload = async (d: Deliverable, files: File[], kind: "content" | "proof") => {
    if (!participant || files.length === 0) return
    const base = `${API_CONFIG.BASE_URL}/api/v1/admin/fa/campaigns/${campaignId}/participants/${participant.participant_id}/deliverables/${d.id}`
    setUploadingId(d.id)
    setUploadPct(0)
    try {
      // 1. Ask the API for one presigned R2 PUT URL per file (tiny JSON request).
      const urlRes = await fetchWithAuth(`${base}/${kind}-upload-urls`, {
        method: "POST",
        headers: { ...getAuthHeaders() },
        body: JSON.stringify({ files: files.map((f) => ({ content_type: f.type || "application/octet-stream" })) }),
      })
      if (!urlRes.ok) {
        let msg = ""; try { msg = (await urlRes.json())?.detail } catch { msg = await urlRes.text() }
        throw new Error(msg || "Could not start upload")
      }
      const uploads = ((await urlRes.json())?.data?.uploads ?? []) as { put_url: string; key: string; content_type: string }[]
      if (uploads.length !== files.length) throw new Error("Upload URL mismatch")

      // 2. Stream each file DIRECTLY to R2 (bypasses the proxy body limits) with progress.
      const keys: string[] = []
      for (let i = 0; i < files.length; i++) {
        const u = uploads[i]
        await xhrPutToR2(u.put_url, files[i], u.content_type, (pct) => {
          setUploadPct(Math.round(((i + pct / 100) / files.length) * 100))
        })
        keys.push(u.key)
      }

      // 3. Confirm — the API verifies the objects landed and advances the stage.
      const confRes = await fetchWithAuth(`${base}/${kind}-confirm`, {
        method: "POST",
        headers: { ...getAuthHeaders() },
        body: JSON.stringify({ keys }),
      })
      if (!confRes.ok) {
        let msg = ""; try { msg = (await confRes.json())?.detail } catch { msg = await confRes.text() }
        throw new Error(msg || "Upload confirm failed")
      }

      toast.success(kind === "proof"
        ? "Proof of posting submitted, sent to the Following team to verify"
        : "Content uploaded, sent to the brand for approval")
      await loadDeliverables()
      onChanged?.()
    } catch (e: any) {
      toast.error(e.message || (kind === "proof" ? "Could not submit proof" : "Could not upload content"))
    } finally {
      setUploadingId(null)
      setUploadPct(null)
    }
  }

  const uploadOfflineContent = (d: Deliverable, files: File[]) => runPresignedUpload(d, files, "content")
  const uploadOfflineProof = (d: Deliverable, files: File[]) => runPresignedUpload(d, files, "proof")

  // Remove team-suggested content while it's still awaiting the brand's decision —
  // reverts to 'pending' so the team can upload a replacement.
  const removeOfflineContent = async (d: Deliverable) => {
    if (!participant) return
    setUploadingId(d.id)
    try {
      const res = await fetchWithAuth(
        `${API_CONFIG.BASE_URL}/api/v1/admin/fa/campaigns/${campaignId}/participants/${participant.participant_id}/deliverables/${d.id}/content-remove`,
        { method: "POST", headers: { ...getAuthHeaders() } }
      )
      if (!res.ok) { let m = ""; try { m = (await res.json())?.detail } catch { m = await res.text() }; throw new Error(m || "Could not remove content") }
      toast.success("Content removed, you can upload a replacement")
      await loadDeliverables()
      onChanged?.()
    } catch (e: any) {
      toast.error(e.message || "Could not remove content")
    } finally {
      setUploadingId(null)
    }
  }

  useEffect(() => { if (open && participant) loadDeliverables() }, [open, participant, loadDeliverables])

  /** `offeredSlotIds`: with set visit times, the one to three times offered to the creator. */
  const participantAction = async (action: "approve" | "reject", reason?: string, offeredSlotIds?: string[]): Promise<boolean> => {
    if (!participant) return false
    setBusy(action)
    try {
      const res = await fetchWithAuth(
        `${API_CONFIG.BASE_URL}/api/v1/campaigns/${campaignId}/participants/${participant.participant_id}/${action}`,
        action === "reject"
          ? { method: "POST", headers: { ...getAuthHeaders(), "Content-Type": "application/json" }, body: JSON.stringify({ reason: reason || null }) }
          : offeredSlotIds
            ? { method: "POST", headers: { ...getAuthHeaders(), "Content-Type": "application/json" }, body: JSON.stringify({ offered_slot_ids: offeredSlotIds }) }
            : { method: "POST", headers: getAuthHeaders() }
      )
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.detail || "")
      toast.success(action === "approve" ? "Approved, the creator has been notified" : "Rejected")
      onChanged?.()
      onOpenChange(false)
      return true
    } catch (e: any) {
      toast.error(e.message || `${action} failed`)
      return false
    } finally {
      setBusy(null)
    }
  }

  // Superadmin override: enrol a creator the brand rejected by accident. Hits the
  // force-approve endpoint (approved-by-Following), which runs the same enrolment
  // side-effects as a normal approval and clears the rejection everywhere.
  const forceApprove = async () => {
    if (!participant) return
    setBusy("approve")
    try {
      const res = await fetchWithAuth(
        `${API_CONFIG.BASE_URL}/api/v1/campaigns/${campaignId}/participants/${participant.participant_id}/force-approve`,
        { method: "POST", headers: getAuthHeaders() }
      )
      if (!res.ok) {
        let msg = ""
        try { msg = (await res.json())?.detail } catch { msg = await res.text() }
        throw new Error(msg || "Enrol failed")
      }
      toast.success("Enrolled by Following, the creator has been notified")
      onChanged?.()
      onOpenChange(false)
    } catch (e: any) {
      toast.error(e.message || "Could not enrol")
    } finally {
      setBusy(null)
    }
  }

  // Applied on Inflink: the founder lets their own price stand, and records the payment. No money moves here.
  const inflinkMoney = async (action: "accept-price" | "paid") => {
    if (!participant) return
    setBusy(action)
    try {
      const res = await inflinkCampaignsApi.act(participant.participant_id, action)
      if (!res?.success) throw new Error(typeof res?.detail === "string" ? res.detail : "")
      toast.success(action === "paid" ? "Marked as paid" : "Price accepted. The brand can approve them now")
      onChanged?.()
      onOpenChange(false)
    } catch (e) {
      toast.error((e as Error).message || "That did not go through")
    } finally {
      setBusy(null)
    }
  }

  // Superadmin: (re)send the "you're approved" push + email + WhatsApp to an already
  // enrolled app creator (e.g. if the approval message didn't fire).
  const resendApproval = async () => {
    if (!participant) return
    setBusy("resend")
    try {
      const res = await fetchWithAuth(
        `${API_CONFIG.BASE_URL}/api/v1/campaigns/${campaignId}/participants/${participant.participant_id}/resend-approval-notification`,
        { method: "POST", headers: getAuthHeaders() }
      )
      if (!res.ok) {
        let msg = ""
        try { msg = (await res.json())?.detail } catch { msg = await res.text() }
        throw new Error(msg || "Resend failed")
      }
      const body = await res.json().catch(() => ({}))
      toast.success(body?.data?.sent === false
        ? "No app account or phone on file, so there is nothing to send"
        : "Approval notification sent (push + email + WhatsApp)")
    } catch (e: any) {
      toast.error(e.message || "Could not resend")
    } finally {
      setBusy(null)
    }
  }

  // Brand-side content review ONLY (stage 1): approve-content lets the creator
  // post; request-edit asks for bounded revisions. The proof-of-posting stage
  // (verify/reject) is owned by the Following team — the brand confirm endpoint
  // now 403s, so it is never called here and shows a read-only status instead.
  const deliverableAction = async (
    d: Deliverable,
    action: "approve-content" | "request-edit",
    note?: string,
  ) => {
    setBusy(d.id + action)
    try {
      const path = `/api/v1/campaigns/${campaignId}/deliverables/${d.id}/${action}`
      const res = await fetchWithAuth(
        `${API_CONFIG.BASE_URL}${path}`,
        action === "request-edit"
          ? { method: "POST", headers: { ...getAuthHeaders(), "Content-Type": "application/json" }, body: JSON.stringify({ note: note || null }) }
          : { method: "POST", headers: getAuthHeaders() }
      )
      if (!res.ok) {
        let msg = ""
        try { msg = (await res.json())?.detail } catch { msg = await res.text() }
        throw new Error(msg || "Action failed")
      }
      const okMsg: Record<string, string> = {
        "approve-content": "Content approved, the creator can post now",
        "request-edit": "Edit requested",
      }
      toast.success(okMsg[action])
      await loadDeliverables()
      onChanged?.()
    } catch (e: any) {
      toast.error(e.message || "Could not update submission")
    } finally {
      setBusy(null)
    }
  }

  const barterItems: any[] = Array.isArray(participant?.barter?.items) ? participant!.barter.items : []
  // Scoped agency managers (account/talent) curate + view; approve/reject is the
  // brand's (or Following team's) decision, so hide those actions from them.
  const { isStaff, isFullAccessStaff, isSuperAdmin, canExport: isLeader } = useAdminAccess()
  const canDecide = !(isStaff && !isFullAccessStaff)
  const isPending = participant?.status === "pending_brand_approval"
  const isBrandRejected = participant?.status === "brand_rejected"

  const submittedCount = deliverables.filter((d) => d.status === "submitted" || d.content_status === "submitted").length
  const verifiedCount = deliverables.filter((d) => d.status === "verified").length

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        {/* The whole sheet scrolls as one: the header carries many actions and can be taller than a laptop screen. */}
        <SheetContent side="right" className="w-full sm:max-w-xl p-0 flex flex-col gap-0 h-dvh overflow-y-auto overscroll-contain">
          {participant && (
            <>
              {/* Header */}
              <SheetHeader className="shrink-0 px-6 pt-6 pb-4 border-b space-y-0 text-left">
                <div className="flex items-start gap-3">
                  <Avatar className="h-14 w-14 ring-2 ring-border">
                    <AvatarImage src={participant.member.avatar_url} />
                    <AvatarFallback>{(username?.[0] ?? "?").toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <SheetTitle className="text-lg leading-tight truncate">
                      @{username ?? "—"}
                    </SheetTitle>
                    <SheetDescription className="truncate">
                      {participant.member.full_name || "Creator"}
                    </SheetDescription>
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      {participant.member.tier && (
                        <Badge variant="outline" className="text-[10px] uppercase">{participant.member.tier}</Badge>
                      )}
                      {participant.member.analytics_pending ? (
                        <Badge variant="secondary" className="text-[10px] inline-flex items-center gap-1">
                          <Loader2 className="h-2.5 w-2.5 animate-spin" /> Analyzing…
                        </Badge>
                      ) : (
                        <>
                          <Badge variant="secondary" className="text-[10px] tabular-nums">
                            {fmtCount(participant.member.followers_count)} followers
                          </Badge>
                          {participant.member.engagement_rate != null && (
                            <Badge variant="secondary" className="text-[10px] tabular-nums">
                              {participant.member.engagement_rate.toFixed(1)}% eng.
                            </Badge>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action bar */}
                <div className="flex flex-wrap items-center gap-2 mt-4">
                  {canMessage && (
                    <Button size="sm" variant="outline" onClick={() => setMessagesOpen(true)} className="relative gap-1.5">
                      <MessageCircle className="h-3.5 w-3.5" /> Message
                      {unreadMessages > 0 && (
                        <span className="ml-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-semibold tabular-nums text-background">
                          {unreadMessages}
                        </span>
                      )}
                    </Button>
                  )}
                  {canShowAnalytics && (
                    <Button size="sm" variant="default" onClick={() => setAnalyticsOpen(true)} className="gap-1.5">
                      <BarChart3 className="h-3.5 w-3.5" /> View full analytics
                    </Button>
                  )}
                  {username && (
                    <Button size="sm" variant="outline" asChild className="gap-1.5">
                      <a href={`https://instagram.com/${username}`} target="_blank" rel="noreferrer">
                        <Instagram className="h-3.5 w-3.5" /> Instagram <ExternalLink className="h-3 w-3 opacity-60" />
                      </a>
                    </Button>
                  )}
                </div>

                {/* Creator contact. Internal only: the backend returns `contact` solely to
                    Following staff, never to brand users. Team-suggested (offline) creators
                    have no app account, so there is nothing on file. */}
                {(participant.member.contact || isStaff || isSuperAdmin) && (
                  <div className="mt-3 rounded-lg border bg-muted/30 p-3">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <Lock className="h-3 w-3" />Creator contact · internal only
                    </div>
                    {participant.member.contact ? (
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {participant.member.contact.email && (
                          <Button size="sm" variant="outline" asChild className="gap-1.5">
                            <a href={`mailto:${participant.member.contact.email}`}>
                              <Mail className="h-3.5 w-3.5" />{participant.member.contact.email}
                            </a>
                          </Button>
                        )}
                        {participant.member.contact.phone && (
                          <>
                            <Button size="sm" variant="outline" asChild className="gap-1.5">
                              <a href={`tel:${participant.member.contact.phone}`}>
                                <Phone className="h-3.5 w-3.5" />{participant.member.contact.phone}
                              </a>
                            </Button>
                            <Button size="sm" variant="outline" asChild className="gap-1.5">
                              <a href={`https://wa.me/${participant.member.contact.phone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer">
                                <MessageCircle className="h-3.5 w-3.5" />WhatsApp
                              </a>
                            </Button>
                          </>
                        )}
                        {!participant.member.contact.email && !participant.member.contact.phone && (
                          <span className="text-xs text-muted-foreground">No email or mobile on file for this creator.</span>
                        )}
                      </div>
                    ) : (
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        Team-suggested creator, not on the Following app. No email or mobile on file.
                      </p>
                    )}
                  </div>
                )}

                {isSuperAdmin && participant.via === "inflink" && campaignType === "paid_deal" && (() => {
                  const waiting = !!participant.asked_price_aed && !participant.price_accepted
                  const on = MESSAGE_STATUSES.has(participant.status)
                  if (!participant.asked_price_aed && !on) return null
                  return (
                    <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border p-3">
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <Lock className="h-3 w-3" />Fee · internal only
                        </p>
                        <p className="mt-1 text-sm font-medium">
                          {participant.asked_price_aed
                            ? `${waiting ? "Asks for" : "Agreed at"} AED ${participant.asked_price_aed.toLocaleString()}`
                            : "The campaign's own fee"}
                        </p>
                      </div>
                      {waiting && participant.status === "pending_brand_approval" ? (
                        <Button size="sm" disabled={busy === "accept-price"} onClick={() => inflinkMoney("accept-price")}>Accept price</Button>
                      ) : on ? (
                        participant.paid_at
                          ? <Badge variant="secondary">Paid</Badge>
                          : <Button size="sm" variant="outline" disabled={busy === "paid"} onClick={() => inflinkMoney("paid")}>Mark as paid</Button>
                      ) : null}
                    </div>
                  )
                })()}

                {/* Where the parcel goes, on a campaign the brand posts itself.
                    Rendered only when the server sent a shipping block, which it does only
                    for fulfilment_mode 'brand_ships'. On a coupon or dine-in campaign
                    nothing is posted and a home address is data nobody needs to see. */}
                {participant.shipping && (
                  <div className="mt-4 rounded-lg border p-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Delivery
                      </p>
                      <Badge variant={participant.shipping.stage === "awaiting_address" ? "outline" : "secondary"}
                             className="text-[10.5px]">
                        {SHIP_LABEL[participant.shipping.stage] ?? participant.shipping.stage}
                      </Badge>
                    </div>

                    {!participant.shipping.given ? (
                      <p className="mt-2 text-xs text-muted-foreground">
                        We have asked {participant.member?.full_name || "this creator"} for their
                        address. Nothing can be sent until they give it.
                      </p>
                    ) : (
                      <>
                        <p className="mt-2 text-[13px] leading-relaxed">
                          {participant.shipping.address_line}
                          {participant.shipping.address_city ? `, ${participant.shipping.address_city}` : ""}
                          {participant.shipping.address_country ? `, ${participant.shipping.address_country}` : ""}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {participant.shipping.address_phone && (
                            <Button size="sm" variant="outline" asChild className="gap-1.5">
                              <a href={`tel:${participant.shipping.address_phone}`}>
                                <Phone className="h-3.5 w-3.5" />{participant.shipping.address_phone}
                              </a>
                            </Button>
                          )}
                          {participant.shipping.contact_email && (
                            <Button size="sm" variant="outline" asChild className="gap-1.5">
                              <a href={`mailto:${participant.shipping.contact_email}`}>
                                <Mail className="h-3.5 w-3.5" />{participant.shipping.contact_email}
                              </a>
                            </Button>
                          )}
                          {participant.shipping.address_maps_url && (
                            <Button size="sm" variant="outline" asChild className="gap-1.5">
                              <a href={participant.shipping.address_maps_url} target="_blank" rel="noreferrer">
                                <MapPin className="h-3.5 w-3.5" />Map
                              </a>
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" className="gap-1.5"
                                  onClick={() => {
                                    const a = [participant.shipping?.address_line,
                                               participant.shipping?.address_city,
                                               participant.shipping?.address_country,
                                               participant.shipping?.address_phone]
                                      .filter(Boolean).join(", ")
                                    navigator.clipboard?.writeText(a)
                                    toast.success("Address copied")
                                  }}>
                            <Copy className="h-3.5 w-3.5" />Copy
                          </Button>
                        </div>

                        {/* Marking it sent is the brand's action as much as ours, which is
                            why it sits on this sheet rather than on an admin screen. */}
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {!participant.shipping.dispatched_at ? (
                            <>
                              <Input
                                value={courier}
                                onChange={(e) => setCourier(e.target.value)}
                                placeholder="Courier"
                                className="h-8 w-[130px] text-xs"
                              />
                              <Input
                                value={trackingRef}
                                onChange={(e) => setTrackingRef(e.target.value)}
                                placeholder="Tracking reference"
                                className="h-8 w-[180px] text-xs"
                              />
                              <Button size="sm" disabled={!!busy} onClick={markDispatched}>
                                Mark dispatched
                              </Button>
                            </>
                          ) : (
                            <p className="text-xs text-muted-foreground">
                              Sent {new Date(participant.shipping.dispatched_at).toLocaleDateString("en-GB",
                                { day: "numeric", month: "short" })}
                              {participant.shipping.dispatch_courier ? ` via ${participant.shipping.dispatch_courier}` : ""}
                              {participant.shipping.dispatch_ref ? ` · ${participant.shipping.dispatch_ref}` : ""}
                              {participant.shipping.received_at
                                ? ` · delivered ${new Date(participant.shipping.received_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`
                                : ""}
                            </p>
                          )}
                          {participant.shipping.dispatched_at && !participant.shipping.received_at && (
                            <Button size="sm" variant="outline" disabled={!!busy} onClick={markReceived}>
                              Mark delivered
                            </Button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}

                {isPending && !canDecide && (
                  <div className="flex items-center gap-2 mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5">
                    <Sparkles className="h-4 w-4 text-amber-600 shrink-0" />
                    <span className="text-xs text-amber-600 dark:text-amber-400 flex-1">Awaiting the brand’s approval decision.</span>
                  </div>
                )}
                {isPending && canDecide && (
                  <div className="flex items-center gap-2 mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5">
                    <Sparkles className="h-4 w-4 text-amber-600 shrink-0" />
                    <span className="text-xs text-amber-600 dark:text-amber-400 flex-1">Awaiting your approval. Review their analytics, then decide.</span>
                    {/* Set visit times: approving is picking which times to offer them. */}
                    {slotsMode ? (
                      <>
                        <Button size="sm" disabled={!!busy} onClick={() => setOfferOpen(true)}>
                          {busy === "approve" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Check className="h-3.5 w-3.5 mr-1" />Approve</>}
                        </Button>
                        <OfferSlotsDialog
                          open={offerOpen}
                          onOpenChange={setOfferOpen}
                          who={username ? `@${username}` : null}
                          slots={visitSchedule?.slots || []}
                          bookings={slotBookings}
                          onConfirm={async (ids) => {
                            if (!(await participantAction("approve", undefined, ids))) throw new Error("not approved")
                          }}
                        />
                      </>
                    ) : (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" disabled={!!busy}>
                          {busy === "approve" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Check className="h-3.5 w-3.5 mr-1" />Approve</>}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Approve @{username}?</AlertDialogTitle>
                          <AlertDialogDescription>They’ll be enrolled in this campaign and notified right away. Please double-check before confirming.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => participantAction("approve")}>Confirm approval</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                    )}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="outline" disabled={!!busy}><X className="h-3.5 w-3.5 mr-1" />Reject</Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Reject @{username}?</AlertDialogTitle>
                          <AlertDialogDescription>The creator will see this. A reason is optional.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <Textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Not a fit for this campaign…" />
                        <AlertDialogFooter>
                          <AlertDialogCancel onClick={() => setRejectReason("")}>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => participantAction("reject", rejectReason)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Confirm rejection
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )}
                {isBrandRejected && isSuperAdmin && (
                  <div className="flex items-center gap-2 mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5">
                    <X className="h-4 w-4 text-rose-600 shrink-0" />
                    <span className="text-xs text-rose-600 dark:text-rose-400 flex-1">Rejected by the brand. Enrol anyway as Following (e.g. an accidental reject)?</span>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" disabled={!!busy}>
                          {busy === "approve" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Check className="h-3.5 w-3.5 mr-1" />Approve anyway</>}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Enrol @{username} as Following?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This overrides the brand’s rejection. The creator will be enrolled, marked “approved by Following”,
                            and notified. Use this only when the brand rejected by mistake.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={forceApprove}>Enrol anyway</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )}
                {isSuperAdmin && (participant?.status === "active" || participant?.status === "accepted") && (
                  <div className="flex items-center gap-2 mt-3 rounded-lg border bg-muted/30 p-2.5">
                    <Sparkles className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-xs text-muted-foreground flex-1">Approval message didn’t go out? Resend push + email + WhatsApp.</span>
                    <Button size="sm" variant="outline" disabled={!!busy} onClick={resendApproval}>
                      {busy === "resend" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Resend approval WhatsApp"}
                    </Button>
                  </div>
                )}
              </SheetHeader>

              {/* Body */}
              <div className="shrink-0 px-6 py-5 space-y-6">
                {/* Type-specific summary */}
                {campaignType === "cashback" && (
                  <Section title="Cashback" icon={<QrCode className="h-4 w-4 text-emerald-600" />}>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <Stat label="Scans" value={participant.cashback.scan_count} />
                      <Stat label="Spend" value={fmtAED(participant.cashback.total_transaction_amount)} />
                      <Stat label="Cashback" value={fmtAED(participant.cashback.total_cashback_amount)} accent />
                    </div>
                    {participant.receipt?.image_url && (
                      <a href={participant.receipt.image_url} target="_blank" rel="noreferrer" className="mt-3 block">
                        <img src={participant.receipt.image_url} alt="receipt" className="h-40 rounded-lg border object-contain bg-muted/30" />
                      </a>
                    )}
                  </Section>
                )}
                {campaignType === "paid_deal" && (
                  <Section title="Paid deal" icon={<Coins className="h-4 w-4 text-blue-600" />}>
                    <div className="grid grid-cols-2 gap-3">
                      <Stat label="Agreed payout" value={participant.paid_deal.payout_cents != null ? fmtAED(participant.paid_deal.payout_cents / 100) : "—"} accent />
                      <Stat label="Status" value={participant.status === "completed" ? "Paid" : "Pending delivery"} />
                    </div>
                  </Section>
                )}
                {campaignType === "barter" && (
                  <Section title="Barter package" icon={<Gift className="h-4 w-4 text-purple-600" />}>
                    {barterItems.length > 0 ? (
                      <div className="space-y-2">
                        {barterItems.map((it: any, i: number) => {
                          const name = typeof it === "string" ? it : (it.item ?? it.name ?? it.type ?? "Item")
                          const value = typeof it === "object" ? (it.value_aed ?? it.value) : null
                          return (
                            <div key={i} className="flex items-center justify-between rounded-lg border bg-card px-3 py-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <Gift className="h-3.5 w-3.5 text-purple-600 shrink-0" />
                                <span className="text-sm truncate">{name}</span>
                              </div>
                              {value != null && <span className="text-sm font-medium tabular-nums text-muted-foreground">{fmtAED(Number(value))}</span>}
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No items recorded.</p>
                    )}
                  </Section>
                )}

                {/* Unique code — the coupon assigned to this creator (team-suggested or member) */}
                {couponCode && (
                  <Section title="Unique code" icon={<Gift className="h-4 w-4 text-primary" />}>
                    <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2">
                      <code className="text-sm font-semibold tracking-wide">{couponCode}</code>
                      <Button
                        size="sm" variant="ghost" className="h-7 text-[11px]"
                        onClick={() => { navigator.clipboard?.writeText(couponCode); toast.success("Code copied") }}
                      >
                        Copy
                      </Button>
                    </div>
                  </Section>
                )}

                {(visit || cancellation) && participant && (
                  <Section title="Visit and release" icon={<MapPin className="h-4 w-4 text-primary" />}>
                    <VisitReleaseSection
                      participantId={participant.participant_id}
                      visit={visit}
                      cancellation={cancellation}
                      isLeader={isLeader}
                      active={participant.status === "active" || participant.status === "accepted"}
                      onChanged={() => { loadDeliverables(); onChanged?.() }}
                    />
                  </Section>
                )}

                {/* Submissions */}
                <Section
                  title="Content submissions"
                  icon={<Film className="h-4 w-4 text-primary" />}
                  right={
                    <div className="flex items-center gap-1.5 text-xs">
                      {verifiedCount > 0 && <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">{verifiedCount} verified</Badge>}
                      {submittedCount > 0 && <Badge variant="outline" className="text-amber-600 border-amber-500/30">{submittedCount} to review</Badge>}
                    </div>
                  }
                >
                  {loadingDel ? (
                    <div className="py-8 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
                  ) : deliverables.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-2">No deliverables yet. They appear here once the creator posts.</p>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      {deliverables.map((d) => (
                        <SubmissionCard
                          key={d.id}
                          d={d}
                          avatar={participant.member.avatar_url}
                          username={username}
                          busy={busy}
                          canDecide={canDecide}
                          canUpload={isStaff}
                          uploading={uploadingId === d.id}
                          uploadPct={uploadingId === d.id ? uploadPct : null}
                          onUpload={(files) => uploadOfflineContent(d, files)}
                          onUploadProof={(files) => uploadOfflineProof(d, files)}
                          onRemove={() => removeOfflineContent(d)}
                          onApproveContent={() => deliverableAction(d, "approve-content")}
                          onRequestEdit={(note) => deliverableAction(d, "request-edit", note)}
                        />
                      ))}
                    </div>
                  )}
                </Section>

                {/* Timeline */}
                <Section title="Timeline" icon={<Clock className="h-4 w-4 text-muted-foreground" />}>
                  <div className="space-y-2">
                    {timelineFor(participant).map((e) => (
                      <TimelineRow key={e.label} label={e.label} at={e.at} />
                    ))}
                  </div>
                </Section>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Full analytics — TWO clearly separated displays:
          (1) Instagram Analytics — first-party Graph data (authoritative), shown
              only when the creator OAuth-connected and Instagram has synced;
          (2) Our Analytics — AI/Apify-estimated, the real creator-analytics embed.
          Each labelled with its source. No mock numbers — first-party falls back
          to an honest empty state when absent. */}
      {participant && canMessage && (
        <CreatorMessagesSheet
          open={messagesOpen}
          onOpenChange={setMessagesOpen}
          campaignId={campaignId}
          participantId={participant.participant_id}
          name={participant.member?.full_name}
          handle={participant.member?.instagram_username}
          avatarUrl={participant.member?.avatar_url}
          onRead={onMessagesRead}
        />
      )}
      <Sheet open={analyticsOpen} onOpenChange={setAnalyticsOpen}>
        <SheetContent side="right" className="w-full sm:max-w-3xl p-0 overflow-hidden flex flex-col gap-0">
          <SheetHeader className="px-6 pt-5 pb-3 border-b shrink-0">
            <SheetTitle>@{username}</SheetTitle>
            <SheetDescription>Full creator analytics</SheetDescription>
          </SheetHeader>
          {username && (
            <Tabs defaultValue={showOurAnalytics && !hasFirstParty ? "ours" : "instagram"} className="flex-1 flex flex-col min-h-0 gap-0">
              <div className="px-6 pt-3 pb-2 border-b shrink-0">
                <TabsList className="w-full">
                  <TabsTrigger value="instagram" className="flex-1 gap-1.5">
                    <BadgeCheck className="h-3.5 w-3.5" /> Instagram Analytics
                  </TabsTrigger>
                  {showOurAnalytics && (
                    <TabsTrigger value="ours" className="flex-1 gap-1.5">
                      <Bot className="h-3.5 w-3.5" /> Our Analytics
                    </TabsTrigger>
                  )}
                </TabsList>
              </div>

              {/* (1) First-party Instagram — authoritative */}
              <TabsContent value="instagram" className="flex-1 overflow-y-auto m-0 px-6 py-5 data-[state=inactive]:hidden">
                <div className="mb-4 flex items-center gap-2">
                  <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <BadgeCheck className="mr-1 h-3 w-3" /> First-party · Instagram
                  </Badge>
                  <span className="text-xs text-muted-foreground">Owner-consented Graph API data, authoritative.</span>
                </div>
                {hasFirstParty ? (
                  <FirstPartyAudienceAnalytics
                    demographics={analytics?.demographics}
                    insights={analytics?.insights}
                    fetchedAt={analytics?.fetched_at}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-14 text-center">
                    <Instagram className="mb-3 h-9 w-9 text-muted-foreground" />
                    <p className="text-sm font-medium">No first-party Instagram data</p>
                    <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                      This creator hasn’t connected Instagram (or it’s still syncing).
                      See “Our Analytics” for AI estimates.
                    </p>
                  </div>
                )}
              </TabsContent>

              {/* (2) Our Analytics — AI/Apify estimated (real creator-analytics page).
                  Hidden for direct Instagram signups (no AI/Apify data to show). */}
              {showOurAnalytics && (
              <TabsContent value="ours" className="flex-1 m-0 flex flex-col min-h-0 data-[state=inactive]:hidden">
                <div className="px-6 py-2.5 border-b shrink-0 flex items-center gap-2">
                  <Badge variant="outline" className="border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400">
                    <Bot className="mr-1 h-3 w-3" /> AI · estimated
                  </Badge>
                  <span className="text-xs text-muted-foreground">From public Instagram signals, not first-party.</span>
                </div>
                {/* Native Apify snapshot — no full-analytics unlock required. */}
                <div className="px-6 py-5 space-y-5 overflow-y-auto">
                  <div className="flex items-center gap-3">
                    {participant.member.avatar_url
                      ? <img src={participant.member.avatar_url} alt="" className="h-14 w-14 rounded-full object-cover border" />
                      : <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center text-lg font-semibold">{(participant.member.full_name?.[0] ?? "@").toUpperCase()}</div>}
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{participant.member.full_name || `@${username}`}</div>
                      <a href={`https://instagram.com/${username}`} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:underline inline-flex items-center gap-1">
                        @{username} <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    {participant.member.tier && <Badge variant="outline" className="ml-auto text-[10px] uppercase">{participant.member.tier}</Badge>}
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: "Followers", value: fmtCompact(participant.member.followers_count) },
                      { label: "Posts", value: participant.member.posts_count != null ? participant.member.posts_count.toLocaleString() : "—" },
                      { label: "Engagement", value: participant.member.engagement_rate != null ? `${participant.member.engagement_rate.toFixed(2)}%` : "—" },
                    ].map(s => (
                      <div key={s.label} className="rounded-xl border bg-muted/30 px-3 py-3 text-center">
                        <div className="text-lg font-bold tabular-nums">{s.value}</div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">{s.label}</div>
                      </div>
                    ))}
                  </div>

                  {participant.member.content_niche && participant.member.content_niche.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {participant.member.content_niche.map(n => <Badge key={n} variant="secondary" className="text-[11px]">{n}</Badge>)}
                    </div>
                  )}

                  {participant.member.bio && (
                    <div>
                      <div className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1">Bio</div>
                      <p className="text-sm whitespace-pre-line text-foreground/90">{participant.member.bio}</p>
                    </div>
                  )}

                  {participant.member.analytics_pending && (
                    <p className="text-xs text-muted-foreground">Analytics still syncing, check back shortly.</p>
                  )}
                </div>
              </TabsContent>
              )}
            </Tabs>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}

function Section({ title, icon, right, children }: { title: string; icon?: React.ReactNode; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold">{icon}{title}</h3>
        {right}
      </div>
      {children}
    </div>
  )
}

function Stat({ label, value, accent }: { label: string; value: React.ReactNode; accent?: boolean }) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <p className="text-[11px] text-muted-foreground mb-1">{label}</p>
      <p className={`text-base font-semibold tabular-nums ${accent ? "text-emerald-600 dark:text-emerald-400" : ""}`}>{value}</p>
    </div>
  )
}

/** The steps this particular creator actually goes through, in the order they happen.
 *
 *  The list used to be five fixed rows, which on the common path told three lies at once.
 *  A creator who APPLIED was never invited and never "accepts" - approval is the whole
 *  event - so two of the five rows were dots that could never light up, and read as
 *  something going wrong. "Joined" then repeated the application to the second and, since
 *  it is stamped when they apply and not when they are let in, sat below "Brand approved"
 *  carrying an EARLIER date, so the timeline ran backwards.
 *
 *  So: only steps that can happen for this route, the parcel included, sorted by when
 *  they did happen. A step still ahead of them keeps its place at the end as a grey dot,
 *  because knowing what comes next is the point of a timeline; a step that can never
 *  come is simply not a step.
 */
function timelineFor(p: ParticipantLike): { label: string; at?: string | null }[] {
  const L = p.lifecycle
  const applied = p.source === "applied"
  const rows: { label: string; at?: string | null }[] = applied
    ? [
        { label: "Applied", at: L.joined_at ?? L.invited_at },
        { label: "Approved", at: L.brand_approved_at },
      ]
    : [
        { label: "Invited", at: L.invited_at },
        { label: "Brand approved", at: L.brand_approved_at },
        { label: "Creator accepted", at: L.creator_accepted_at },
      ]

  // The parcel, on a brand_ships campaign. Three real events, and they are the only
  // thing moving between approval and the first post.
  if (p.shipping) {
    rows.push({ label: "Address given", at: p.shipping.address_at })
    rows.push({ label: "Sent", at: p.shipping.dispatched_at })
    rows.push({ label: "Delivered", at: p.shipping.received_at })
  }
  rows.push({ label: "Completed", at: L.completed_at })

  // Done steps in the order they happened; anything still outstanding keeps the
  // declared order behind them.
  const done = rows.filter((r) => r.at).sort((a, b) => +new Date(a.at!) - +new Date(b.at!))
  return [...done, ...rows.filter((r) => !r.at)]
}

function TimelineRow({ label, at }: { label: string; at?: string | null }) {
  return (
    <div className="flex items-center gap-2.5 text-sm">
      <span className={`h-2 w-2 rounded-full shrink-0 ${at ? "bg-emerald-500" : "bg-muted-foreground/30"}`} />
      <span className={at ? "" : "text-muted-foreground"}>{label}</span>
      <span className="ml-auto text-xs text-muted-foreground tabular-nums">{fmtDate(at)}</span>
    </div>
  )
}

// Derive the single lifecycle stage from the two tracks (content_status + status).
function deliverableStage(d: Deliverable): string {
  if (d.status === "verified") return "verified"
  if (d.status === "rejected") return "rejected"
  if (d.status === "submitted") return "proof_submitted"
  if (d.content_status === "submitted") return "content_review"
  if (d.content_status === "revision_requested") return "revision_requested"
  if (d.content_status === "approved") return "content_approved"
  return "pending"
}

function SubmissionCard({
  d, avatar, username, busy, canDecide = true, canUpload = false, uploading = false, uploadPct = null,
  onUpload, onUploadProof, onRemove, onApproveContent, onRequestEdit,
}: {
  d: Deliverable; avatar?: string; username?: string; busy: string | null
  canDecide?: boolean
  canUpload?: boolean; uploading?: boolean; uploadPct?: number | null
  onUpload?: (files: File[]) => void; onUploadProof?: (files: File[]) => void; onRemove?: () => void
  onApproveContent: () => void; onRequestEdit: (note: string) => void
}) {
  const [editNote, setEditNote] = useState("")
  const meta = dtypeMeta(d.type)
  const Icon = meta.icon
  const stage = deliverableStage(d)
  const isDone = stage === "verified"
  // Offline creators can't submit themselves — an admin/talent manager uploads for
  // them while the deliverable is still awaiting content (pending or edit-requested).
  const showUpload = canUpload && (d.content_status === "pending" || d.content_status === "revision_requested" || !d.content_status)
  // Stage 2 for offline creators: content is brand-approved and proof isn't in yet —
  // the team uploads proof of posting on the creator's behalf.
  const showProofUpload = canUpload && stage === "content_approved"
  // Stories are multi-frame — allow selecting several files at once. Deliverable
  // types are human-readable ("Instagram Story"), so match case-insensitively.
  const allowMultiple = (d.type || "").toLowerCase().includes("story")
  // All uploaded media (multi-file aware), falling back to the single content_url.
  const mediaUrls = (d.content_urls && d.content_urls.length ? d.content_urls : (d.content_url ? [d.content_url] : []))
  // Prefer proof media once posted, else the content under review.
  const previewUrl = d.proof_url || d.content_url || null

  /* ⚠️ THE CONTENT DOES NOT STOP EXISTING WHEN THE POST GOES UP. The card showed the
     proof once there was one, and the approved content vanished with it - so a brand who
     wanted the file, to re-use it or simply to keep it, had nowhere to get it from the
     moment the creator posted. That is backwards: proof of posting is the least valuable
     thing on this card and the finished asset is the most.

     The hero still leads with the proof, because "has it gone up" is the live question.
     The files sit underneath it and stay there for good. */
  const hasPosted = !!d.proof_url
  const contentFiles = mediaUrls.filter((u) => !!u && u !== d.proof_url)
  const showContent = !!previewUrl || stage === "verified"
  const editsLeft = Math.max(0, (d.revision_limit ?? 2) - (d.revision_count ?? 0))
  return (
    <div className="rounded-xl border bg-card overflow-hidden flex flex-col">
      <div className="relative aspect-[4/5]" style={{ background: gradientFor(d.id) }}>
        {showContent ? (
          <>
            {previewUrl ? (
              <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="absolute inset-0 block">
                {isImageProof(previewUrl) ? (
                  <img src={previewUrl} alt={`${meta.label} submission`} className="absolute inset-0 h-full w-full object-cover" />
                ) : isVideoProof(previewUrl) ? (
                  <video src={previewUrl} className="absolute inset-0 h-full w-full object-cover" muted playsInline />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-white/90">
                    <Icon className="h-9 w-9" /><span className="text-[10px] underline">Open submission</span>
                  </div>
                )}
                <span className="absolute bottom-1.5 right-2 rounded bg-black/50 px-1.5 py-0.5 text-[9px] text-white">View ↗</span>
                {mediaUrls.length > 1 && (
                  <span className="absolute bottom-1.5 left-2 rounded bg-black/50 px-1.5 py-0.5 text-[9px] text-white flex items-center gap-0.5">
                    <Layers className="h-2.5 w-2.5" />{mediaUrls.length}
                  </span>
                )}
              </a>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-white/85">
                <Icon className="h-9 w-9" /><span className="text-[10px]">Submitted, no media</span>
              </div>
            )}
            <div className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-black/35 backdrop-blur px-2 py-0.5">
              <Avatar className="h-4 w-4"><AvatarImage src={avatar} /><AvatarFallback className="text-[8px]">{(username?.[0] ?? "?").toUpperCase()}</AvatarFallback></Avatar>
              <span className="text-[10px] text-white font-medium truncate max-w-[80px]">@{username}</span>
            </div>
            {isDone && (
              <div className="absolute top-2 right-2 rounded-full bg-emerald-500 p-1"><CheckCircle2 className="h-3 w-3 text-white" /></div>
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-white/80">
            <Clock className="h-7 w-7" /><span className="text-[11px]">Not submitted yet</span>
          </div>
        )}
      </div>
      <div className="p-2.5 flex flex-col gap-1.5 flex-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold">{meta.label}{d.quantity > 1 ? ` ×${d.quantity}` : ""}</span>
          <StatusPill stage={stage} />
        </div>
        {/* The asset, always reachable once it has been uploaded. */}
        {contentFiles.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="text-[10px] text-muted-foreground">
              {hasPosted ? "Approved content" : "Uploaded"}
            </span>
            {contentFiles.map((u, i) => (
              <a key={u} href={u} target="_blank" rel="noopener noreferrer" download
                 className="inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5
                            text-[10px] font-medium hover:bg-muted">
                <Download className="h-2.5 w-2.5" />
                {contentFiles.length > 1 ? `File ${i + 1}` : "Download"}
              </a>
            ))}
          </div>
        )}

        <p className="text-[10px] text-muted-foreground/70 mt-auto">
          {isDone ? `Verified ${fmtDate(d.verified_at)}`
            : stage === "proof_submitted" ? `Proof ${fmtDate(d.submitted_at)}`
            : stage === "content_review" ? "Content awaiting your review"
            : stage === "revision_requested" ? `Edit requested · ${editsLeft} left`
            : stage === "content_approved" ? "Approved · awaiting post"
            : `Due ${fmtDate(d.deadline)}`}
        </p>

        {/* Stage 2 — proof of posting (read-only for brands; the Following team
            verifies). Content approved but not yet posted, or proof submitted. */}
        {stage === "content_approved" && !showProofUpload && (
          <div className="flex items-start gap-1.5 pt-1 text-[10px] leading-snug text-sky-600 dark:text-sky-400">
            <Loader2 className="h-3 w-3 mt-px shrink-0 animate-spin" />
            <span>Influencer is posting approved content. This updates once it is posted.</span>
          </div>
        )}
        {/* Offline/team-suggested stage 2 — team uploads proof of posting on the
            creator's behalf. Content is brand-approved; this flips to "under review". */}
        {showProofUpload && (
          <label className="pt-1">
            <input
              type="file" accept="image/*,video/*" className="hidden" disabled={uploading}
              onChange={(e) => { const fs = Array.from(e.target.files || []); if (fs.length && onUploadProof) onUploadProof(fs); e.currentTarget.value = "" }}
            />
            <span className={`flex items-center justify-center gap-1.5 h-7 rounded-md border border-dashed border-emerald-500/50 text-emerald-600 dark:text-emerald-400 text-[11px] cursor-pointer hover:bg-emerald-500/10${uploading ? "opacity-60 pointer-events-none" : ""}`}>
              {uploading ? (
                <><Loader2 className="h-3 w-3 animate-spin" />{uploadPct != null ? `Uploading ${uploadPct}%` : "Uploading…"}</>
              ) : (
                <><Camera className="h-3 w-3" />Upload proof of posting</>
              )}
            </span>
          </label>
        )}
        {stage === "proof_submitted" && (
          <div className="flex items-start gap-1.5 pt-1 text-[10px] leading-snug text-violet-600 dark:text-violet-400">
            <Clock className="h-3 w-3 mt-px shrink-0" />
            <span>Proof submitted, under review by the Following team</span>
          </div>
        )}

        {/* Team-suggested (offline): while content is awaiting the brand's decision,
            the team can Replace it or Remove it. Locks the moment the brand acts. */}
        {stage === "content_review" && canUpload && (
          <div className="flex items-center gap-1.5 pt-1">
            <label className="flex-1">
              <input
                type="file" accept="image/*,video/*" className="hidden" multiple={allowMultiple} disabled={uploading}
                onChange={(e) => { const fs = Array.from(e.target.files || []); if (fs.length && onUpload) onUpload(fs); e.currentTarget.value = "" }}
              />
              <span className={`flex items-center justify-center gap-1 h-7 rounded-md border border-dashed text-[11px] cursor-pointer hover:bg-muted/50 ${uploading ? "opacity-60 pointer-events-none" : ""}`}>
                {uploading ? <><Loader2 className="h-3 w-3 animate-spin" />{uploadPct != null ? `${uploadPct}%` : ""}</> : <><Camera className="h-3 w-3" />Replace</>}
              </span>
            </label>
            <Button size="sm" variant="ghost" className="h-7 text-[11px] text-muted-foreground px-2" disabled={uploading} onClick={onRemove}>
              <X className="h-3 w-3 mr-1" />Remove
            </Button>
          </div>
        )}

        {/* Stage 1 — content review: brand/superadmin decision only (managers can't). */}
        {stage === "content_review" && !canDecide && (
          <div className="flex items-start gap-1.5 pt-1 text-[10px] leading-snug text-amber-600 dark:text-amber-400">
            <Clock className="h-3 w-3 mt-px shrink-0" />
            <span>Submitted, awaiting the brand’s review</span>
          </div>
        )}
        {stage === "content_review" && canDecide && (
          <div className="flex items-center gap-1.5 pt-1">
            <Button size="sm" className="h-7 flex-1 text-xs" disabled={!!busy} onClick={onApproveContent}>
              {busy === d.id + "approve-content" ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Check className="h-3 w-3 mr-1" />Approve</>}
            </Button>
            {editsLeft > 0 && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="sm" variant="ghost" className="h-7 text-[11px] text-muted-foreground px-2" disabled={!!busy}>
                    <Pencil className="h-3 w-3 mr-1" />Edit
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Request an edit</AlertDialogTitle>
                    <AlertDialogDescription>
                      The creator resubmits their content. {editsLeft} edit{editsLeft !== 1 ? "s" : ""} remaining.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  {/* The note IS the edit request. Sent empty, the creator's app can only say
                      "an edit was requested" and nothing about what, so Send stays closed
                      until something has actually been written (the server refuses it too). */}
                  <Textarea value={editNote} onChange={(e) => setEditNote(e.target.value)} placeholder="What needs changing? The creator reads this word for word." />
                  <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setEditNote("")}>Cancel</AlertDialogCancel>
                    <AlertDialogAction disabled={editNote.trim().length < 5} onClick={() => { onRequestEdit(editNote); setEditNote("") }}>Send</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        )}

        {/* Offline creator — admin/talent manager uploads content for brand approval */}
        {showUpload && (
          <label className="pt-1">
            <input
              type="file" accept="image/*,video/*" className="hidden" disabled={uploading} multiple={allowMultiple}
              onChange={(e) => { const fs = Array.from(e.target.files || []); if (fs.length && onUpload) onUpload(fs); e.currentTarget.value = "" }}
            />
            <span className={`flex items-center justify-center gap-1.5 h-7 rounded-md border border-dashed text-[11px] cursor-pointer hover:bg-muted/50 ${uploading ? "opacity-60 pointer-events-none" : ""}`}>
              {uploading ? (
                <><Loader2 className="h-3 w-3 animate-spin" />{uploadPct != null ? `Uploading ${uploadPct}%` : "Uploading…"}</>
              ) : (
                <><Camera className="h-3 w-3" />{d.content_status === "revision_requested" ? "Re-upload" : allowMultiple ? "Upload story frames" : "Upload content"}</>
              )}
            </span>
          </label>
        )}
      </div>
    </div>
  )
}

function StatusPill({ stage }: { stage: string }) {
  const map: Record<string, string> = {
    verified: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    proof_submitted: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/30",
    content_review: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
    revision_requested: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
    content_approved: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30",
    rejected: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30",
    pending: "bg-secondary text-muted-foreground border-border",
  }
  const label: Record<string, string> = {
    verified: "Verified", proof_submitted: "Proof in", content_review: "Review",
    revision_requested: "Edit asked", content_approved: "Approved", rejected: "Rejected", pending: "Pending",
  }
  return <Badge variant="outline" className={`text-[9px] ${map[stage] ?? map.pending}`}>{label[stage] ?? stage}</Badge>
}
