"use client"

/**
 * MarginBar: the share of the price we keep, as a short bar. Leadership only; the caller
 * decides who sees it. Margin = (sell - cost) / sell, on a 0 to 60% scale.
 * Not drawn when either side is missing.
 */
import { cn } from "@/lib/utils"

const SCALE_MAX = 60

export function MarginBar({
  costCents,
  sellCents,
  targetPct,
}: {
  costCents: number | null | undefined
  sellCents: number | null | undefined
  targetPct?: number | null
}) {
  if (!costCents || !sellCents) return <span className="w-[136px] flex-shrink-0" aria-hidden />

  const margin = ((sellCents - costCents) / sellCents) * 100
  const belowCost = margin < 0
  const hasTarget = typeof targetPct === "number" && Number.isFinite(targetPct)
  const belowTarget = hasTarget && margin < (targetPct as number)
  const ink = belowCost
    ? "text-[var(--tone-bad-ink)]"
    : belowTarget
      ? "text-[var(--tone-warn-ink)]"
      : "text-[var(--tone-good-ink)]"
  const fill = belowTarget ? "bg-[var(--tone-warn-ink)]" : "bg-[var(--tone-good-ink)]"
  const width = Math.max(0, Math.min(margin, SCALE_MAX)) / SCALE_MAX * 100
  const tick = hasTarget ? Math.max(0, Math.min(targetPct as number, SCALE_MAX)) / SCALE_MAX * 100 : null
  const label = `${margin.toFixed(1)}%`
  const title = hasTarget
    ? `Margin ${margin.toFixed(1)}%. Target ${(targetPct as number).toFixed(2)}%.`
    : `Margin ${margin.toFixed(1)}%.`

  return (
    <span className="flex w-[136px] flex-shrink-0 items-center gap-ds-2" title={title}>
      <span
        className={cn(
          "relative h-1.5 w-24 rounded-full",
          belowCost ? "bg-[var(--tone-bad-wash)]" : "bg-border",
        )}
      >
        {!belowCost && (
          <span
            className={cn("absolute inset-y-0 left-0 rounded-full transition-[width] duration-200", fill)}
            style={{ width: `${width}%` }}
          />
        )}
        {tick !== null && (
          <span
            className="absolute top-1/2 h-3 w-0.5 -translate-y-1/2 bg-foreground"
            style={{ left: `calc(${tick}% - 1px)` }}
          />
        )}
      </span>
      <span className={cn("text-ds-caption tabular-nums font-medium", ink)}>{label}</span>
    </span>
  )
}
