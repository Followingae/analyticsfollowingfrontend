"use client"

/**
 * What a creator costs and what we sell them for. Density tier: WORKING.
 *
 * This tab used to print both columns and a margin table to anybody who could open the
 * record, which on this screen includes talent managers, account managers and business
 * developers. Those are three different scopes:
 *
 *   cost    what we pay the creator. Talent negotiate it. Leadership see it.
 *   sell    what we charge the brand. Account management and business development quote it.
 *   margin  the difference. Leadership only.
 *
 * A column outside your scope is not rendered, and its values are not sent back on save
 * either, so nothing you were not shown can be overwritten by your own form. The server
 * enforces the same rule in app/core/field_policy.py; this stops us drawing the number.
 *
 * The gate is `useAdminAccess`'s resolved scope, never an is-admin test: our co-founder is
 * stored as role='user' with staff_role='cofounder' and must keep every side of the money.
 */
import { useState, type ReactNode } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Save } from "lucide-react"
import type { MasterInfluencer, CostPricing, SellPricing } from "@/types/influencerDatabase"
import {
  DELIVERABLES,
  TIER_OPTIONS,
  parseToCents,
  computeMarginPercent,
  extractCostPricing,
  extractSellPricing,
} from "@/types/influencerDatabase"
import { Money } from "./Money"
import { useMoneyColumns } from "./useMoneyColumns"
import { CreatorPackagesSection } from "./CreatorPackagesSection"
import { MarginBar } from "./MarginBar"
import { PLATFORM_LABEL, platformsOfCreator, type Platform } from "@/lib/deliverables"
import { cn } from "@/lib/utils"

interface InfluencerPricingTabProps {
  influencer: MasterInfluencer
  onSave: (data: {
    cost_pricing?: Partial<CostPricing>
    sell_pricing?: Partial<SellPricing>
    auto_calculate_sell?: boolean
    target_margin_pct?: number | null
    tier?: string
  }) => void | Promise<unknown>
}

function centsToInputVal(cents: number | null): string {
  if (cents === null || cents === undefined) return ""
  return (cents / 100).toString()
}

/** Margin on the selling price: Price = Cost / (1 - m/100). */
function priceFromMargin(costCents: number, marginPct: number): number {
  return Math.round(costCents / (1 - marginPct / 100))
}

/** Margin % as typed: empty is "not set", anything outside 0 to below 100 is an error. */
function parseMargin(text: string): { value: number | null; error: string | null } {
  const t = text.trim()
  if (t === "") return { value: null, error: null }
  if (!/^\d+(\.\d+)?$|^\.\d+$/.test(t)) {
    return { value: null, error: t.startsWith("-") ? "Margin must be 0 or more and below 100" : "Margin must be a number" }
  }
  const v = Number(t)
  if (!Number.isFinite(v) || v < 0 || v >= 100) return { value: null, error: "Margin must be 0 or more and below 100" }
  return { value: v, error: null }
}

function fmtPct(v: number): string {
  return v.toLocaleString("en-US", { maximumFractionDigits: 2 })
}

function fmtAmount(cents: number): string {
  return (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const EXAMPLE_COST_CENTS = 2_000_000

/**
 * One deliverable's price field: label, 6px, input, and nothing drawn around either.
 *
 * Declared at module level rather than inside the tab. A component defined in a render body
 * is a new type on every keystroke, so React unmounts and remounts the input and the caret
 * jumps out of the field after the first character.
 */
function PriceField({
  label, value, disabled, onChange, trailing, hint,
}: {
  label: string
  value: number | null
  disabled?: boolean
  onChange: (v: string) => void
  trailing?: ReactNode
  hint?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-ds-2">
        <Label className="w-24 flex-shrink-0 text-ds-caption text-muted-foreground">{label}</Label>
        <div className="relative flex-1">
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ds-caption text-muted-foreground">AED</span>
          <Input
            className="h-8 pl-11 text-right tabular-nums"
            placeholder="Not set"
            disabled={disabled}
            value={centsToInputVal(value)}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
        {trailing}
      </div>
      {hint && <div className="pl-[104px]">{hint}</div>}
    </div>
  )
}

export function InfluencerPricingTab({ influencer, onSave }: InfluencerPricingTabProps) {
  const { canSeeCost, canSeeSell, canSeeMargin } = useMoneyColumns()

  // Rates are grouped by platform, and a platform appears once we hold that account. A
  // TikTok price for a creator with no TikTok on file could never be booked.
  const platforms = platformsOfCreator(influencer)
  const missing = (["tiktok", "youtube"] as Platform[]).filter((p) => !platforms.includes(p))
  const groups = platforms.map((plat) => ({ plat, items: DELIVERABLES.filter((d) => d.platform === plat) }))

  // What was loaded, so only changed fields are saved. Opening a creator never recalculates.
  const [base, setBase] = useState(() => ({
    cost: extractCostPricing(influencer),
    sell: extractSellPricing(influencer),
    autoCalc: influencer.auto_calculate_sell || false,
    margin: influencer.target_margin_pct == null ? null : Number(influencer.target_margin_pct),
    tier: influencer.tier || "",
  }))
  const [costPricing, setCostPricing] = useState<CostPricing>(base.cost)
  const [sellPricing, setSellPricing] = useState<SellPricing>(base.sell)
  const [autoCalc, setAutoCalc] = useState(base.autoCalc)
  // Stored to eight decimals, shown to two. Until edited, the stored value is what counts.
  const [marginText, setMarginText] = useState(base.margin == null ? "" : fmtPct(base.margin))
  const [marginDirty, setMarginDirty] = useState(false)
  const [preview, setPreview] = useState(false)
  const [tier, setTier] = useState(base.tier)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // Deriving sell from cost means holding both, so it is offered only to somebody who holds
  // both. For everyone else the two sides are simply typed independently.
  const canDerive = canSeeCost && canSeeSell
  const canEditMargin = canDerive && canSeeMargin

  const parsed = marginDirty ? parseMargin(marginText) : { value: base.margin, error: null }
  const margin = parsed.value
  const marginError = parsed.error

  /** The price the margin gives for one deliverable, or null when nothing can be suggested. */
  function suggestedSell(costKey: keyof CostPricing): number | null {
    const c = costPricing[costKey]
    if (margin === null || typeof c !== "number" || c <= 0) return null
    return priceFromMargin(c, margin)
  }

  // Before and after, per deliverable, for the switch. Nothing changes until Apply.
  const previewRows = DELIVERABLES.map((d) => ({
    d,
    before: sellPricing[d.sellKey] ?? null,
    after: suggestedSell(d.costKey),
  })).filter((r) => r.after !== null && platforms.includes(r.d.platform as Platform))

  function handleCostChange(key: keyof CostPricing, value: string) {
    setCostPricing((prev) => ({ ...prev, [key]: parseToCents(value) }))
  }

  function handleSellChange(key: keyof SellPricing, value: string) {
    setSellPricing((prev) => ({ ...prev, [key]: parseToCents(value) }))
  }

  function handleAutoCalcToggle(checked: boolean) {
    if (checked) {
      setPreview(true)
    } else {
      setPreview(false)
      setAutoCalc(false)
    }
  }

  function applyPreview() {
    setSellPricing((prev) => {
      const next = { ...prev }
      previewRows.forEach((r) => { (next as Record<string, number | null>)[r.d.sellKey] = r.after })
      return next
    })
    setAutoCalc(true)
    setPreview(false)
  }

  function handleMarginChange(value: string) {
    setMarginDirty(true)
    setMarginText(value)
  }

  const changes = (() => {
    const out: Parameters<typeof onSave>[0] = {}
    // Only the side that was actually on screen is sent, and only what changed.
    if (canSeeCost) {
      const c: Partial<CostPricing> = {}
      ;(Object.keys(costPricing) as (keyof CostPricing)[]).forEach((k) => {
        if ((costPricing[k] ?? null) !== (base.cost[k] ?? null)) (c as Record<string, unknown>)[k] = costPricing[k]
      })
      if (Object.keys(c).length) out.cost_pricing = c
    }
    if (canSeeSell) {
      const s: Partial<SellPricing> = {}
      ;(Object.keys(sellPricing) as (keyof SellPricing)[]).forEach((k) => {
        if ((sellPricing[k] ?? null) !== (base.sell[k] ?? null)) (s as Record<string, unknown>)[k] = sellPricing[k]
      })
      if (Object.keys(s).length) out.sell_pricing = s
    }
    if (canDerive && autoCalc !== base.autoCalc) out.auto_calculate_sell = autoCalc
    if (canEditMargin && marginDirty && !marginError && margin !== base.margin) out.target_margin_pct = margin
    if (tier !== base.tier && tier) out.tier = tier
    return out
  })()
  const changeCount = Object.keys(changes).length

  async function handleSave() {
    if (marginError || changeCount === 0) return
    setSaving(true)
    setSaveError(null)
    try {
      await onSave(changes)
      // Only a save that went through clears the changes.
      setBase({ cost: costPricing, sell: sellPricing, autoCalc, margin, tier })
      setMarginDirty(false)
      setMarginText(margin == null ? "" : fmtPct(margin))
    } catch (e) {
      // Keep the edits so they can be saved again, and say why it failed.
      setSaveError(e instanceof Error && e.message ? e.message : "The rates were not saved.")
    } finally {
      setSaving(false)
    }
  }

  const marginRows = canSeeMargin
    ? DELIVERABLES.map((d) => ({
        label: d.label,
        cost: costPricing[d.costKey],
        sell: sellPricing[d.sellKey],
        margin: computeMarginPercent(costPricing[d.costKey], sellPricing[d.sellKey]),
      })).filter((r) => r.cost !== null || r.sell !== null)
    : []

  return (
    <div className="flex max-w-[720px] flex-col gap-ds-5">
      <div className={cn("grid gap-ds-5", canSeeCost && canSeeSell ? "sm:grid-cols-2" : "grid-cols-1")}>
        {canSeeCost && (
          <div className="flex flex-col gap-ds-3">
            <div>
              <h3 className="text-ds-label">What we pay</h3>
              <p className="text-ds-caption text-muted-foreground">The creator's own rate</p>
            </div>
            <div className="flex flex-col gap-ds-3">
              {groups.map(({ plat, items }) => (
                <div key={plat} className="flex flex-col gap-ds-2">
                  <p className="text-ds-overline uppercase text-muted-foreground">{PLATFORM_LABEL[plat]}</p>
                  {items.map((d) => (
                    <PriceField
                      key={d.costKey}
                      label={d.shortLabel}
                      value={costPricing[d.costKey] ?? null}
                      onChange={(v) => handleCostChange(d.costKey, v)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {canSeeSell && (
          <div className="flex flex-col gap-ds-3">
            <div>
              <h3 className="text-ds-label">What we charge</h3>
              <p className="text-ds-caption text-muted-foreground">The price a brand sees</p>
            </div>

            {canEditMargin && (
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-ds-2">
                  <Label htmlFor="margin-pct" className="w-24 flex-shrink-0 text-ds-caption text-muted-foreground">Margin %</Label>
                  <div className="relative w-28">
                    <Input
                      id="margin-pct"
                      inputMode="decimal"
                      placeholder="Not set"
                      aria-invalid={!!marginError}
                      className={cn("h-8 pr-6 text-right tabular-nums", marginError && "border-[var(--tone-bad-ink)]")}
                      value={marginText}
                      onChange={(e) => handleMarginChange(e.target.value)}
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ds-caption text-muted-foreground">%</span>
                  </div>
                  <span className="text-ds-caption text-muted-foreground">of the price</span>
                </div>
                <p className={cn("pl-[104px] text-ds-caption", marginError ? "text-[var(--tone-bad-ink)]" : "text-muted-foreground")}>
                  {marginError
                    ? marginError
                    : margin === null
                      ? "Not set. Nothing is suggested."
                      : `${fmtPct(margin)}% margin: ${fmtAmount(EXAMPLE_COST_CENTS).replace(/\.00$/, "")} becomes ${fmtAmount(priceFromMargin(EXAMPLE_COST_CENTS, margin))}`}
                </p>
              </div>
            )}

            {canDerive && (
              <div className="flex flex-col gap-ds-2">
                <div className="flex items-center justify-between gap-ds-2">
                  <Label className="text-ds-caption text-muted-foreground">Work it out from what we pay</Label>
                  <Switch
                    checked={autoCalc || preview}
                    disabled={!autoCalc && (margin === null || !!marginError)}
                    onCheckedChange={handleAutoCalcToggle}
                  />
                </div>
                {preview && (
                  <div className="flex flex-col gap-ds-2 border-t pt-ds-2">
                    {previewRows.length === 0 ? (
                      <p className="text-ds-caption text-muted-foreground">No cost on file to work from.</p>
                    ) : (
                      <table className="w-full text-ds-caption">
                        <thead>
                          <tr className="text-muted-foreground">
                            <th className="pb-1 text-left font-medium">Deliverable</th>
                            <th className="pb-1 text-right font-medium">Now</th>
                            <th className="pb-1 text-right font-medium">After</th>
                          </tr>
                        </thead>
                        <tbody>
                          {previewRows.map((r) => (
                            <tr key={r.d.sellKey}>
                              <td className="py-0.5">{r.d.shortLabel}</td>
                              <td className="py-0.5 text-right tabular-nums"><Money cents={r.before} /></td>
                              <td className={cn("py-0.5 text-right tabular-nums", r.before !== r.after && "font-medium")}>
                                <Money cents={r.after} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                    <div className="flex justify-end gap-ds-2">
                      <Button size="sm" variant="ghost" onClick={() => setPreview(false)}>Cancel</Button>
                      <Button size="sm" onClick={applyPreview} disabled={previewRows.length === 0}>Apply</Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col gap-ds-3">
              {groups.map(({ plat, items }) => (
                <div key={plat} className="flex flex-col gap-ds-2">
                  <p className="text-ds-overline uppercase text-muted-foreground">{PLATFORM_LABEL[plat]}</p>
                  {items.map((d) => {
                    const current = sellPricing[d.sellKey] ?? null
                    const suggestion = canDerive && autoCalc ? suggestedSell(d.costKey) : null
                    return (
                      <PriceField
                        key={d.sellKey}
                        label={d.shortLabel}
                        value={current}
                        onChange={(v) => handleSellChange(d.sellKey, v)}
                        trailing={canSeeMargin ? (
                          <MarginBar costCents={costPricing[d.costKey]} sellCents={current} targetPct={margin} />
                        ) : undefined}
                        hint={suggestion !== null && suggestion !== current ? (
                          <span className="flex items-center gap-ds-2 text-ds-caption text-muted-foreground">
                            <span className="tabular-nums">{fmtAmount(suggestion)} suggested</span>
                            <button
                              type="button"
                              className="underline underline-offset-2 hover:text-foreground"
                              onClick={() => setSellPricing((prev) => ({ ...prev, [d.sellKey]: suggestion }))}
                            >
                              Use
                            </button>
                          </span>
                        ) : undefined}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {missing.length > 0 && (
        <p className="text-ds-caption text-muted-foreground">
          To price {missing.map((m) => PLATFORM_LABEL[m]).join(" or ")}, add their handle on the Overview tab.
        </p>
      )}

      {/* Tier is not money, so it stands on its own rather than at the foot of the cost
          column where it happened to be sitting. */}
      <div className="flex items-center gap-ds-2">
        <Label className="w-24 flex-shrink-0 text-ds-caption text-muted-foreground">Tier</Label>
        <Select value={tier} onValueChange={(v: string) => setTier(v)}>
          <SelectTrigger className="h-8 w-[220px] text-sm">
            <SelectValue placeholder="Not set" />
          </SelectTrigger>
          <SelectContent>
            {TIER_OPTIONS.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Margin is leadership only, and the table is a table: hairlines, right-aligned
          figures, no box drawn around it. */}
      {canSeeMargin && marginRows.length > 0 && (
        <section className="flex flex-col gap-ds-2">
          <h3 className="text-ds-label">Margin</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-ds-overline uppercase text-muted-foreground">
                  <th className="px-3 pb-2 text-left font-medium">Deliverable</th>
                  <th className="px-3 pb-2 text-right font-medium">We pay</th>
                  <th className="px-3 pb-2 text-right font-medium">We charge</th>
                  <th className="px-3 pb-2 text-right font-medium">Margin %</th>
                </tr>
              </thead>
              <tbody>
                {marginRows.map((r) => {
                  const tone =
                    r.margin === null ? null
                      : r.margin >= 20 ? { ink: "text-[var(--tone-good-ink)]", word: "healthy" }
                      : r.margin >= 0 ? { ink: "text-[var(--tone-warn-ink)]", word: "thin" }
                      : { ink: "text-[var(--tone-bad-ink)]", word: "at a loss" }
                  return (
                    <tr key={r.label} className="border-b last:border-0">
                      <td className="px-3 py-ds-2">{r.label}</td>
                      <td className="px-3 py-ds-2 text-right tabular-nums"><Money cents={r.cost} /></td>
                      <td className="px-3 py-ds-2 text-right tabular-nums"><Money cents={r.sell} /></td>
                      <td className="px-3 py-ds-2 text-right tabular-nums">
                        {r.margin !== null && tone ? (
                          <span className={cn("font-medium", tone.ink)}>
                            {r.margin.toFixed(1)}%
                            <span className="ml-1 text-[11px] font-normal">{tone.word}</span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground">–</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="flex items-center justify-end gap-3">
        {saveError && (
          <p role="alert" className="text-ds-caption text-[var(--tone-bad-ink)]">
            Not saved: {saveError}. Your changes are still here.
          </p>
        )}
        <Button onClick={handleSave} disabled={saving || !!marginError || changeCount === 0}>
          <Save className="mr-1.5 h-3.5 w-3.5" />
          Save these rates
        </Button>
      </div>

      {/* Packages save on their own, so they sit after the rates' Save button rather than
          looking as if that button saved them too. */}
      {(canSeeCost || canSeeSell) && <CreatorPackagesSection influencer={influencer} />}
    </div>
  )
}
