"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { API_CONFIG, getAuthHeaders } from "@/config/api"
import { fetchWithAuth } from "@/utils/apiInterceptor"
import { toast } from "sonner"
import { MapPin, LogOut, Loader2, Copy } from "lucide-react"

export interface VisitState {
  confirmed_at: string | null
  via?: string | null
  proof_url?: string | null
  party_size: number | null
  bill_amount_aed: number | null
  checked_in_at?: string | null
  check_in_distance_m?: number | null
  slot?: { starts_at: string; ends_at: string } | null
  due_at?: string | null
  days_left?: number | null
  pass_state?: string | null
  no_show_reported_at?: string | null
  no_show_note?: string | null
  no_show_url?: string | null
}

export interface CancellationRecord {
  cancelled_at: string | null
  cancelled_by: string | null
  kind: string | null
  reason: string | null
  notice_hours: number | null
  requested_at: string | null
  requested_by: string | null
  request_kind: string | null
  request_reason: string | null
}

const VIA: Record<string, string> = {
  venue_qr: "venue scanned the QR",
  check_in_geo: "checked in at the venue",
  check_in_photo: "checked in with a photo",
  team: "marked by the team",
}
const KIND: Record<string, string> = {
  cancel: "Cancelled", decline: "Declined", back_out: "Backed out", no_show: "No-show", timeout: "Visit window passed",
}
const PASS: Record<string, string> = {
  not_booked: "No time booked", booked_later: "Booked", visit_day: "Visit window open", checked_in: "Checked in",
  visit_recorded: "Visit recorded", missed: "Missed the booked time", venue_reported: "Venue reported a no-show",
  released: "Released", campaign_ended: "Campaign ended", not_selected: "Not selected",
}

const when = (iso?: string | null) => (iso ? new Date(iso).toLocaleString() : "")
const viaLabel = (v?: string | null) =>
  !v ? "" : VIA[v] ?? (v.startsWith("agent_whatsapp") ? "confirmed by CampaignManager" : v)
const notice = (h: number | null) =>
  h == null ? "no visit was booked" : h < 0 ? `${Math.abs(Math.round(h))}h after the booked time` : `${Math.round(h)}h notice`

interface Props {
  participantId: string
  visit: VisitState | null
  cancellation: CancellationRecord | null
  /** Founders decide releases; the server refuses everyone else. */
  isLeader: boolean
  /** Active or accepted: a release can be asked for. */
  active: boolean
  onChanged: () => void
}

/** Visit status and the cancellation record on the participant sheet. */
export function VisitReleaseSection({ participantId, visit, cancellation, isLeader, active, onChanged }: Props) {
  const [busy, setBusy] = useState<string | null>(null)
  const [reason, setReason] = useState("")
  const base = `${API_CONFIG.BASE_URL}/api/v1/admin/fa/participants/${participantId}`

  const act = async (key: string, path: string, body?: object, ok?: string) => {
    setBusy(key)
    try {
      const res = await fetchWithAuth(`${base}/${path}`, {
        method: "POST",
        headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify(body ?? {}),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.detail || "Something went wrong")
      toast.success(ok ?? "Saved")
      setReason("")
      onChanged()
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(null)
    }
  }

  const requested = !!cancellation?.requested_at
  const reported = !!visit?.no_show_reported_at
  const released = !!cancellation?.cancelled_at
  if (!visit && !cancellation) return null

  return (
    <div className="space-y-3">
      {visit && (
        <div className="rounded-lg border px-3 py-2 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-medium">
              <MapPin className="h-3.5 w-3.5 text-primary" /> Visit
            </p>
            {visit.pass_state && <Badge variant="outline" className="text-[10px]">{PASS[visit.pass_state] ?? visit.pass_state}</Badge>}
          </div>
          {visit.confirmed_at ? (
            <p className="text-[11px] text-emerald-600">
              Visited {when(visit.confirmed_at)}{visit.via ? `, ${viaLabel(visit.via)}` : ""}
              {visit.party_size ? `, ${visit.party_size} guests` : ""}
              {visit.bill_amount_aed != null ? `, AED ${visit.bill_amount_aed.toFixed(2)}` : ""}
            </p>
          ) : (
            <p className="text-[11px] text-muted-foreground">
              Not visited yet{visit.due_at ? `, visit by ${new Date(visit.due_at).toLocaleDateString()}` : ""}
              {typeof visit.days_left === "number" && visit.days_left >= 0 ? ` (${visit.days_left} day${visit.days_left === 1 ? "" : "s"} left)` : ""}
            </p>
          )}
          {visit.slot && (
            <p className="text-[11px] text-muted-foreground">Booked {when(visit.slot.starts_at)} to {new Date(visit.slot.ends_at).toLocaleTimeString()}</p>
          )}
          {visit.checked_in_at && (
            <p className="text-[11px] text-muted-foreground">
              Checked in {when(visit.checked_in_at)}
              {visit.check_in_distance_m != null ? `, ${visit.check_in_distance_m} m from the venue` : ", location off"}
            </p>
          )}
          {visit.proof_url && (
            <a href={visit.proof_url} target="_blank" rel="noreferrer" className="text-[11px] text-primary underline">Visit proof</a>
          )}
          {visit.no_show_url && (
            <div className="flex items-center justify-between gap-2 pt-1">
              <p className="text-[11px] text-muted-foreground">Venue link to report a no-show (open 24h after the visit)</p>
              <Button size="sm" variant="ghost" className="h-6 text-[11px]"
                onClick={() => { navigator.clipboard?.writeText(visit.no_show_url!); toast.success("Link copied") }}>
                <Copy className="h-3 w-3 mr-1" /> Copy
              </Button>
            </div>
          )}
          {reported && (
            <div className="mt-1 rounded-md border border-amber-500/30 bg-amber-500/5 px-2 py-1.5">
              <p className="text-[11px] font-medium text-amber-700">Venue reported a no-show {when(visit.no_show_reported_at)}</p>
              {visit.no_show_note && <p className="text-[11px] text-muted-foreground">{visit.no_show_note}</p>}
              <p className="text-[11px] text-muted-foreground">Content reminders are paused until this is decided.</p>
            </div>
          )}
        </div>
      )}

      {cancellation && (released || requested || reported) && (
        <div className="rounded-lg border px-3 py-2 space-y-1">
          <p className="flex items-center gap-1.5 text-xs font-medium">
            <LogOut className="h-3.5 w-3.5 text-primary" /> {released ? "Cancellation record" : "Release request"}
          </p>
          {released ? (
            <>
              <p className="text-[11px]">
                {KIND[cancellation.kind ?? ""] ?? "Released"} by {cancellation.cancelled_by ?? "unknown"}, {when(cancellation.cancelled_at)}
              </p>
              <p className="text-[11px] text-muted-foreground">Notice: {notice(cancellation.notice_hours)}</p>
              {cancellation.reason && <p className="text-[11px] text-muted-foreground">Reason: {cancellation.reason}</p>}
            </>
          ) : requested ? (
            <>
              <p className="text-[11px]">
                {KIND[cancellation.request_kind ?? ""] ?? "Release"}, asked by {cancellation.requested_by ?? "unknown"}, {when(cancellation.requested_at)}
              </p>
              {cancellation.request_reason && <p className="text-[11px] text-muted-foreground">Reason: {cancellation.request_reason}</p>}
            </>
          ) : null}

          {!released && isLeader && (requested || reported) && (
            <div className="flex flex-wrap gap-2 pt-1">
              <Button size="sm" variant="destructive" className="h-7 text-[11px]" disabled={!!busy}
                onClick={() => act("release", "release", {}, "Released")}>
                {busy === "release" && <Loader2 className="h-3 w-3 mr-1 animate-spin" />} Release
              </Button>
              {requested && (
                <Button size="sm" variant="outline" className="h-7 text-[11px]" disabled={!!busy}
                  onClick={() => act("dismiss", "release-request/dismiss", {}, "Request dismissed")}>
                  Keep them
                </Button>
              )}
              {requested && !visit?.confirmed_at && visit && (
                <Button size="sm" variant="outline" className="h-7 text-[11px]" disabled={!!busy}
                  onClick={() => act("visited", "mark-visited", {}, "Visit recorded")}>
                  Mark visited
                </Button>
              )}
              {reported && (
                <Button size="sm" variant="outline" className="h-7 text-[11px]" disabled={!!busy}
                  onClick={() => act("keep", "no-show/dismiss", {}, "Visit kept")}>
                  Visit stands
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {cancellation && active && !released && !requested && !visit?.confirmed_at && (
        <div className="space-y-2">
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2}
            placeholder="Why should this creator be released?" className="text-xs" />
          <Button size="sm" variant="outline" className="h-7 text-[11px]" disabled={!!busy || !reason.trim()}
            onClick={() => act("ask", "release-request", { kind: "cancel", cancelled_by: "team", reason: reason.trim() },
              "Release request sent to the founder")}>
            {busy === "ask" && <Loader2 className="h-3 w-3 mr-1 animate-spin" />} Ask to release
          </Button>
        </div>
      )}
    </div>
  )
}
