"use client"

/**
 * CreatorPeek: hover a creator (350ms, desktop) and see who they are without leaving the
 * list. Six latest posts, avatar, name, figures, rates by role, status, and Open.
 * Draws only from the list row; sections with no data are not drawn.
 */
import Link from "next/link"
import type { ReactNode } from "react"
import { ArrowUpRight, BadgeCheck } from "lucide-react"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { DELIVERABLES, STATUS_OPTIONS, type MasterInfluencer } from "@/types/influencerDatabase"
import { CreatorAvatar } from "./CreatorAvatar"
import { Money, count } from "./Money"
import { useMoneyColumns } from "./useMoneyColumns"
import { cn } from "@/lib/utils"

const STATUS_WORD: Record<string, { label: string; tone: string }> = {
  active: { label: "Ready", tone: "bg-[var(--tone-good-wash)] text-[var(--tone-good-ink)]" },
  inactive: { label: "To price", tone: "bg-[var(--tone-warn-wash)] text-[var(--tone-warn-ink)]" },
  pending: { label: "Waiting review", tone: "bg-[var(--tone-warn-wash)] text-[var(--tone-warn-ink)]" },
  pending_review: { label: "Waiting review", tone: "bg-[var(--tone-warn-wash)] text-[var(--tone-warn-ink)]" },
  blacklisted: { label: "Off lists", tone: "bg-[var(--tone-bad-wash)] text-[var(--tone-bad-ink)]" },
}

/** The one creator page for the team: full analytics with the internal panel. */
export function creatorHref(username: string): string {
  return `/creator-analytics/${encodeURIComponent(username)}`
}

function PeekBody({ inf }: { inf: MasterInfluencer }) {
  const { canSeeCost, canSeeSell } = useMoneyColumns()
  const posts = (inf.recent_posts ?? []).slice(0, 6)
  const status = STATUS_WORD[inf.status] ?? {
    label: STATUS_OPTIONS.find((s) => s.value === inf.status)?.label ?? inf.status,
    tone: "bg-muted text-muted-foreground",
  }
  const measured = (inf.followers_count ?? 0) > 0

  // Sell for those who quote it; cost for talent. Up to three priced deliverables.
  const rec = inf as unknown as Record<string, number | null | undefined>
  const side: "sell" | "cost" | null = canSeeSell ? "sell" : canSeeCost ? "cost" : null
  const rates = side
    ? DELIVERABLES
        .map((d) => ({ label: d.label, cents: rec[side === "sell" ? d.sellKey : d.costKey] }))
        .filter((r): r is { label: string; cents: number } => typeof r.cents === "number" && r.cents > 0)
        .slice(0, 3)
    : []

  return (
    <div className="flex flex-col">
      {posts.length > 0 && (
        <div className="grid grid-cols-3 gap-0.5 overflow-hidden rounded-t-[inherit]">
          {posts.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={src} alt="" loading="lazy" decoding="async"
                 className="aspect-[3/4] w-full bg-muted object-cover" />
          ))}
        </div>
      )}

      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-center gap-3">
          <CreatorAvatar username={inf.username} src={inf.profile_image_url} className="size-10" textClassName="text-sm" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 text-sm font-semibold">
              <span dir="auto" className="truncate">{inf.full_name || `@${inf.username}`}</span>
              {inf.is_verified && <BadgeCheck className="size-3.5 shrink-0 text-blue-500" />}
            </div>
            {inf.full_name && <div className="truncate text-xs text-muted-foreground">@{inf.username}</div>}
          </div>
          <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium", status.tone)}>
            {status.label}
          </span>
        </div>

        {measured ? (
          <div className="grid grid-cols-3 gap-2">
            <Figure value={count(inf.followers_count)} label="followers" />
            <Figure value={inf.engagement_rate != null ? `${inf.engagement_rate.toFixed(1)}%` : "-"} label="engagement" />
            <Figure value={inf.avg_views > 0 ? count(inf.avg_views) : "-"} label="avg views" />
          </div>
        ) : (
          <div className="text-xs text-muted-foreground">Not measured yet</div>
        )}

        {rates.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <div className="text-[11px] text-muted-foreground">{side === "sell" ? "Rates" : "We pay"}</div>
            {rates.map((r) => (
              <div key={r.label} className="flex items-baseline justify-between text-sm">
                <span className="text-muted-foreground">{r.label}</span>
                <span className="font-semibold tabular-nums"><Money cents={r.cents} /></span>
              </div>
            ))}
          </div>
        )}

        <Link
          href={creatorHref(inf.username)}
          className="inline-flex w-fit items-center gap-1.5 rounded-md px-2 py-1 -ml-2 text-sm font-medium hover:bg-muted"
        >
          <ArrowUpRight className="size-4" />
          Open
        </Link>
      </div>
    </div>
  )
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-lg font-semibold leading-none tabular-nums">{value}</span>
      <span className="mt-1 text-[11px] text-muted-foreground">{label}</span>
    </div>
  )
}

/** Wrap one focusable element (a link or button) to give it the peek. */
export function CreatorPeek({ influencer, children }: { influencer: MasterInfluencer; children: ReactNode }) {
  return (
    <HoverCard openDelay={350} closeDelay={150}>
      <HoverCardTrigger asChild>{children}</HoverCardTrigger>
      <HoverCardContent side="right" align="start" className="w-80 overflow-hidden rounded-xl p-0">
        <PeekBody inf={influencer} />
      </HoverCardContent>
    </HoverCard>
  )
}
