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
import type { CampaignStory, StoryTotals } from "@/services/campaignStoriesApi"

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
  const video = f.kind === "video" || /\.(mp4|mov|webm)(\?|$)/i.test(f.url)
  return video
    ? <video src={f.url + "#t=0.1"} muted playsInline preload="metadata" className={`h-full w-full object-cover ${className}`} />
    // eslint-disable-next-line @next/next/no-img-element
    : <img src={f.url} alt="" loading="lazy" className={`h-full w-full object-cover ${className}`} />
}

/* ── The viewer ───────────────────────────────────────────────────────────────────────── */

const IMAGE_MS = 5000

function StoryViewer({ stories, start, onClose }: { stories: CampaignStory[]; start: number; onClose: () => void }) {
  const [ci, setCi] = useState(start)
  const [fi, setFi] = useState(0)
  const [progress, setProgress] = useState(0)
  const [paused, setPaused] = useState(false)
  const vidRef = useRef<HTMLVideoElement | null>(null)
  const s = stories[ci]
  const frames = s?.frames ?? []
  const f = frames[fi]
  const isVideo = !!f && (f.kind === "video" || /\.(mp4|mov|webm)(\?|$)/i.test(f.url))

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
            ? <video key={f.url} ref={vidRef} src={f.url} autoPlay playsInline className="h-full w-full object-cover"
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

        {/* this creator's numbers */}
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

export function StoriesReport({ stories, totals }: { stories: CampaignStory[]; totals: StoryTotals | null }) {
  const [open, setOpen] = useState<number | null>(null)
  if (!stories.length) return null

  const tiles: { label: string; value: string | null; sub?: string | null; icon: React.ReactNode }[] = [
    { label: "Creators", value: full(totals?.creators ?? stories.length), icon: <Users className="h-3.5 w-3.5" />,
      sub: totals?.combined_followers ? `${compact(totals.combined_followers)} combined followers` : null },
    { label: "Story frames", value: totals?.frames ? full(totals.frames) : null, icon: <Film className="h-3.5 w-3.5" /> },
    ...ORDER.map((k) => ({
      label: LABEL[k],
      value: full(totals?.[k] ?? null),
      icon: ICON[k],
      sub: totals && (totals[`${k}_from`] ?? 0) < stories.length
        ? `from ${totals[`${k}_from`]} of ${stories.length} creators` : null,
    })),
  ].filter((t) => t.value != null)

  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Stories</h2>
          <p className="text-xs text-muted-foreground">
            Tap a creator to watch their stories. Numbers come from each creator&apos;s own story insights.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl border bg-card p-5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">{t.icon}{t.label}</div>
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
              </div>
            </div>
          </button>
        ))}
      </div>

      {open != null && <StoryViewer stories={stories} start={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
