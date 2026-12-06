"use client"

/**
 * Brand <-> creator messages on an App campaign (5 Dec 2026).
 *
 * One quiet thread per enrolled creator. The brand writes here, the creator gets a push and
 * replies in the Following app. Our team can open the same thread and answers as
 * "Following team". Contact details are refused by the server, so the work stays here.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { ArrowUp, EyeOff, Loader2, Lock, LockOpen, RotateCcw, ShieldCheck } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { API_CONFIG, getAuthHeaders } from "@/config/api"
import { fetchWithAuth } from "@/utils/apiInterceptor"

export interface CampaignMessage {
  id: string
  sender: "brand" | "creator" | "team"
  body: string
  created_at: string
  read_by_creator_at: string | null
  read_by_brand_at: string | null
  removed_at?: string | null
}

interface ThreadResponse {
  can_send: boolean
  closed_reason: string | null
  viewer: "brand" | "team"
  /** Superadmins see removed messages (marked) and can remove, restore and pause. */
  superadmin?: boolean
  locked?: boolean
  creator: { name?: string | null; handle?: string | null }
  messages: CampaignMessage[]
}

const POLL_MS = 15000

const base = (campaignId: string, participantId: string) =>
  `${API_CONFIG.BASE_URL}/api/v1/campaigns/${campaignId}/participants/${participantId}/messages`

function dayLabel(iso: string) {
  const d = new Date(iso)
  const today = new Date()
  const y = new Date(); y.setDate(today.getDate() - 1)
  if (d.toDateString() === today.toDateString()) return "Today"
  if (d.toDateString() === y.toDateString()) return "Yesterday"
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })
}

const timeLabel = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })

function Bubble({ m, viewer, last, admin, onModerate }: {
  m: CampaignMessage; viewer: "brand" | "team"; last: boolean
  admin?: boolean; onModerate?: (m: CampaignMessage, action: "remove" | "restore") => void
}) {
  const theirs = m.sender === "creator"
  const removed = !!m.removed_at
  const label = m.sender === "team" ? "Following team" : m.sender === "brand" && viewer === "team" ? "Brand" : null
  return (
    <div className={cn("group flex flex-col gap-1", theirs ? "items-start" : "items-end")}>
      {label ? <span className="px-1 text-[11px] font-medium text-muted-foreground">{label}</span> : null}
      <div className={cn("flex max-w-[88%] items-center gap-1.5", theirs ? "flex-row" : "flex-row-reverse")}>
        <div
          className={cn(
            "whitespace-pre-wrap break-words rounded-[20px] px-4 py-2.5 text-[14px] leading-relaxed",
            theirs && "rounded-bl-md bg-muted text-foreground",
            m.sender === "brand" && "rounded-br-md bg-foreground text-background",
            m.sender === "team" && "rounded-br-md bg-[var(--tone-info-wash)] text-foreground ring-1 ring-[var(--tone-info-dot)]/30",
            removed && "bg-transparent text-muted-foreground line-through ring-1 ring-dashed ring-border",
          )}
        >
          {m.body}
        </div>
        {admin && onModerate ? (
          <button
            type="button"
            onClick={() => onModerate(m, removed ? "restore" : "remove")}
            title={removed ? "Restore: both sides see it again" : "Remove: hidden from the brand and the creator"}
            className="shrink-0 rounded-full p-1.5 text-muted-foreground opacity-0 transition hover:bg-muted hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100"
          >
            {removed ? <RotateCcw className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          </button>
        ) : null}
      </div>
      {removed ? <span className="px-1 text-[11px] font-medium text-[var(--tone-danger-dot,#b42318)]">Removed, hidden from both sides</span> : null}
      {last && !removed ? (
        <span className="px-1 text-[11px] tabular-nums text-muted-foreground">
          {timeLabel(m.created_at)}
          {!theirs ? (m.read_by_creator_at ? " · Seen" : " · Sent") : ""}
        </span>
      ) : null}
    </div>
  )
}

export function CreatorMessagesSheet({
  open,
  onOpenChange,
  campaignId,
  participantId,
  name,
  handle,
  avatarUrl,
  onRead,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  campaignId: string
  participantId: string
  name?: string | null
  handle?: string | null
  avatarUrl?: string | null
  /** Called after the thread is opened (the server marks creator messages read). */
  onRead?: () => void
}) {
  const [data, setData] = useState<ThreadResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [draft, setDraft] = useState("")
  const [sending, setSending] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLTextAreaElement>(null)
  // A ref, so a parent passing a fresh callback each render does not restart loading.
  const onReadRef = useRef(onRead)
  onReadRef.current = onRead

  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true)
    try {
      const res = await fetchWithAuth(base(campaignId, participantId), { headers: getAuthHeaders() })
      if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.detail || "Could not load messages")
      const json: ThreadResponse = await res.json()
      setData(json)
      onReadRef.current?.()
    } catch (e) {
      if (!quiet) toast.error((e as Error).message)
    } finally {
      if (!quiet) setLoading(false)
    }
  }, [campaignId, participantId])

  useEffect(() => {
    if (!open) return
    setData(null)
    load()
    const t = setInterval(() => load(true), POLL_MS)
    return () => clearInterval(t)
  }, [open, load])

  const count = data?.messages.length ?? 0
  useLayoutEffect(() => {
    if (open) end.current?.scrollIntoView({ block: "end" })
  }, [open, count])

  const send = async () => {
    const body = draft.trim()
    if (!body || sending) return
    setSending(true)
    try {
      const res = await fetchWithAuth(base(campaignId, participantId), {
        method: "POST",
        headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.detail || "That did not send")
      setData((d) => (d ? { ...d, messages: [...d.messages, json.message] } : d))
      setDraft("")
      box.current?.focus()
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setSending(false)
    }
  }

  const moderate = async (m: CampaignMessage, action: "remove" | "restore") => {
    try {
      const res = await fetchWithAuth(`${API_CONFIG.BASE_URL}/api/v1/admin/fa/messages/${m.id}/${action}`, {
        method: "POST", headers: getAuthHeaders(),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.detail || "Could not change that message")
      setData((d) => d ? { ...d, messages: d.messages.map((x) => x.id === m.id ? { ...x, removed_at: action === "remove" ? new Date().toISOString() : null } : x) } : d)
      toast.success(action === "remove" ? "Removed for the brand and the creator" : "Restored")
    } catch (e) { toast.error((e as Error).message) }
  }

  const toggleLock = async () => {
    if (!data) return
    const locked = !data.locked
    try {
      const res = await fetchWithAuth(`${API_CONFIG.BASE_URL}/api/v1/admin/fa/messages/campaigns/${campaignId}/lock`, {
        method: "POST", headers: { ...getAuthHeaders(), "Content-Type": "application/json" }, body: JSON.stringify({ locked }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.detail || "Could not change that")
      setData((d) => d ? { ...d, locked } : d)
      toast.success(locked ? "Messages paused on this campaign" : "Messages reopened on this campaign")
    } catch (e) { toast.error((e as Error).message) }
  }

  const display = name || (handle ? `@${handle}` : "Creator")
  const messages = data?.messages ?? []
  const canSend = !!data?.can_send

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex h-dvh w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
        <SheetHeader className="shrink-0 space-y-0 border-b px-5 py-4 text-left">
          <div className="flex items-center gap-3 pr-6">
            <Avatar className="h-10 w-10">
              {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
              <AvatarFallback>{display.replace("@", "").slice(0, 1).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <SheetTitle className="truncate text-base leading-tight">{display}</SheetTitle>
              <SheetDescription className="mt-0.5 truncate text-xs">
                {handle && name ? `@${handle} · ` : ""}Replies in the Following app
              </SheetDescription>
            </div>
            {data?.superadmin ? (
              <Button
                variant="outline"
                size="sm"
                className="h-8 shrink-0 gap-1.5 rounded-full text-xs"
                onClick={toggleLock}
                title={data.locked ? "Reopen messages on this whole campaign" : "Pause messages on this whole campaign (superadmins can still write)"}
              >
                {data.locked ? <LockOpen className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                {data.locked ? "Reopen" : "Pause"}
              </Button>
            ) : null}
          </div>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">
          {loading && !data ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-1.5 px-6 text-center">
              <p className="text-sm font-medium">Start the conversation</p>
              <p className="text-[13px] leading-relaxed text-muted-foreground">
                {display} gets a notification on their phone and answers here.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {messages.map((m, i) => {
                const prev = messages[i - 1]
                const next = messages[i + 1]
                const newDay = !prev || new Date(prev.created_at).toDateString() !== new Date(m.created_at).toDateString()
                const lastOfRun = !next || next.sender !== m.sender ||
                  new Date(next.created_at).getTime() - new Date(m.created_at).getTime() > 5 * 60 * 1000
                return (
                  <div key={m.id}>
                    {newDay ? (
                      <div className="my-4 text-center text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                        {dayLabel(m.created_at)}
                      </div>
                    ) : null}
                    <Bubble m={m} viewer={data?.viewer ?? "brand"} last={lastOfRun} admin={!!data?.superadmin} onModerate={moderate} />
                  </div>
                )
              })}
            </div>
          )}
          <div ref={end} />
        </div>

        <div className="shrink-0 border-t bg-background px-4 pb-4 pt-3">
          {canSend ? (
            <>
              <div className="flex items-end gap-2 rounded-[22px] border bg-card py-1.5 pl-4 pr-1.5 focus-within:ring-2 focus-within:ring-ring/20">
                <Textarea
                  ref={box}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send() }
                  }}
                  placeholder={`Message ${display}`}
                  rows={1}
                  maxLength={2000}
                  className="max-h-36 min-h-0 flex-1 resize-none border-0 bg-transparent px-0 py-1.5 text-[14px] shadow-none focus-visible:ring-0"
                />
                <Button
                  size="icon"
                  className="h-8 w-8 shrink-0 rounded-full"
                  disabled={!draft.trim() || sending}
                  onClick={send}
                  aria-label="Send"
                >
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" />}
                </Button>
              </div>
              <p className="mt-2 flex items-center gap-1.5 px-1 text-[11px] text-muted-foreground">
                <ShieldCheck className="h-3 w-3" />
                {data?.locked ? "Paused for the brand and the creator. Only superadmins can write." : "Kept on Following: phone numbers, emails and handles are not sent."}
              </p>
            </>
          ) : data ? (
            <p className="px-1 py-1 text-[12.5px] text-muted-foreground">
              {data.closed_reason === "locked"
                ? "Following has paused messages on this campaign."
                : data.closed_reason === "not_enrolled"
                ? "You can message this creator once they are approved onto the campaign."
                : data.closed_reason
                  ? "Messages are for creators on the Following app."
                  : "This campaign has finished, so messages are closed."}
            </p>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}
