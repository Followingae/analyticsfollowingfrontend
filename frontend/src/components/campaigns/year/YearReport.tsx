"use client"

/**
 * A YEAR of campaigns on one link. Shown when the report carries `year`; every ordinary
 * report renders exactly as before.
 *
 * Views are public counts, story views stay in the stories section where they are marked as
 * estimates, and the two audience figures are follower counts that say so in the note.
 */

import { useMemo, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ChevronDown, Clapperboard, ExternalLink, Heart, Info, Instagram, MessageCircle, Play, Radio, Users } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TikTokGlyph } from "@/components/icons/PlatformIcon"
import { StoriesReport } from "@/components/campaigns/stories/StoriesReport"
import type { CampaignReport, ReportPost, YearVideo } from "@/services/reportCampaignApi"
import type { TikTokPost } from "@/services/campaignPerformanceApi"
import type { StoryPlay } from "@/services/campaignStoriesApi"

const compact = (n: number | null | undefined) =>
  n == null ? "-" : new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n)
const headline = (n: number | null | undefined) =>
  n == null ? "-" : new Intl.NumberFormat("en", { notation: "compact", maximumSignificantDigits: 3 }).format(n)
const full = (n: number | null | undefined) => (n == null ? "-" : new Intl.NumberFormat("en").format(n))
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const day = (s: string | null) =>
  s ? new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : null

/** One published piece, whichever platform it lives on. */
interface Piece {
  id: string
  platform: "instagram" | "tiktok"
  url: string
  thumb: string | null
  handle: string
  avatar: string | null
  hostedOn: string | null
  views: number | null
  likes: number | null
  comments: number | null
  postedAt: string | null
  photo: boolean
}

const fromInstagram = (p: ReportPost): Piece => ({
  id: p.id, platform: "instagram", url: p.url, thumb: p.thumbnail,
  handle: p.creator?.username ?? "", avatar: p.creator?.avatar ?? null, hostedOn: p.hosted_on ?? null,
  views: p.plays, likes: p.likes, comments: p.comments, postedAt: p.posted_at, photo: !p.is_video,
})
const fromTikTok = (t: TikTokPost & { creator_avatar?: string | null }): Piece => {
  const handle = t.creator_username || t.tiktok_username || ""
  return {
    id: t.id, platform: "tiktok", url: t.url, thumb: t.cover_url,
    handle, avatar: t.creator_avatar ?? t.avatar_url,
    hostedOn: t.tiktok_username && t.tiktok_username !== handle ? t.tiktok_username : null,
    views: t.views, likes: t.likes, comments: t.comments, postedAt: t.posted_at, photo: false,
  }
}

function Rise({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const still = useReducedMotion()
  return (
    <motion.div className={className} initial={still ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  )
}

function Heading({ title, note, right }: { title: string; note?: string; right?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
      </div>
      {right}
    </div>
  )
}

function Who({ handle, avatar, size = "h-6 w-6", sub }: { handle: string; avatar: string | null; size?: string; sub?: string | null }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Avatar className={size}>
        <AvatarImage src={avatar ?? undefined} alt="" />
        <AvatarFallback className="text-[10px]">{handle.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium">@{handle}</span>
        {sub && <span className="block truncate text-xs text-muted-foreground">{sub}</span>}
      </span>
    </span>
  )
}

function PieceCard({ p }: { p: Piece }) {
  return (
    <a href={p.url} target="_blank" rel="noopener noreferrer" className="group block min-w-0">
      <div className="relative aspect-[9/16] overflow-hidden rounded-[18px] bg-muted">
        {p.thumb && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.thumb} alt="" loading="lazy"
               className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        )}
        <span className="absolute left-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full bg-black/55 text-white">
          {p.platform === "tiktok" ? <TikTokGlyph className="h-3.5 w-3.5" /> : <Instagram className="h-3.5 w-3.5" />}
        </span>
        <span className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full bg-black/55 text-white opacity-0 transition-opacity group-hover:opacity-100">
          <ExternalLink className="h-3.5 w-3.5" />
        </span>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-10 text-white">
          <span className="flex items-center gap-1.5 text-base font-semibold tabular-nums">
            {p.photo ? <><Heart className="h-4 w-4" />{compact(p.likes)}</> : <><Play className="h-4 w-4 fill-current" />{compact(p.views)}</>}
          </span>
        </div>
      </div>
      <div className="mt-2.5 space-y-1">
        <Who handle={p.handle} avatar={p.avatar} />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs tabular-nums text-muted-foreground">
          <span className="flex items-center gap-1"><Heart className="h-3 w-3" />{compact(p.likes)}</span>
          <span className="flex items-center gap-1"><MessageCircle className="h-3 w-3" />{compact(p.comments)}</span>
          {day(p.postedAt) && <span>{day(p.postedAt)}</span>}
        </div>
        {p.hostedOn && <div className="truncate text-xs text-muted-foreground">On @{p.hostedOn}</div>}
      </div>
    </a>
  )
}

const GRID = "grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5"

/* ── Month by month ───────────────────────────────────────────────────────────────────── */

function MonthChart({ pieces }: { pieces: Piece[] }) {
  const [by, setBy] = useState<"posts" | "views">("posts")
  const [at, setAt] = useState<number | null>(null)
  const rows = useMemo(() => MONTHS.map((m, i) => {
    const mine = pieces.filter((p) => p.postedAt && new Date(p.postedAt).getUTCMonth() === i)
    return {
      m,
      posts: mine.length,
      views: mine.filter((p) => p.platform === "instagram").reduce((s, p) => s + (p.views ?? 0), 0),
    }
  }), [pieces])
  const max = Math.max(...rows.map((r) => r[by]), 1)
  return (
    <section className="space-y-7">
      <Heading title="Month by month"
               right={
                 <Tabs value={by} onValueChange={(v: string) => setBy(v as "posts" | "views")}>
                   <TabsList>
                     <TabsTrigger value="posts">Posts</TabsTrigger>
                     <TabsTrigger value="views">Instagram plays</TabsTrigger>
                   </TabsList>
                 </Tabs>
               } />
      <div className="rounded-[28px] border bg-card p-5 sm:p-8">
        <div className="flex h-56 items-end gap-1.5 border-b sm:gap-4" role="img"
             aria-label={rows.map((r) => `${r.m} ${full(r[by])}`).join(", ")}>
          {rows.map((r, i) => (
            <div key={r.m} className="relative flex h-full flex-1 flex-col items-center justify-end"
                 onMouseEnter={() => setAt(i)} onMouseLeave={() => setAt(null)}>
              {at === i && (
                <div className="pointer-events-none absolute -top-3 z-10 whitespace-nowrap rounded-lg border bg-popover px-2.5 py-1.5 text-xs shadow-sm">
                  <b className="tabular-nums">{full(r[by])}</b>
                  <span className="text-muted-foreground"> {by === "posts" ? (r.posts === 1 ? "post" : "posts") : "plays"}</span>
                </div>
              )}
              <span className="mb-1.5 text-[10px] font-medium tabular-nums text-muted-foreground sm:text-xs">
                {r[by] ? compact(r[by]) : ""}
              </span>
              <motion.div className="w-full max-w-10 rounded-t-[4px] bg-[#5100F3]"
                          animate={{ height: `${(r[by] / max) * 78}%`, opacity: at == null || at === i ? 1 : 0.35 }}
                          initial={{ height: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
            </div>
          ))}
        </div>
        <div className="mt-2.5 flex gap-1.5 sm:gap-4">
          {rows.map((r) => (
            <span key={r.m} className="flex-1 text-center text-[10px] text-muted-foreground sm:text-xs">{r.m}</span>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── Campaigns: one opens at a time, directly under its own row ───────────────────────── */

interface Chapter { name: string; when: string; pieces: Piece[]; views: number }

function Campaigns({ chapters }: { chapters: Chapter[] }) {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <section className="space-y-7">
      <Heading title="Campaigns" note="Open one to see every post." />
      <div className="overflow-hidden rounded-[28px] border bg-card">
        {chapters.map((c, i) => {
          const on = open === i
          return (
            <div key={c.name} className="border-b last:border-b-0">
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : i)}
                      className="flex w-full items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-muted/40 sm:gap-6 sm:px-7">
                <span className="hidden shrink-0 -space-x-4 sm:flex sm:w-28">
                  {c.pieces.slice(0, 3).map((p) => (
                    <span key={p.id} className="block h-16 w-12 overflow-hidden rounded-xl border-2 border-card bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {p.thumb && <img src={p.thumb} alt="" loading="lazy" className="h-full w-full object-cover" />}
                    </span>
                  ))}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-base">{c.name.replace(/([a-z])([A-Z])/g, "$1\u200b$2")}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{c.when}</span>
                </span>
                <span className="w-14 shrink-0 text-right tabular-nums">
                  <span className="block text-base font-semibold">{c.pieces.length}</span>
                  <span className="block text-xs text-muted-foreground">{c.pieces.length === 1 ? "post" : "posts"}</span>
                </span>
                <span className="w-14 shrink-0 text-right tabular-nums sm:w-20">
                  <span className="block text-base font-semibold">{compact(c.views)}</span>
                  <span className="block text-xs text-muted-foreground">plays</span>
                </span>
                <ChevronDown className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300 ${on ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden">
                    <div className={`${GRID} px-4 pb-9 pt-3 sm:px-7`}>
                      {c.pieces.map((p) => <PieceCard key={p.id} p={p} />)}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}

/* ── Delivered videos: each plays in its own card ─────────────────────────────────────── */

function LibraryCard({ v, playing, onPlay }: { v: YearVideo; playing: boolean; onPlay: () => void }) {
  const ref = useRef<HTMLVideoElement | null>(null)
  return (
    <div className="min-w-0">
      <div className="relative aspect-[9/16] overflow-hidden rounded-[18px] bg-black">
        {playing ? (
          <video ref={ref} src={v.video} poster={v.poster} controls autoPlay playsInline className="h-full w-full object-contain" />
        ) : (
          <button type="button" onClick={onPlay} aria-label={`Play ${v.title}`} className="group h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={v.poster} alt="" loading="lazy"
                 className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-white/90 text-black transition-transform group-hover:scale-110">
                <Play className="h-5 w-5 translate-x-0.5 fill-current" />
              </span>
            </span>
          </button>
        )}
      </div>
      <div className="mt-2.5 text-sm font-medium leading-snug">{v.title}</div>
      {v.creator && <div className="truncate text-xs text-muted-foreground">@{v.creator}</div>}
    </div>
  )
}

function Library({ videos }: { videos: YearVideo[] }) {
  const groups = useMemo(() => Array.from(new Set(videos.map((v) => v.group)))
    .map((g) => ({ g, n: videos.filter((v) => v.group === g).length }))
    .sort((a, b) => b.n - a.n), [videos])
  const [group, setGroup] = useState(groups[0]?.g ?? "")
  const [all, setAll] = useState(false)
  const [playing, setPlaying] = useState<string | null>(null)
  const mine = videos.filter((v) => v.group === group)
  const shown = all ? mine : mine.slice(0, 10)
  return (
    <section className="space-y-7">
      <Heading title="Delivered videos" note="Finished videos handed over in 2026. Tap one to watch."
               right={
                 <Tabs value={group} onValueChange={(v: string) => { setGroup(v); setAll(false); setPlaying(null) }}>
                   <TabsList>
                     {groups.map((x) => (
                       <TabsTrigger key={x.g} value={x.g}>
                         {x.g.replace(" videos", "")}<span className="text-muted-foreground tabular-nums">{x.n}</span>
                       </TabsTrigger>
                     ))}
                   </TabsList>
                 </Tabs>
               } />
      <div className={GRID}>
        {shown.map((v) => (
          <LibraryCard key={v.video} v={v} playing={playing === v.video} onPlay={() => setPlaying(v.video)} />
        ))}
      </div>
      {mine.length > shown.length && (
        <div className="flex justify-center">
          <Button variant="outline" size="lg" className="rounded-full px-7" onClick={() => setAll(true)}>
            Show all {mine.length}
          </Button>
        </div>
      )}
    </section>
  )
}

/* ── Creators ─────────────────────────────────────────────────────────────────────────── */

function Creators({ pieces, brand, followers }: { pieces: Piece[]; brand: string; followers: Map<string, number | null> }) {
  const [all, setAll] = useState(false)
  const rows = useMemo(() => {
    const m = new Map<string, { handle: string; avatar: string | null; posts: number; plays: number; tiktok: number; engagement: number }>()
    for (const p of pieces) {
      if (!p.handle || p.handle === brand) continue
      const e = m.get(p.handle) ?? { handle: p.handle, avatar: p.avatar, posts: 0, plays: 0, tiktok: 0, engagement: 0 }
      e.posts += 1
      if (p.platform === "instagram") e.plays += p.views ?? 0; else e.tiktok += p.views ?? 0
      e.engagement += (p.likes ?? 0) + (p.comments ?? 0)
      e.avatar = e.avatar ?? p.avatar
      m.set(p.handle, e)
    }
    return [...m.values()].sort((a, b) => b.plays - a.plays || b.tiktok - a.tiktok)
  }, [pieces, brand])
  const shown = all ? rows : rows.slice(0, 10)
  return (
    <section className="space-y-7">
      <Heading title="Creators" />
      <div className="overflow-x-auto rounded-[28px] border bg-card">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr className="border-b">
              <th className="px-4 py-3.5 text-left font-medium sm:px-7">Creator</th>
              <th className="px-3 py-3.5 text-right font-medium">Posts</th>
              <th className="px-3 py-3.5 text-right font-medium">Instagram plays</th>
              <th className="hidden px-3 py-3.5 text-right font-medium sm:table-cell">TikTok views</th>
              <th className="hidden px-7 py-3.5 text-right font-medium sm:table-cell">Likes and comments</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((c) => (
              <tr key={c.handle} className="border-b last:border-b-0">
                <td className="max-w-44 px-4 py-3.5 sm:max-w-none sm:px-7">
                  <Who handle={c.handle} avatar={c.avatar} size="h-9 w-9"
                       sub={followers.get(c.handle) != null ? `${compact(followers.get(c.handle))} followers` : null} />
                </td>
                <td className="px-3 py-3.5 text-right tabular-nums">{c.posts}</td>
                <td className="px-3 py-3.5 text-right font-medium tabular-nums">{c.plays ? full(c.plays) : "-"}</td>
                <td className="hidden px-3 py-3.5 text-right tabular-nums sm:table-cell">{c.tiktok ? full(c.tiktok) : "-"}</td>
                <td className="hidden px-7 py-3.5 text-right tabular-nums sm:table-cell">{full(c.engagement)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > shown.length && (
        <div className="flex justify-center">
          <Button variant="outline" size="lg" className="rounded-full px-7" onClick={() => setAll(true)}>
            Show all {rows.length}
          </Button>
        </div>
      )}
    </section>
  )
}

/* ── The page ─────────────────────────────────────────────────────────────────────────── */

export function YearReport({ data, play }: { data: CampaignReport; play: (id: string) => Promise<StoryPlay | null> }) {
  const year = data.year!
  const { campaign, totals } = data
  const tiktok = data.tiktok?.totals.posts ? data.tiktok : null

  const { pieces, chapters, followers } = useMemo(() => {
    const ig = new Map(data.posts.map((p) => [p.shortcode, fromInstagram(p)]))
    const tt = new Map((data.tiktok?.posts ?? []).map((t) => [t.video_id, fromTikTok(t)]))
    const chapters: Chapter[] = year.chapters.map((c) => {
      const mine = [...c.posts.map((s) => ig.get(s)), ...c.tiktoks.map((v) => tt.get(v))].filter((x): x is Piece => !!x)
      return {
        name: c.name, when: c.when, pieces: mine.sort((a, b) => (b.views ?? 0) - (a.views ?? 0)),
        views: mine.filter((p) => p.platform === "instagram").reduce((s, p) => s + (p.views ?? 0), 0),
      }
    }).filter((c) => c.pieces.length)
    return {
      pieces: [...ig.values(), ...tt.values()],
      chapters,
      followers: new Map(data.posts.map((p) => [p.creator?.username ?? "", p.creator?.followers ?? null])),
    }
  }, [data, year])

  const top = useMemo(() => pieces.filter((p) => p.platform === "instagram" && !p.photo)
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 5), [pieces])

  const views = (totals.views ?? 0) + (tiktok?.totals.views ?? 0)
  const numbers = [
    ...(year.audience ? [{ icon: Users, label: "Creator audience", value: headline(year.audience), sub: `Followers of ${year.creators} creators`, tone: "bg-[#D3FF02] text-[#12171C]" }] : []),
    ...(year.potential_reach ? [{ icon: Radio, label: "Potential reach", value: headline(year.potential_reach), sub: "Followers of the pages that shared it", tone: "bg-[#DDF7E2] text-[#12171C]" }] : []),
    { icon: Play, label: "Video views", value: headline(views), sub: tiktok ? "Across Instagram and TikTok" : "On Instagram", tone: "border bg-card" },
    { icon: Clapperboard, label: "Videos and posts", value: full(pieces.length + year.library.length), sub: `${pieces.length} live, ${year.library.length} delivered`, tone: "border bg-card" },
  ]

  return (
    <div className="space-y-20 sm:space-y-28">
      <section className="space-y-12 pt-4 sm:pt-10">
        {year.hero ? (
          <Rise>
            <h1 className="sr-only">{campaign.name}</h1>
            <picture>
              <source media="(min-width: 768px)" srcSet={year.hero.wide} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={year.hero.tall} alt={`Following and ${campaign.brand_name}, ${year.year}`} className="w-full rounded-[28px]" />
            </picture>
            <p className="mt-8 text-center text-lg font-medium tracking-tight sm:text-xl">
              {year.creators} creators. {chapters.length} campaigns. One very fresh brand.
            </p>
          </Rise>
        ) : (
        <Rise className="flex flex-col items-center text-center">
          {campaign.brand_logo_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={campaign.brand_logo_url} alt={campaign.brand_name} className="mb-7 h-20 w-20 rounded-[18px] object-contain" />
          )}
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">{campaign.name}</h1>
          {campaign.description && <p className="mt-4 text-base text-muted-foreground">{campaign.description}</p>}
        </Rise>
        )}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {numbers.map((n, i) => (
            <Rise key={n.label} delay={i * 0.06}>
              <div className={`h-full rounded-[28px] p-5 sm:p-7 ${n.tone}`}>
                <n.icon className="h-5 w-5" />
                <div className="mt-6 text-3xl font-semibold tracking-tight tabular-nums sm:text-5xl">{n.value}</div>
                <div className="mt-1.5 text-sm font-medium">{n.label}</div>
                <div className="text-sm opacity-70">{n.sub}</div>
              </div>
            </Rise>
          ))}
        </div>
      </section>

      <Rise>
        <section className="space-y-7">
          <Heading title="Most watched" />
          <div className="-mx-6 flex snap-x scroll-px-6 gap-4 overflow-x-auto px-6 pb-2 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
            {top.map((p) => <div key={p.id} className="w-44 shrink-0 snap-start lg:w-auto"><PieceCard p={p} /></div>)}
          </div>
        </section>
      </Rise>

      <Rise><MonthChart pieces={pieces} /></Rise>
      <Campaigns chapters={chapters} />

      {(data.stories?.length ?? 0) > 0 && (
        <StoriesReport stories={data.stories!} totals={data.story_totals ?? null} play={play} brief />
      )}

      {year.library.length > 0 && <Library videos={year.library} />}
      <Creators pieces={pieces} brand={year.brand_handle} followers={followers} />

      <section className="flex gap-3 rounded-[28px] border bg-muted/30 p-5 sm:p-7">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
        <p className="text-sm leading-relaxed text-muted-foreground">
          Instagram and TikTok figures are the public counts on each post when this report was prepared.
          {year.audience ? " Creator audience and potential reach are combined follower counts, so someone who follows several creators is counted more than once." : ""}
          {(data.stories?.length ?? 0) > 0 && " Story views are estimates, because Instagram shows them only to the creator."}
        </p>
      </section>
    </div>
  )
}
