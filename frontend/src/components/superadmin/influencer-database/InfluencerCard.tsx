"use client"

/**
 * One creator, as a tile: the picture is the object.
 *
 * A 3:4 photo (their latest post from our CDN, else their avatar, else the initial) with
 * followers and engagement set big on a scrim, then a strip of the next three posts, then
 * size band, country, categories and the price line by role. The whole tile opens the
 * creator; the pencil is the only other action.
 *
 * Rates are gated: talent see what we pay, account management what we charge, leadership
 * also the margin. A viewer outside a scope gets no line at all.
 */
import type { MouseEvent } from "react"
import { BadgeCheck, Pencil } from "lucide-react"
import {
  STATUS_OPTIONS,
  computeMarginPercent,
  type MasterInfluencer,
} from "@/types/influencerDatabase"
import { cdnAvatar } from "@/lib/avatar"
import { Money, count } from "./Money"
import { useMoneyColumns } from "./useMoneyColumns"
import { CreatorPeek, creatorHref } from "./CreatorPeek"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface InfluencerCardProps {
  influencer: MasterInfluencer
  onViewDetails: (influencer: MasterInfluencer) => void
  onEditDetails: (influencer: MasterInfluencer) => void
}

const SELL_KEYS = [
  "sell_post_aed_cents", "sell_story_aed_cents", "sell_reel_aed_cents", "sell_carousel_aed_cents",
  "sell_video_aed_cents", "sell_tiktok_video_aed_cents", "sell_youtube_video_aed_cents",
] as const
const COST_KEYS = [
  "cost_post_aed_cents", "cost_story_aed_cents", "cost_reel_aed_cents", "cost_carousel_aed_cents",
  "cost_video_aed_cents",
] as const

function lowest(inf: MasterInfluencer, keys: readonly string[]): number | null {
  const vals = keys
    .map((k) => (inf as unknown as Record<string, number | null | undefined>)[k])
    .filter((v): v is number => typeof v === "number" && v > 0)
  return vals.length ? Math.min(...vals) : null
}

const CHIP: Record<string, { label: string; tone: string }> = {
  inactive: { label: "To price", tone: "bg-[var(--tone-warn-wash)] text-[var(--tone-warn-ink)]" },
  pending_review: { label: "Waiting review", tone: "bg-[var(--tone-warn-wash)] text-[var(--tone-warn-ink)]" },
  pending: { label: "Waiting review", tone: "bg-[var(--tone-warn-wash)] text-[var(--tone-warn-ink)]" },
  blacklisted: { label: "Off lists", tone: "bg-[var(--tone-bad-wash)] text-[var(--tone-bad-ink)]" },
}

export function InfluencerCard({ influencer: inf, onViewDetails, onEditDetails }: InfluencerCardProps) {
  const { canSeeCost, canSeeSell, canSeeMargin } = useMoneyColumns()
  const posts = inf.recent_posts ?? []
  const cover = posts[0] ?? cdnAvatar(inf.profile_image_url)
  const strip = posts.slice(1, 4)
  const chip = CHIP[inf.status] ?? null
  const statusLabel = STATUS_OPTIONS.find((s) => s.value === inf.status)?.label
  const off = inf.status === "blacklisted"
  // Never a made-up zero: a creator we have not measured shows that, not "0 followers".
  const measured = (inf.followers_count ?? 0) > 0

  const sell = canSeeSell ? lowest(inf, SELL_KEYS) : null
  const cost = canSeeCost ? lowest(inf, COST_KEYS) : null
  const margin = canSeeMargin ? computeMarginPercent(inf.cost_post_aed_cents, inf.sell_post_aed_cents) : null
  const marginInk = margin === null ? "" : margin >= 30 ? "text-[var(--tone-good-ink)]" : "text-[var(--tone-warn-ink)]"
  const showMoney = canSeeCost || canSeeSell

  return (
    <div className={cn("group relative flex flex-col", off && "opacity-60")}>
      <CreatorPeek influencer={inf}>
      <Link
        href={creatorHref(inf.username)}
        onClick={(e: MouseEvent<HTMLAnchorElement>) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
          e.preventDefault()
          onViewDetails(inf)
        }}
        aria-label={`Open @${inf.username}`}
        className="relative block aspect-[3/4] w-full overflow-hidden rounded-ds-lg bg-muted text-left outline-none ring-offset-2 ring-offset-background transition-transform duration-150 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-ring"
      >
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt=""
            loading="lazy"
            decoding="async"
            className={cn(
              "absolute inset-0 size-full object-cover object-[50%_30%] transition-transform duration-300 ease-out group-hover:scale-[1.02]",
              off && "grayscale",
            )}
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center pb-16 text-5xl font-semibold text-muted-foreground/50">
            {inf.username.slice(0, 1).toUpperCase()}
          </span>
        )}
        <span className="pointer-events-none absolute inset-0 rounded-ds-lg ring-1 ring-inset ring-black/[0.06]" />
        {cover && <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent from-45% to-black/70" />}

        {chip && (
          <span className={cn("absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-medium", chip.tone)}>
            {chip.label}
          </span>
        )}

        <span className={cn("absolute inset-x-4 bottom-4 flex flex-col", cover ? "text-white" : "text-foreground")}>
          {measured ? (<span className="flex items-end gap-4">
            <span className="flex flex-col">
              <span className="text-[40px] font-semibold leading-none tracking-[-0.02em] tabular-nums">
                {count(inf.followers_count)}
              </span>
              <span className="mt-1 text-[11px] opacity-70">followers</span>
            </span>
            {inf.engagement_rate != null && inf.engagement_rate > 0 && (
              <span className="flex flex-col">
                <span className="text-[22px] font-semibold leading-none tabular-nums">
                  {inf.engagement_rate.toFixed(1)}<span className="text-[0.6em]">%</span>
                </span>
                <span className="mt-1 text-[11px] opacity-70">engagement</span>
              </span>
            )}
          </span>) : (
            <span className="w-fit rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-foreground">Not measured yet</span>
          )}
          <span className="mt-2.5 flex items-center gap-1 text-[14px] font-semibold">
            <span dir="auto" className="truncate" title={inf.full_name ?? undefined}>
              {inf.full_name || `@${inf.username}`}
            </span>
            {inf.is_verified && <BadgeCheck className="size-3.5 shrink-0" />}
          </span>
          {inf.full_name && <span className="truncate text-[12px] opacity-70">@{inf.username}</span>}
        </span>
      </Link>
      </CreatorPeek>

      <button
        type="button"
        onClick={() => onEditDetails(inf)}
        aria-label={`Edit @${inf.username}`}
        className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-white/90 text-foreground opacity-0 shadow-sm transition-opacity focus-visible:opacity-100 group-hover:opacity-100 dark:bg-black/70"
      >
        <Pencil className="size-3.5" />
      </button>

      {strip.length === 3 && (
        <div className="mt-1 grid grid-cols-3 gap-0.5 overflow-hidden rounded-ds-control">
          {strip.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={src} alt="" loading="lazy" decoding="async"
                 className={cn("aspect-square w-full object-cover", off && "grayscale")} />
          ))}
        </div>
      )}

      <div className="mt-3 flex flex-col gap-1 px-0.5">
        <div className="flex min-w-0 items-center gap-2 text-ds-caption">
          {inf.band_label && <span className="font-medium">{inf.band_label}</span>}
          {inf.country && <span className="text-muted-foreground">{inf.country.slice(0, 2).toUpperCase()}</span>}
          {inf.categories.slice(0, 2).map((c) => (
            <span key={c} className="truncate capitalize text-muted-foreground">{c}</span>
          ))}
          {!chip && statusLabel && inf.status !== "active" && (
            <span className="ml-auto text-muted-foreground">{statusLabel}</span>
          )}
        </div>
        {showMoney && (
          <div className="flex items-baseline gap-1.5 text-ds-caption">
            {canSeeSell ? (
              sell != null ? (
                <><span className="text-muted-foreground">from</span><span className="font-semibold tabular-nums"><Money cents={sell} /></span></>
              ) : <span className="text-muted-foreground">No price</span>
            ) : cost != null ? (
              <><span className="text-muted-foreground">we pay from</span><span className="font-semibold tabular-nums"><Money cents={cost} /></span></>
            ) : <span className="text-muted-foreground">No cost yet</span>}
            {margin !== null && (
              <span className={cn("ml-auto tabular-nums", marginInk)}>{margin.toFixed(0)}% margin</span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
