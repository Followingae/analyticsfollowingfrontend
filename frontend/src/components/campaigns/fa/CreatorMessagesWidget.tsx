"use client"

/**
 * Creator messages, always one click away (5 Dec 2026).
 *
 * A small launcher in the bottom-right corner of every dashboard page. It opens a popup of the
 * brand's conversations with creators on their App campaigns, newest first, with unread counts;
 * a row opens the chat panel on top of whatever page the brand is on.
 *
 * Superadmins get every conversation on the platform (search, brand name, removed and paused
 * marks) and the same panel with remove / restore / pause controls.
 *
 * Shown to any brand with an approved creator on a running App campaign, even before the first
 * message: the popup lists those creators under "Start a conversation". (It used to appear only
 * after a first message, so Jollibee, with ten approved creators, never saw it. 5 Dec 2026.)
 * Superadmins always see it.
 */
import { useCallback, useEffect, useMemo, useState } from "react"
import { Lock, MessageCircle, Search, X } from "lucide-react"
import { motion, AnimatePresence } from "motion/react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { API_CONFIG, getAuthHeaders } from "@/config/api"
import { fetchWithAuth } from "@/utils/apiInterceptor"
import { useEnhancedAuth } from "@/contexts/EnhancedAuthContext"
import { CreatorMessagesSheet } from "./CreatorMessagesSheet"

interface Thread {
  participant_id: string
  campaign_id: string
  campaign_name?: string | null
  brand_name?: string | null
  name?: string | null
  handle?: string | null
  avatar_url?: string | null
  last_at?: string | null
  last_body?: string | null
  last_sender?: "brand" | "creator" | "team" | null
  unread?: number
  unread_brand?: number
  removed?: number
  locked?: boolean
}

const POLL_MS = 60000

function ago(iso?: string | null) {
  if (!iso) return ""
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 60) return "now"
  if (s < 3600) return `${Math.floor(s / 60)}m`
  if (s < 86400) return `${Math.floor(s / 3600)}h`
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d`
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" })
}

export function CreatorMessagesWidget() {
  const { user } = useEnhancedAuth() as { user?: { role?: string } | null }
  const role = String(user?.role ?? "")
  const isSuper = role === "superadmin" || role === "super_admin"
  const [threads, setThreads] = useState<Thread[]>([])
  const [contacts, setContacts] = useState<Thread[]>([])
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState("")
  const [active, setActive] = useState<Thread | null>(null)

  const load = useCallback(async () => {
    if (!user) return
    try {
      const url = isSuper ? "/api/v1/admin/fa/messages" : "/api/v1/brand/messages"
      const res = await fetchWithAuth(`${API_CONFIG.BASE_URL}${url}`, { headers: getAuthHeaders() })
      if (!res.ok) return
      const json = await res.json()
      setThreads(Array.isArray(json?.threads) ? json.threads : [])
      setContacts(Array.isArray(json?.contacts) ? json.contacts : [])
    } catch {
      /* quiet: a widget never shouts */
    }
  }, [user, isSuper])

  useEffect(() => {
    load()
    const t = setInterval(load, POLL_MS)
    return () => clearInterval(t)
  }, [load])

  useEffect(() => { if (open) load() }, [open, load])

  const unreadOf = (t: Thread) => (isSuper ? t.unread_brand : t.unread) ?? 0
  const unread = threads.reduce((n, t) => n + unreadOf(t), 0)

  const match = useCallback((t: Thread) => {
    const needle = q.trim().toLowerCase()
    return !needle || [t.name, t.handle, t.campaign_name, t.brand_name, t.last_body]
      .some((v) => String(v ?? "").toLowerCase().includes(needle))
  }, [q])
  const shown = useMemo(() => threads.filter(match), [threads, match])
  const starters = useMemo(() => contacts.filter(match), [contacts, match])

  if (!user || (!isSuper && threads.length === 0 && contacts.length === 0)) return null

  return (
    <>
      <div className="float-hide-under-sheet fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
        <AnimatePresence>
          {open ? (
            <motion.div
              key="panel"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="flex max-h-[min(560px,calc(100dvh-120px))] w-[min(380px,calc(100vw-40px))] origin-bottom-right flex-col overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-2xl"
            >
              <div className="flex shrink-0 items-start justify-between gap-3 border-b px-4 pb-3 pt-4">
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold leading-tight">Creator messages</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {isSuper ? `Every conversation on Following · ${threads.length}` : "Your approved creators reply from the Following app"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {threads.length + contacts.length > 6 ? (
                <div className="shrink-0 border-b px-3 py-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder={isSuper ? "Search creator, brand or campaign" : "Search creator or campaign"}
                      className="h-8 rounded-full border-0 bg-muted pl-8 text-[13px] shadow-none focus-visible:ring-1"
                    />
                  </div>
                </div>
              ) : null}

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5">
                {shown.map((t) => {
                  const n = unreadOf(t)
                  const display = t.name || (t.handle ? `@${t.handle}` : "Creator")
                  const prefix = t.last_sender === "creator" ? "" : t.last_sender === "team" ? "Following: " : isSuper ? "Brand: " : "You: "
                  return (
                    <button
                      key={t.participant_id}
                      type="button"
                      onClick={() => setActive(t)}
                      className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-muted/70"
                    >
                      <div className="relative shrink-0">
                        <Avatar className="h-10 w-10">
                          {t.avatar_url ? <AvatarImage src={t.avatar_url} alt="" /> : null}
                          <AvatarFallback className="text-sm">{display.replace("@", "").slice(0, 1).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        {n > 0 ? (
                          <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-popover bg-foreground" />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className={cn("truncate text-[13.5px]", n > 0 ? "font-semibold" : "font-medium")}>{display}</span>
                          <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">{ago(t.last_at)}</span>
                        </div>
                        <p className="truncate text-[11.5px] text-muted-foreground">
                          {isSuper && t.brand_name ? `${t.brand_name} · ` : ""}{t.campaign_name}
                        </p>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <p className={cn("min-w-0 flex-1 truncate text-[12.5px]", n > 0 ? "text-foreground" : "text-muted-foreground")}>
                            {prefix}{t.last_body}
                          </p>
                          {isSuper && t.locked ? <Lock className="h-3 w-3 shrink-0 text-muted-foreground" aria-label="Paused" /> : null}
                          {isSuper && (t.removed ?? 0) > 0 ? (
                            <span className="shrink-0 text-[10.5px] text-muted-foreground">{t.removed} removed</span>
                          ) : null}
                          {n > 0 ? (
                            <span className="shrink-0 rounded-full bg-foreground px-1.5 text-[10.5px] font-semibold tabular-nums leading-[18px] text-background">{n}</span>
                          ) : null}
                        </div>
                      </div>
                    </button>
                  )
                })}
                {starters.length > 0 ? (
                  <>
                    <p className={cn("px-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground", shown.length ? "pt-4" : "pt-2")}>
                      Start a conversation
                    </p>
                    {starters.map((t) => {
                      const display = t.name || (t.handle ? `@${t.handle}` : "Creator")
                      return (
                        <button
                          key={t.participant_id}
                          type="button"
                          onClick={() => setActive(t)}
                          className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition hover:bg-muted/70"
                        >
                          <Avatar className="h-9 w-9 shrink-0">
                            {t.avatar_url ? <AvatarImage src={t.avatar_url} alt="" /> : null}
                            <AvatarFallback className="text-sm">{display.replace("@", "").slice(0, 1).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13.5px] font-medium">{display}</p>
                            <p className="truncate text-[11.5px] text-muted-foreground">{t.campaign_name}</p>
                          </div>
                          <span className="shrink-0 rounded-full border px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground transition group-hover:border-foreground/20 group-hover:text-foreground">
                            Message
                          </span>
                        </button>
                      )
                    })}
                  </>
                ) : null}
                {shown.length === 0 && starters.length === 0 ? (
                  <p className="px-3 py-8 text-center text-[13px] text-muted-foreground">
                    {q ? `Nothing matches “${q}”.` : "No conversations on Following yet."}
                  </p>
                ) : null}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={() => setOpen((v) => !v)}
          whileTap={{ scale: 0.94 }}
          aria-label={unread ? `Creator messages, ${unread} unread` : "Creator messages"}
          className="relative flex h-12 items-center gap-2 rounded-full bg-foreground pl-4 pr-4 text-background shadow-xl ring-1 ring-black/5 transition hover:shadow-2xl"
        >
          {open ? <X className="h-[18px] w-[18px]" /> : <MessageCircle className="h-[18px] w-[18px]" />}
          <span className="text-[13px] font-medium">Messages</span>
          {unread > 0 && !open ? (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--brand-lime,#CDFF3A)] px-1.5 text-[11px] font-semibold tabular-nums text-[#14151A]">
              {unread}
            </span>
          ) : null}
        </motion.button>
      </div>

      {active ? (
        <CreatorMessagesSheet
          open={!!active}
          onOpenChange={(v) => { if (!v) { setActive(null); load() } }}
          campaignId={active.campaign_id}
          participantId={active.participant_id}
          name={active.name}
          handle={active.handle}
          avatarUrl={active.avatar_url}
          onRead={load}
        />
      ) : null}
    </>
  )
}
