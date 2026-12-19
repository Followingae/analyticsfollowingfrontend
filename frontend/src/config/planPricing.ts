/**
 * Agency module names and who they come with, plus currency formatting.
 * Plan and top-up prices are NOT here: they come from the server (services/pricesApi.ts, ssApi.billing).
 */

export type PlanTier = 'free' | 'starter' | 'growth' | 'pro'
export type BillingInterval = 'monthly' | 'annual'
export type BillingCurrency = 'USD' | 'AED'

/**
 * The one mark for a figure we do not have. The same en dash the billing
 * panels use (NO_FIGURE in PlanSummaryCard, UNKNOWN in brand primitives).
 * Never a zero, never a stale guess.
 */
export const NO_PRICE = '–'

const CURRENCY_PREFIX: Record<BillingCurrency, string> = {
  USD: '$',
  AED: '⃃',
}

/** Twelve months for the price of ten. */
export const ANNUAL_MONTHS = 10

// ---------------------------------------------------------------------------
// Currency, which only the server may decide
// ---------------------------------------------------------------------------

let activeCurrency: BillingCurrency | null = null

/**
 * Adopt the currency a live response named. Called by /pricing, /checkout, the
 * billing page and useCommercialAccount as soon as their fetch lands.
 */
export function hydrateBillingCurrency(currency?: string | null): void {
  const normalized = (currency || '').toUpperCase()
  if (normalized === 'AED' || normalized === 'USD') {
    activeCurrency = normalized
  }
}

/** The currency the server told us to quote in, or null before it has. */
export function getBillingCurrency(): BillingCurrency | null {
  return activeCurrency
}

/**
 * The currency to render in: what this response said, else what an earlier one
 * said, else null. Call sites pass their own plan.currency and get back a value
 * they can hand to a formatter, with no fallback literal anywhere.
 */
export function resolveCurrency(fromServer?: string | null): BillingCurrency | null {
  const normalized = (fromServer || '').toUpperCase()
  if (normalized === 'AED' || normalized === 'USD') return normalized
  return activeCurrency
}

export function normalizePlanTier(tier?: string | null): PlanTier {
  const key = (tier || '').toLowerCase()
  if (key === 'starter' || key === 'growth' || key === 'pro') return key
  // Accounts created before the new plans, and managed clients, keep full access.
  if (key === 'managed' || key === 'premium' || key === 'standard' || key === 'professional' || key === 'enterprise') return 'pro'
  return 'free'
}

/**
 * Render any price the same way everywhere: "$199", "AED 730", or the one mark
 * for a figure we do not have.
 */
export function formatPlanPrice(
  amount: number | null | undefined,
  currency: string | null = getBillingCurrency()
): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return NO_PRICE
  const key = (currency || '').toUpperCase()
  if (!key) return NO_PRICE
  const prefix = key === 'AED' || key === 'USD' ? CURRENCY_PREFIX[key as BillingCurrency] : `${key} `
  return `${prefix}${amount.toLocaleString('en-US')}`
}

// ---------------------------------------------------------------------------
// Modules and add-ons
// ---------------------------------------------------------------------------
// app/core/modules.py defines FOUR modules:
//
//   find    Discovery, creator analytics, lists, unlocks. In EVERY plan,
//           including Free. Never sold separately, never has a price.
//   run     Campaigns, proposals, deliverables, settlement. An add-on, and the
//           only module with an agreed list price: RUN_ADDON_AED_PER_MONTH,
//           AED 1,200 a month.
//   mor     Creator contracting. ONE price, agreed 2026-09-16: 7% of every
//           influencer payout we settle, stamped onto a campaign at award time,
//           with NO monthly fee. It used to be two prices, a monthly fee and a
//           percentage, and the monthly half was dropped because the module
//           earns when a creator is paid. The rate lives in run_money/config.py
//           (DEFAULT_SETTLEMENT_FEE_PCT). It stays 'quoted' in the table below
//           only because it is a percentage of payouts rather than a monthly
//           figure, so there is no per-month number a plan card could print.
//           Included free in Managed: see PLAN_INCLUDED_MODULES below.
//   manage  The Managed plan, not an add-on. Quoted per client and invoiced,
//           with a service charge set per client, so it never carries a price.
//
// All four are in the frontend catalogue (src/config/modules.ts). MoR was
// missing from it, which meant a client could not see or ask for a module the
// backend gates a whole product area on (app/api/mor_routes.py).

export type ModuleKey = 'find' | 'run' | 'mor' | 'manage'
/** Modules sold as a recurring add-on line on top of a plan. */
export type ModuleAddonKey = 'run' | 'mor'
/** Kept as an alias: ModuleKey now covers every module the backend knows. */
export type AnyModuleKey = ModuleKey

/**
 * Whether a module price may be shown to a customer.
 *
 *   'included'  in the plan already; no price, ever
 *   'listed'    an agreed price we publish
 *   'quoted'    no publishable number. Render "we quote it", never a figure.
 */
export type ModulePricing = 'included' | 'listed' | 'quoted'

export const MODULE_PRICING: Record<ModuleKey, ModulePricing> = {
  find: 'included',
  run: 'listed',
  // PLACEHOLDER upstream, so nothing to publish. See the note above.
  mor: 'quoted',
  manage: 'quoted',
}

/**
 * Modules a plan already pays for, so they are never offered as a paid add-on
 * to an account on that plan.
 *
 * Mirrors PLAN_INCLUDED_MODULES in app/core/modules.py. The one that matters is
 * Managed: it includes MoR, and app/services/run_money/mor.py fee_structure()
 * returns a zero monthly fee and no settlement percentage for a Manage client,
 * because the 12.5% management service charge already covers us paying their
 * creators. Offering MoR as a paid add-on beside Manage would bill the same
 * work twice, and app/api/admin/entitlement_routes.py forces the entitlement to
 * billing_method='granted' at price 0 to stop exactly that.
 */
export const PLAN_INCLUDED_MODULES: Record<PlanTier | 'managed', readonly ModuleKey[]> = {
  free: ['find'],
  starter: ['find'],
  growth: ['find'],
  pro: ['find'],
  managed: ['find', 'run', 'mor', 'manage'],
}

/** True when this plan already pays for the module, so it is not for sale. */
export function planIncludesModule(tier: string | null | undefined, module: ModuleKey): boolean {
  const key = (tier || '').toLowerCase() === 'managed' ? 'managed' : normalizePlanTier(tier)
  return PLAN_INCLUDED_MODULES[key].includes(module)
}

// Canonical in AED. The USD figure is the AED amount at the 3.6725 peg that
// app/core/modules.py uses (_AED_PER_USD), rounded to a whole unit, so a
// USD-quoting account is never shown a different commercial decision.
export const MODULE_AMOUNTS: Record<BillingCurrency, Record<'run', number>> = {
  AED: { run: 1200 }, // app/core/modules.py RUN_ADDON_AED_PER_MONTH
  USD: { run: 327 },  // 1200 / 3.6725, rounded
}

// <<< CONFIG POINT >>> There is no Stripe price object for any add-on in either
// currency yet, so this is empty and every "add" button routes through the
// account-manager request flow instead of checkout. The day those price objects
// exist, fill these in: hasModuleCheckout() flips the buttons over.
export const MODULE_STRIPE_PRICE_IDS: Record<BillingCurrency, Partial<Record<ModuleAddonKey, string>>> = {
  AED: {},
  USD: {},
}

/** What one cycle of an add-on costs, or null when there is no price to quote. */
export function getModuleAmount(
  module: ModuleAddonKey,
  interval: BillingInterval = 'monthly',
  currency: BillingCurrency | null = getBillingCurrency()
): number | null {
  if (!currency) return null
  if (MODULE_PRICING[module] !== 'listed') return null
  const monthly = MODULE_AMOUNTS[currency][module as 'run']
  if (typeof monthly !== 'number') return null
  if (interval === 'annual') return monthly * ANNUAL_MONTHS
  return monthly
}

/**
 * The price a module is shown at, in words rather than a number where there is
 * no number to show. This is the only function a screen should call: it cannot
 * print a placeholder as though it were a price.
 */
export function modulePriceLabel(
  module: AnyModuleKey,
  currency: BillingCurrency | null = getBillingCurrency(),
  suffix: string = '/month'
): string {
  const kind = MODULE_PRICING[module]
  if (kind === 'included') return 'In every plan'
  if (kind === 'quoted') return 'Quoted'
  const amount = getModuleAmount(module as ModuleAddonKey, 'monthly', currency)
  if (amount === null) return NO_PRICE
  return `${formatPlanPrice(amount, currency)}${suffix}`
}

/** Back-compat name for the add-on price string. Same rules. */
export function formatModulePrice(
  module: ModuleAddonKey,
  currency: BillingCurrency | null = getBillingCurrency(),
  suffix: string = '/month'
): string {
  return modulePriceLabel(module, currency, suffix)
}

/** True once a Stripe price object exists for the add-on in the active currency. */
export function hasModuleCheckout(
  module: ModuleAddonKey,
  currency: BillingCurrency | null = getBillingCurrency()
): boolean {
  if (!currency) return false
  return Boolean(MODULE_STRIPE_PRICE_IDS[currency][module])
}
