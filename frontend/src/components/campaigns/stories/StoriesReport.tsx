"use client"

/**
 * Stories on a campaign, for the client. A story has no link and no public numbers, so what
 * is shown is what we hold: the frames the creator posted, and the numbers read off the
 * insights screenshots they sent. A number we were not given is not shown, never as zero.
 *
 * Each creator opens in a viewer that plays like Instagram's: bars along the top, tap the
 * right half for the next frame, the left half for the one before, arrows between creators.
 */

import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Eye, Play, Users, X, Film, MousePointerClick, MessageCircle, Send, Sticker, UserRound } from "lucide-react"
import type { CampaignStory, StoryTotals, StoryPlay } from "@/services/campaignStoriesApi"

const compact = (n: number | null | undefined) =>
  n == null ? null : new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n)
const full = (n: number | null | undefined) => (n == null ? null : new Intl.NumberFormat("en").format(n))
const day = (s: string | null) =>
  s ? new Date(s + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : null

const ICON: Record<string, React.ReactNode> = {
  views: <Eye className="h-3.5 w-3.5" />, reach: <Users className="h-3.5 w-3.5" />,
  replies: <MessageCircle className="h-3.5 w-3.5" />, shares: <Send className="h-3.5 w-3.5" />,
  link_clicks: <MousePointerClick className="h-3.5 w-3.5" />, sticker_taps: <Sticker className="h-3.5 w-3.5" />,
  profile_visits: <UserRound className="h-3.5 w-3.5" />,
}
const LABEL: Record<string, string> = {
  views: "Views", reach: "Accounts reached", replies: "Replies", shares: "Shares",
  link_clicks: "Link clicks", sticker_taps: "Sticker taps", profile_visits: "Profile visits",
}
const ORDER = ["views", "reach", "link_clicks", "sticker_taps", "replies", "shares", "profile_visits"] as const

function Avatar({ s, size = 40 }: { s: CampaignStory; size?: number }) {
  return s.avatar
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={s.avatar} alt="" style={{ width: size, height: size }} className="shrink-0 rounded-full object-cover" />
    : <span style={{ width: size, height: size }}
            className="grid shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold uppercase">
        {s.username.slice(0, 2)}
      </span>
}

function Frame({ f, className = "" }: { f: { url: string; kind?: string }; className?: string }) {
  const video = !(f as { item_id?: string }).item_id && (f.kind === "video" || /\.(mp4|mov|webm)(\?|$)/i.test(f.url))
  return video
    ? <video src={f.url + "#t=0.1"} muted playsInline preload="metadata" className={`h-full w-full object-cover ${className}`} />
    // eslint-disable-next-line @next/next/no-img-element
    : <img src={f.url} alt="" loading="lazy" className={`h-full w-full object-cover ${className}`} />
}

/* ── The viewer ───────────────────────────────────────────────────────────────────────── */

const IMAGE_MS = 5000

type Play = (itemId: string) => Promise<StoryPlay | null>

function StoryViewer({ stories, start, onClose, play }: { stories: CampaignStory[]; start: number; onClose: () => void; play?: Play }) {
  const [ci, setCi] = useState(start)
  const [fi, setFi] = useState(0)
  const [progress, setProgress] = useState(0)
  const [paused, setPaused] = useState(false)
  const vidRef = useRef<HTMLVideoElement | null>(null)
  const s = stories[ci]
  const frames = s?.frames ?? []
  const f = frames[fi]
  const isVideo = !!f && (f.kind === "video" || /\.(mp4|mov|webm)(\?|$)/i.test(f.url))
  const fromFrameio = !!f?.item_id

  /* Frame.io files play from Frame.io: a fresh signed stream per view, HLS where it can. */
  useEffect(() => {
    const v = vidRef.current
    if (!v || !f?.item_id || !isVideo || !play) return
    let cancelled = false
    let hls: { destroy: () => void } | null = null
    play(f.item_id).then(async (m) => {
      if (cancelled || !m || !vidRef.current) return
      const el = vidRef.current
      if (m.hls && el.canPlayType("application/vnd.apple.mpegurl")) { el.src = m.hls }
      else if (m.hls) {
        const { default: Hls } = await import("hls.js")
        if (cancelled) return
        if (Hls.isSupported()) {
          const h = new Hls({ enableWorker: true }); h.loadSource(m.hls); h.attachMedia(el); hls = h
          h.on(Hls.Events.ERROR, (_e, d) => { if (d?.fatal && m.mp4) { h.destroy(); el.src = m.mp4 } })
        } else if (m.mp4) el.src = m.mp4
      } else if (m.mp4) el.src = m.mp4
      void el.play().catch(() => {})
    }).catch(() => {})
    return () => { cancelled = true; hls?.destroy() }
  }, [f?.item_id, isVideo, play]) // eslint-disable-line react-hooks/exhaustive-deps

  const next = useCallback(() => {
    if (fi < frames.length - 1) { setFi(fi + 1); setProgress(0); return }
    if (ci < stories.length - 1) { setCi(ci + 1); setFi(0); setProgress(0); return }
    onClose()
  }, [fi, frames.length, ci, stories.length, onClose])
  const prev = useCallback(() => {
    if (fi > 0) { setFi(fi - 1); setProgress(0); return }
    if (ci > 0) { setCi(ci - 1); setFi(0); setProgress(0) }
  }, [fi, ci])
  const jump = (d: number) => {
    const n = ci + d
    if (n >= 0 && n < stories.length) { setCi(n); setFi(0); setProgress(0) }
  }

  /* Images run on a clock; videos report their own progress and advance when they end. */
  useEffect(() => {
    if (!f || isVideo || paused) return
    const t0 = Date.now() - progress * IMAGE_MS
    const id = setInterval(() => {
      const p = (Date.now() - t0) / IMAGE_MS
      if (p >= 1) { clearInterval(id); next() } else setProgress(p)
    }, 50)
    return () => clearInterval(id)
  }, [f, isVideo, paused, next]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const v = vidRef.current
    if (!v) return
    if (paused) v.pause(); else void v.play().catch(() => {})
  }, [paused, f])

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      else if (e.key === "ArrowRight") next()
      else if (e.key === "ArrowLeft") prev()
      else if (e.key === " ") { e.preventDefault(); setPaused((p) => !p) }
    }
    window.addEventListener("keydown", k)
    document.body.style.overflow = "hidden"
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = "" }
  }, [next, prev, onClose])

  if (!s) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95" onClick={onClose}>
      <button aria-label="Close" onClick={onClose}
              className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
        <X className="h-5 w-5" />
      </button>
      {ci > 0 && (
        <button aria-label="Previous creator" onClick={(e) => { e.stopPropagation(); jump(-1) }}
                className="absolute left-4 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:grid">
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}
      {ci < stories.length - 1 && (
        <button aria-label="Next creator" onClick={(e) => { e.stopPropagation(); jump(1) }}
                className="absolute right-4 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:grid">
          <ChevronRight className="h-6 w-6" />
        </button>
      )}

      <div className="relative aspect-[9/16] h-[min(92vh,calc(100vw*16/9))] max-w-full overflow-hidden rounded-2xl bg-neutral-900"
           onClick={(e) => e.stopPropagation()}
           onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)}
           onPointerLeave={() => setPaused(false)}>
        {f ? (
          isVideo
            ? <video key={f.item_id ?? f.url} ref={vidRef} src={fromFrameio ? undefined : f.url} poster={fromFrameio ? f.url : undefined} autoPlay playsInline className="h-full w-full object-cover"
                     onTimeUpdate={(e) => { const v = e.currentTarget; if (v.duration) setProgress(v.currentTime / v.duration) }}
                     onEnded={next} />
            // eslint-disable-next-line @next/next/no-img-element
            : <img key={f.url} src={f.url} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center px-8 text-center text-sm text-white/70">
            The frames for @{s.username} are being added.
          </div>
        )}

        {/* bars + who */}
        <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent p-3 pb-10">
          <div className="flex gap-1">
            {(frames.length ? frames : [null]).map((_, i) => (
              <div key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
                <div className="h-full bg-white"
                     style={{ width: `${i < fi ? 100 : i === fi ? Math.round(progress * 100) : 0}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2.5 text-white">
            <Avatar s={s} size={32} />
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">@{s.username}</div>
              {s.posted_on && <div className="text-[11px] text-white/70">{day(s.posted_on)}</div>}
            </div>
          </div>
        </div>

        {/* tap zones */}
        <button aria-label="Previous frame" className="absolute inset-y-0 left-0 w-1/3" onClick={prev} />
        <button aria-label="Next frame" className="absolute inset-y-0 right-0 w-2/3" onClick={next} />

        {/* this creator's numbers, or the estimate when we were given none */}
        {Object.keys(s.metrics).length === 0 && s.estimate && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-4 pt-12 text-white">
            <span className="flex items-center gap-1.5 text-xs">
              <Eye className="h-3.5 w-3.5" /><b className="tabular-nums">~{compact(s.estimate.views_per_story)}</b>
              <span className="text-white/70">estimated views per story</span>
            </span>
          </div>
        )}
        {Object.keys(s.metrics).length > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-4 pt-12">
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-white">
              {ORDER.filter((k) => s.metrics[k] != null).map((k) => (
                <span key={k} className="flex items-center gap-1.5 text-xs">
                  {ICON[k]}<b className="tabular-nums">{full(s.metrics[k])}</b>
                  <span className="text-white/70">{LABEL[k].toLowerCase()}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ── The section ──────────────────────────────────────────────────────────────────────── */

export function StoriesReport({ stories, totals, play, brief }: {
  stories: CampaignStory[]; totals: StoryTotals | null; play?: Play
  /** Inside a year report: four figures, each entry's note on its card, no analytics table. */
  brief?: boolean
}) {
  const [open, setOpen] = useState<number | null>(null)
  if (!stories.length) return null

  const n = stories.length
  const hasReal = ORDER.some((k) => totals?.[k] != null)
  const tiles: { label: string; value: string | null; sub?: string | null; icon: React.ReactNode; est?: boolean }[] = [
    { label: "Creators", value: full(totals?.creators ?? n), icon: <Users className="h-3.5 w-3.5" />, sub: totals?.frames ? `${full(totals.frames)} story frames` : null },
    { label: "Combined followers", value: compact(totals?.combined_followers ?? null), icon: <Users className="h-3.5 w-3.5" />,
      sub: "Potential audience across the creators" },
    ...(!hasReal ? [
      { label: "Estimated story reach", est: true, icon: <Eye className="h-3.5 w-3.5" />,
        value: totals?.est_reach ? compact(totals.est_reach) : null,
        sub: totals?.est_reach_low ? `${compact(totals.est_reach_low)} to ${compact(totals.est_reach_high)} people per story` : null },
      { label: "Estimated story views", est: true, icon: <Play className="h-3.5 w-3.5" />,
        value: totals?.est_total_views ? compact(totals.est_total_views) : null,
        sub: totals?.frames ? `across ${full(totals.frames)} story frames` : null },
    ] : []),
    { label: "Avg engagement rate", icon: <Eye className="h-3.5 w-3.5" />,
      value: totals?.avg_engagement_rate != null ? `${totals.avg_engagement_rate.toFixed(2)}%` : null,
      sub: totals?.avg_engagement_rate_from != null && totals.avg_engagement_rate_from < n
        ? `measured on ${totals.avg_engagement_rate_from} of ${n} creators` : "measured on their recent posts" },
    { label: "Typical reel views, combined", icon: <Play className="h-3.5 w-3.5" />,
      value: compact(totals?.typical_reel_views ?? null),
      sub: "median views per reel, added across creators" },
    { label: "Story frames", value: totals?.frames ? full(totals.frames) : null, icon: <Film className="h-3.5 w-3.5" /> },
    ...ORDER.map((k) => ({
      label: LABEL[k],
      value: full(totals?.[k] ?? null),
      icon: ICON[k],
      sub: totals && (totals[`${k}_from`] ?? 0) < stories.length
        ? `from ${totals[`${k}_from`]} of ${stories.length} creators` : null,
    })),
  ].filter((t) => t.value != null).slice(0, brief ? 4 : undefined)

  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className={`${brief ? "text-2xl" : "text-lg"} font-semibold tracking-tight`}>Stories</h2>
          <p className="text-xs text-muted-foreground">
            {brief ? "Tap a creator to watch. Story views are estimates."
              : "Tap a creator to watch their stories. Story views are estimates; creator analytics are measured."}
          </p>
        </div>
      </div>

      <div className={`grid gap-3 sm:grid-cols-2 lg:grid-cols-4 ${brief ? "grid-cols-2" : ""}`}>
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl border bg-card p-5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              {t.icon}{t.label}
              {t.est && !brief && <span className="ml-auto rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700">Estimate</span>}
            </div>
            <div className="mt-1.5 text-2xl font-semibold tabular-nums">{t.value}</div>
            {t.sub && <div className="mt-0.5 text-xs text-muted-foreground">{t.sub}</div>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {stories.map((s, i) => (
          <button key={s.id} type="button" onClick={() => setOpen(i)}
                  className="group text-left">
            <div className="relative aspect-[9/16] overflow-hidden rounded-2xl border bg-muted">
              {s.frames[0]
                ? <Frame f={s.frames[0]} className="transition duration-500 group-hover:scale-[1.03]" />
                : <div className="grid h-full place-items-center p-4 text-center text-xs text-muted-foreground">Frames on the way</div>}
              <div className="absolute inset-x-0 top-0 flex items-center gap-2 bg-gradient-to-b from-black/60 to-transparent p-2.5 pb-8 text-white">
                <span className="rounded-full p-[2px] ring-2 ring-pink-500"><Avatar s={s} size={28} /></span>
                <span className="truncate text-xs font-semibold">@{s.username}</span>
              </div>
              {brief && s.note && (
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium text-black">{s.note}</span>
              )}
              {s.frames.length > 0 && (
                <span className="absolute bottom-2.5 right-2.5 flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white">
                  <Play className="h-3 w-3" />{s.frames.length}
                </span>
              )}
            </div>
            <div className="mt-2 px-0.5">
              <div className="truncate text-sm font-medium">{s.full_name || `@${s.username}`}</div>
              <div className="flex flex-wrap gap-x-2 text-xs text-muted-foreground tabular-nums">
                {s.followers != null && <span>{compact(s.followers)} followers</span>}
                {s.metrics.views != null && <span>· {compact(s.metrics.views)} views</span>}
                {s.metrics.views == null && s.metrics.reach != null && <span>· {compact(s.metrics.reach)} reached</span>}
                {s.metrics.views == null && s.metrics.reach == null && s.estimate && <span>· ~{compact(s.estimate.views_per_story)} est. views</span>}
              </div>
            </div>
          </button>
        ))}
      </div>

      {brief && totals?.estimate_method && (
        <p className="text-xs leading-relaxed text-muted-foreground">{totals.estimate_method}</p>
      )}

      {/* creator analytics */}
      {!brief && <div className="space-y-3 pt-4">
        <div>
          <h3 className="text-base font-semibold tracking-tight">Creator analytics</h3>
          <p className="text-xs text-muted-foreground">
            Measured on each creator&apos;s recent public posts. Estimated story views are marked as estimates.
          </p>
        </div>
        <div className="overflow-x-auto rounded-2xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 text-left font-medium">Creator</th>
                <th className="px-4 py-2.5 text-left font-medium">Category</th>
                <th className="px-4 py-2.5 text-right font-medium">Followers</th>
                <th className="px-4 py-2.5 text-right font-medium">Engagement rate</th>
                <th className="px-4 py-2.5 text-right font-medium">Typical reel views</th>
                <th className="px-4 py-2.5 text-right font-medium">Typical likes</th>
                <th className="px-4 py-2.5 text-right font-medium">Posts a week</th>
                <th className="px-4 py-2.5 text-right font-medium">Views per story <span className="text-amber-700">(est.)</span></th>
              </tr>
            </thead>
            <tbody>
              {stories.map((s) => {
                const a = s.analytics
                const dash = <span className="text-muted-foreground">-</span>
                return (
                  <tr key={s.id} className="border-t">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar s={s} size={32} />
                        <div className="min-w-0">
                          <div className="truncate font-medium">@{s.username}</div>
                          {s.full_name && <div className="max-w-[180px] truncate text-xs text-muted-foreground">{s.full_name}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize">{a?.category || dash}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{s.followers != null ? compact(s.followers) : dash}</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {a?.engagement_rate != null ? `${a.engagement_rate.toFixed(2)}%` : <span className="text-xs text-muted-foreground">likes hidden</span>}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{a?.median_views != null ? compact(a.median_views) : dash}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{a?.median_likes != null ? compact(a.median_likes) : dash}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{a?.posts_per_week != null ? a.posts_per_week.toFixed(1) : dash}</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {s.metrics.views != null ? full(s.metrics.views)
                        : s.estimate ? <span title={`${full(s.estimate.views_per_story_low)} to ${full(s.estimate.views_per_story_high)}`}>~{compact(s.estimate.views_per_story)}</span> : dash}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {totals?.estimate_method && (
          <p className="text-[11px] leading-relaxed text-muted-foreground">{totals.estimate_method}</p>
        )}
      </div>}

      {open != null && <StoryViewer stories={stories} start={open} onClose={() => setOpen(null)} play={play} />}
    </section>
  )
}
