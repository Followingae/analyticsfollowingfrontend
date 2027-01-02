"use client"

/**
 * The creator card, one for the whole platform: a tall photo (their latest post from our CDN, else
 * their avatar, else the initial) with followers and engagement set big on it, a strip of the next
 * three posts, then size, country, categories and one line of the page's own.
 * InfluencerCard (All creators) is made of these parts; ScoutOutreach and Creators use CreatorTile.
 */
import * as React from "react"
import { useState } from "react"
import { BadgeCheck } from "lucide-react"
import { cdnAvatar } from "@/lib/avatar"
import { count } from "@/components/superadmin/influencer-database/Money"
import { cn } from "@/lib/utils"

/** What a card can show beyond a name, a photo and a follower count. All of it optional. */
export interface CreatorLook {
  posts?: string[]; engagement?: number | null; verified?: boolean; country?: string | null; band?: string | null; categories?: string[]
}
export interface TileCreator { username: string; full_name?: string | null; avatar?: string | null; followers?: number | null; look?: CreatorLook }

/** "AE", "UAE" and "United Arab Emirates" are all on file; cutting to two letters made the UAE read "UA". */
const place = (c: string) => ({ ae: "UAE", uae: "UAE", "united arab emirates": "UAE", sa: "KSA", ksa: "KSA", "saudi arabia": "KSA" } as Record<string, string>)[c.trim().toLowerCase()] ?? (c.length <= 3 ? c.toUpperCase() : c)

export const TILE_GRID = "grid grid-flow-row-dense grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))]"
export const TILE_PHOTO = "relative block aspect-[3/4] w-full overflow-hidden rounded-ds-lg bg-muted text-left outline-none ring-offset-2 ring-offset-background transition-transform duration-150 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-ring"

/** Everything inside the photo; the caller decides whether it is a link or a button. */
export function TilePhoto({ c, chip, off }: { c: TileCreator; chip?: { label: string; tone: string } | null; off?: boolean }) {
  const [bad, setBad] = useState(0)
  // A post that no longer loads gives way to the avatar, and the avatar to the initial.
  const cover = [c.look?.posts?.[0], cdnAvatar(c.avatar)].filter((x): x is string => !!x)[bad]
  const measured = (c.followers ?? 0) > 0, er = c.look?.engagement
  return (
    <>
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={cover} alt="" loading="lazy" decoding="async" onError={() => setBad(n => n + 1)}
             className={cn("absolute inset-0 size-full object-cover object-[50%_30%] transition-transform duration-300 ease-out group-hover:scale-[1.02]", off && "grayscale")} />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center pb-16 text-5xl font-semibold text-muted-foreground/50">{(c.username || c.full_name || "?").slice(0, 1).toUpperCase()}</span>
      )}
      <span className="pointer-events-none absolute inset-0 rounded-ds-lg ring-1 ring-inset ring-black/[0.06]" />
      {cover && <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent from-45% to-black/70" />}
      {chip && <span className={cn("absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-medium", chip.tone)}>{chip.label}</span>}
      <span className={cn("absolute inset-x-3 bottom-3 flex flex-col sm:inset-x-4 sm:bottom-4", cover ? "text-white" : "text-foreground")}>
        {measured ? (
          <span className="flex items-end gap-2.5 sm:gap-4">
            <span className="flex flex-col">
              <span className="text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums sm:text-[40px]">{count(c.followers!)}</span>
              <span className="mt-1 text-[11px] opacity-70">followers</span>
            </span>
            {er != null && er >= 0.05 && (
              <span className="flex flex-col">
                <span className="text-[16px] font-semibold leading-none tabular-nums sm:text-[22px]">{er.toFixed(1)}<span className="text-[0.6em]">%</span></span>
                <span className="mt-1 text-[11px] opacity-70"><span className="sm:hidden">engaged</span><span className="hidden sm:inline">engagement</span></span>
              </span>
            )}
          </span>
        ) : <span className="w-fit rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-foreground">Not measured yet</span>}
        <span className="mt-2.5 flex items-center gap-1 text-[14px] font-semibold">
          <span dir="auto" className="truncate" title={c.full_name ?? undefined}>{c.full_name || (c.username ? `@${c.username}` : "No handle yet")}</span>
          {c.look?.verified && <BadgeCheck className="size-3.5 shrink-0" />}
        </span>
        {c.full_name && c.username && <span className="truncate text-[12px] opacity-70">@{c.username}</span>}
      </span>
    </>
  )
}

/** The next three posts. Fewer than three: no strip at all. */
export function TileStrip({ posts, off }: { posts?: string[]; off?: boolean }) {
  const strip = (posts ?? []).slice(1, 4)
  if (strip.length < 3) return null
  return (
    <div className="mt-1 grid grid-cols-3 gap-0.5 overflow-hidden rounded-ds-control">
      {strip.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} src={src} alt="" loading="lazy" decoding="async" className={cn("aspect-square w-full object-cover", off && "grayscale")} />
      ))}
    </div>
  )
}

export function TileFacts({ look, end }: { look?: CreatorLook; end?: React.ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-2 text-ds-caption">
      {look?.band && <span className="font-medium">{look.band}</span>}
      {look?.country && <span className="truncate text-muted-foreground">{place(look.country)}</span>}
      {(look?.categories ?? []).slice(0, 2).map((x, i) => <span key={x} className={cn(i > 0 && "hidden sm:inline", "truncate capitalize text-muted-foreground")}>{x}</span>)}
      {end}
    </div>
  )
}

/** The card as a button that opens in place. `children` is the page's own line under the facts. */
export function CreatorTile({ c, open, onClick, chip, children }: {
  c: TileCreator; open: boolean; onClick: () => void; chip?: { label: string; tone: string } | null; children?: React.ReactNode
}) {
  return (
    <div className="group relative flex min-w-0 flex-col">
      <button type="button" aria-expanded={open} aria-label={c.username ? `@${c.username}` : c.full_name || "No handle yet"} onClick={onClick} className={cn(TILE_PHOTO, open && "ring-2 ring-foreground")}>
        <TilePhoto c={c} chip={chip} />
      </button>
      <TileStrip posts={c.look?.posts} />
      <div className="mt-3 flex min-w-0 flex-col gap-1.5 px-0.5">
        <TileFacts look={c.look} />
        {children && <div className="min-w-0 text-ds-caption">{children}</div>}
      </div>
    </div>
  )
}
