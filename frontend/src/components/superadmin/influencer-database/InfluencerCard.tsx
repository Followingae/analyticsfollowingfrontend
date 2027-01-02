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
import { Pencil } from "lucide-react"
import {
  STATUS_OPTIONS,
  computeMarginPercent,
  type MasterInfluencer,
} from "@/types/influencerDatabase"
import { TILE_PHOTO, TileFacts, TilePhoto, TileStrip, type TileCreator } from "@/components/creator-cards/CreatorTile"
import { Money } from "./Money"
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
  const chip = CHIP[inf.status] ?? null
  const statusLabel = STATUS_OPTIONS.find((s) => s.value === inf.status)?.label
  const off = inf.status === "blacklisted"
  const tile: TileCreator = {
    username: inf.username, full_name: inf.full_name, avatar: inf.profile_image_url, followers: inf.followers_count,
    look: { posts: inf.recent_posts ?? [], engagement: inf.engagement_rate, verified: inf.is_verified, country: inf.country, band: inf.band_label, categories: inf.categories },
  }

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
        className={TILE_PHOTO}
      >
        <TilePhoto c={tile} chip={chip} off={off} />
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

      <TileStrip posts={inf.recent_posts ?? undefined} off={off} />

      <div className="mt-3 flex flex-col gap-1 px-0.5">
        <TileFacts look={tile.look} end={!chip && statusLabel && inf.status !== "active" && <span className="ml-auto text-muted-foreground">{statusLabel}</span>} />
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
