/**
 * Influencer Master Database — Type Definitions
 * Internal CRM module for managing influencer cost/sell pricing and access sharing.
 * Field names match the backend (app/models/influencer_database.py + DB schema).
 */

// ─── Category & Status Enums ──────────────────────────────────────────

import { DELIVERABLE_SPECS, describeKey, type DeliverableKey, type Platform } from '@/lib/deliverables'

export type InfluencerCategory =
  | 'fashion'
  | 'beauty'
  | 'lifestyle'
  | 'food'
  | 'travel'
  | 'fitness'
  | 'tech'
  | 'gaming'
  | 'business'
  | 'entertainment'
  | 'education'
  | 'automotive'
  | 'luxury'
  | 'family'
  | 'other'

export type InfluencerStatus = 'active' | 'inactive' | 'blacklisted' | 'pending'

export type PricingTier = 'standard' | 'premium' | 'exclusive'

export type ShareDuration = '7d' | '30d' | '90d' | '180d' | '365d' | 'indefinite'

export type AccessLevel = 'view' | 'full'

export type ExportFormat = 'csv' | 'json'

// ─── Cost Pricing (what we pay the influencer — INTERNAL) ──────────────

export interface CostPricing {
  cost_post_aed_cents: number | null
  cost_story_aed_cents: number | null
  cost_reel_aed_cents: number | null
  cost_carousel_aed_cents: number | null
  cost_video_aed_cents: number | null
  cost_bundle_aed_cents: number | null
  cost_monthly_aed_cents: number | null
  cost_tiktok_video_aed_cents: number | null
  cost_tiktok_story_aed_cents: number | null
  cost_youtube_video_aed_cents: number | null
  cost_youtube_short_aed_cents: number | null
}

// ─── Sell Pricing (what we charge brands — shown to clients) ───────────

export interface SellPricing {
  sell_post_aed_cents: number | null
  sell_story_aed_cents: number | null
  sell_reel_aed_cents: number | null
  sell_carousel_aed_cents: number | null
  sell_video_aed_cents: number | null
  sell_bundle_aed_cents: number | null
  sell_monthly_aed_cents: number | null
  sell_tiktok_video_aed_cents: number | null
  sell_tiktok_story_aed_cents: number | null
  sell_youtube_video_aed_cents: number | null
  sell_youtube_short_aed_cents: number | null
}

// ─── Master Influencer (unified type) ─────────────────────────────────

export interface MasterInfluencer {
  // Identity
  id: string
  username: string
  full_name: string | null
  biography: string | null
  profile_image_url: string | null
  is_verified: boolean
  is_private: boolean

  // Counts
  followers_count: number
  following_count: number
  posts_count: number

  // Analytics
  engagement_rate: number | null
  avg_likes: number
  avg_comments: number
  avg_views: number

  // Pricing (flat fields from backend)
  cost_post_aed_cents: number | null
  cost_story_aed_cents: number | null
  cost_reel_aed_cents: number | null
  cost_carousel_aed_cents: number | null
  cost_video_aed_cents: number | null
  cost_bundle_aed_cents: number | null
  cost_monthly_aed_cents: number | null

  sell_post_aed_cents: number | null
  sell_story_aed_cents: number | null
  sell_reel_aed_cents: number | null
  sell_carousel_aed_cents: number | null
  sell_video_aed_cents: number | null
  sell_bundle_aed_cents: number | null
  sell_monthly_aed_cents: number | null
  cost_tiktok_video_aed_cents?: number | null
  sell_tiktok_video_aed_cents?: number | null
  cost_tiktok_story_aed_cents?: number | null
  sell_tiktok_story_aed_cents?: number | null
  cost_youtube_video_aed_cents?: number | null
  sell_youtube_video_aed_cents?: number | null
  cost_youtube_short_aed_cents?: number | null
  sell_youtube_short_aed_cents?: number | null

  /** Their other channels. Instagram (`username`) is the main account. */
  tiktok_username?: string | null
  /** "@handle" or "channel/UC..." */
  youtube_handle?: string | null

  // Auto pricing settings
  auto_calculate_sell: boolean
  /** Retired: markup on cost. Read-only. */
  default_markup_percentage: number | null
  /** Margin on the selling price, 0 to below 100. Null is not set. Leadership only. */
  target_margin_pct?: number | string | null

  // JSON fields
  package_pricing: Record<string, any> | null
  volume_discounts: Array<Record<string, any>> | null
  platforms: Record<string, any> | null
  language_distribution: Record<string, number> | null

  // AI Analysis
  ai_content_categories: string[]
  ai_sentiment_score: number | null
  ai_audience_quality_score: number | null

  // Metadata
  tags: string[]
  categories: string[]
  /** Latest post covers from our CDN, newest first (list endpoint only). */
  recent_posts?: string[]
  /** House size band worked out by the server (nano, micro, macro, mega). */
  band?: string | null
  band_label?: string | null
  internal_notes: string | null
  /** Will consider product instead of a fee. Gates the barter line on a proposal. */
  accepts_barter?: boolean | null
  /** What they will take, or the condition. Internal only, never shown to a brand. */
  barter_note?: string | null
  status: InfluencerStatus
  tier: string | null
  /** Country this creator is open to WORK in — our commercial record, set by an operator.
   *  Not profiles.detected_country, which infers where they ARE. null = not yet recorded. */
  country: string | null
  added_by: string | null
  last_analytics_refresh: string | null

  created_at: string
  updated_at: string
}

// ─── Deliverable definitions (for pricing UI) ────────────────────────

export interface DeliverableField {
  /** "Reel", "TikTok video": what a person reads in a list of every platform. */
  label: string
  /** The short form for under a platform heading: "Video". */
  shortLabel: string
  key: DeliverableKey
  platform: Platform
  costKey: keyof CostPricing
  sellKey: keyof SellPricing
}

/** Every bookable deliverable, from the one list in lib/deliverables. Video, bundle and
 *  monthly were retired on 2026-10-22; packages replace bundle. */
export const DELIVERABLES: DeliverableField[] = DELIVERABLE_SPECS.map((d) => ({
  label: describeKey(d.key),
  shortLabel: d.label,
  key: d.key,
  platform: d.platform,
  costKey: `cost_${d.key}_aed_cents` as keyof CostPricing,
  sellKey: `sell_${d.key}_aed_cents` as keyof SellPricing,
}))

/** A creator's saved package: several deliverables, one price, booked whole. */
export interface CreatorPackage {
  id: string
  /** The line key a proposal books it under: "pkg_<id>". */
  key: string
  influencer_db_id: string
  name: string
  includes: { type: string; quantity: number }[]
  cost_aed: number | null
  sell_aed: number | null
  note?: string | null
}

// ─── Table Column Definitions ─────────────────────────────────────────

export type ColumnKey =
  | 'select'
  | 'profile'
  | 'followers'
  | 'engagement'
  | 'categories'
  | 'tier'
  | 'country'
  | 'ig_post_cost'
  | 'ig_post_sell'
  | 'ig_reel_cost'
  | 'ig_reel_sell'
  | 'ig_story_cost'
  | 'video_cost'
  | 'video_sell'
  | 'margin'
  | 'status'
  | 'verified'
  | 'added'
  | 'last_refresh'
  | 'analytics_status'
  | 'actions'

export interface ColumnDefinition {
  key: ColumnKey
  label: string
  defaultVisible: boolean
  sortable: boolean
  sortKey?: string
}

export const COLUMN_DEFINITIONS: ColumnDefinition[] = [
  { key: 'select', label: '', defaultVisible: true, sortable: false },
  { key: 'profile', label: 'Profile', defaultVisible: true, sortable: true, sortKey: 'username' },
  { key: 'followers', label: 'Followers', defaultVisible: true, sortable: true, sortKey: 'followers_count' },
  { key: 'engagement', label: 'Engagement', defaultVisible: true, sortable: true, sortKey: 'engagement_rate' },
  { key: 'categories', label: 'Categories', defaultVisible: true, sortable: false },
  { key: 'tier', label: 'Tier', defaultVisible: true, sortable: true, sortKey: 'tier' },
  { key: 'country', label: 'Country', defaultVisible: true, sortable: false },
  { key: 'ig_reel_cost', label: 'Reel Cost', defaultVisible: true, sortable: false },
  { key: 'ig_reel_sell', label: 'Reel Sell', defaultVisible: true, sortable: false },
  { key: 'ig_post_cost', label: 'Post Cost', defaultVisible: false, sortable: false },
  { key: 'ig_post_sell', label: 'Post Sell', defaultVisible: false, sortable: false },
  { key: 'ig_story_cost', label: 'Story Cost', defaultVisible: false, sortable: false },
  { key: 'video_cost', label: 'Video Cost', defaultVisible: false, sortable: false },
  { key: 'video_sell', label: 'Video Sell', defaultVisible: false, sortable: false },
  { key: 'margin', label: 'Margin %', defaultVisible: false, sortable: false },
  { key: 'status', label: 'Status', defaultVisible: true, sortable: true, sortKey: 'status' },
  { key: 'verified', label: 'Verified', defaultVisible: false, sortable: false },
  { key: 'added', label: 'Added', defaultVisible: false, sortable: true, sortKey: 'created_at' },
  { key: 'last_refresh', label: 'Last Refresh', defaultVisible: false, sortable: false },
  { key: 'analytics_status', label: 'Analytics', defaultVisible: true, sortable: false },
  { key: 'actions', label: 'Actions', defaultVisible: true, sortable: false },
]

// ─── Filters ──────────────────────────────────────────────────────────

export interface InfluencerDatabaseFilters {
  search: string
  categories: InfluencerCategory[]
  tags: string[]
  /** Free text, not an enum — the dropdown is built from what is actually in the data,
   *  so a newly imported country appears without a code change. */
  countries: string[]
  pricing_tier: PricingTier[]
  status: InfluencerStatus[]
  followers_min: number | null
  followers_max: number | null
  engagement_min: number | null
  engagement_max: number | null
  is_verified: boolean | null
  has_pricing: boolean | null
  /** The three words the Coverage screen counts with, so a tile and the list it opens
   *  cannot disagree: `costed` = we know what they charge us, `quotable` = they have a sell
   *  price and the proposal picker will accept them, `none` = neither. */
  pricing: 'costed' | 'quotable' | 'unquotable' | 'none' | null
  /** Rates captured over 180 days ago, measured from when the rate was captured and never
   *  from updated_at, which moves whenever anyone edits anything on the row. */
  stale_costs: boolean | null
  /** The two states the talent team works from (founder, 16 Dec 2026): `ready` = complete and
   *  priced, put them on a proposal; `no_pricing` = details but no price, ask for rates. */
  data_state: 'ready' | 'no_pricing' | null
  /** `scout` = found and messaged once by ScoutOutreach. */
  origin: 'scout' | null
  sort_by: string
  sort_order: 'asc' | 'desc'
  page: number
  page_size: number
}

export const DEFAULT_FILTERS: InfluencerDatabaseFilters = {
  search: '',
  categories: [],
  tags: [],
  countries: [],
  pricing_tier: [],
  status: [],
  followers_min: null,
  followers_max: null,
  engagement_min: null,
  engagement_max: null,
  is_verified: null,
  has_pricing: null,
  pricing: null,
  stale_costs: null,
  data_state: null,
  origin: null,
  sort_by: 'created_at',
  sort_order: 'desc',
  page: 1,
  page_size: 25,
}

// ─── Access Sharing ───────────────────────────────────────────────────

export interface SharedWithUser {
  user_id: string
  user_email: string
  user_name: string
  granted_at: string
  expires_at: string | null
  access_level: AccessLevel
}

export interface VisibleFields {
  show_analytics: boolean
  show_sell_pricing: boolean
  show_engagement: boolean
  show_audience: boolean
  show_content_analysis: boolean
  show_contact_info: boolean
}

export interface InfluencerAccessShare {
  id: string
  name: string
  description: string | null
  influencer_ids: string[]
  shared_with_users: SharedWithUser[]
  visible_fields: VisibleFields
  duration: string | null
  is_active: boolean
  created_by: string
  access_count: number
  last_accessed_at: string | null
  created_at: string
  expires_at: string | null
}

// ─── Export ───────────────────────────────────────────────────────────

export interface ExportParams {
  format: ExportFormat
  fields: {
    profile_info: boolean
    analytics: boolean
    cost_pricing: boolean
    sell_pricing: boolean
    margins: boolean
    ai_analysis: boolean
    internal_notes: boolean
    tags: boolean
  }
  scope: 'all' | 'filtered' | 'selected'
  selected_ids?: string[]
  filters?: Partial<InfluencerDatabaseFilters>
}

// ─── Bulk Operations ──────────────────────────────────────────────────

export interface BulkPricingUpdate {
  influencer_id: string
  cost_pricing?: Partial<CostPricing>
  sell_pricing?: Partial<SellPricing>
}

export interface BulkTagOperation {
  influencer_ids: string[]
  tags: string[]
  action: 'add' | 'remove'
}

// ─── API Response Types ───────────────────────────────────────────────

export interface InfluencerDatabaseResponse {
  influencers: MasterInfluencer[]
  total_count: number
  page: number
  page_size: number
  total_pages: number
}

export interface BulkImportResult {
  added: Array<{ username: string; id: string }>
  skipped: Array<{ username: string; reason: string }>
  failed: Array<{ username: string; reason: string }>
}

export interface ExcelImportResult {
  imported: number
  updated: number
  existing_mode: ExistingRowMode
  /** Usernames left exactly as stored because the import ran in 'skip' mode. */
  skipped_existing: string[]
  skipped_existing_count: number
  analytics_queued: number
  analytics_skipped: number
  analytics_failures: Array<{ username: string; reason: string }>
  errors: Array<{ row: number; error: string }>
  total_processed: number
  imported_ids: string[]
  imported_usernames: string[]
  queue_status: { depth: number; max_depth: number; utilization_percent: number }
  /** Creators asked to be 'active' but held as 'inactive' because they carry no sell price. */
  held_inactive_unpriced?: string[]
}

// ─── Excel Import: preview → review → commit ──────────────────────────
// The preview endpoint parses and validates WITHOUT writing. Prices travel as whole
// AED here (not fils) because that is what the operator types and reads; the backend
// converts to *_aed_cents on commit.

export interface ImportRowIssue {
  level: 'error' | 'warning'
  message: string
}

/** What we already know about this creator, for verifying the row is the right person. */
export interface ImportKnownProfile {
  full_name: string | null
  followers_count: number | null
  engagement_rate: number | null
  is_verified: boolean | null
  profile_image_url: string | null
  has_analytics: boolean
}

export interface ImportPreviewRow {
  row_number: number
  username: string | null
  status: string
  tier: string | null
  categories: string[]
  tags: string[]
  internal_notes: string | null

  cost_reel_aed: number | null
  sell_reel_aed: number | null
  cost_post_aed: number | null
  sell_post_aed: number | null
  cost_story_aed: number | null
  sell_story_aed: number | null
  cost_carousel_aed: number | null
  sell_carousel_aed: number | null
  cost_video_aed: number | null
  sell_video_aed: number | null
  cost_bundle_aed: number | null
  sell_bundle_aed: number | null
  cost_monthly_aed: number | null
  sell_monthly_aed: number | null
  cost_tiktok_video_aed?: number | null
  sell_tiktok_video_aed?: number | null
  cost_tiktok_story_aed?: number | null
  sell_tiktok_story_aed?: number | null
  cost_youtube_video_aed?: number | null
  sell_youtube_video_aed?: number | null
  cost_youtube_short_aed?: number | null
  sell_youtube_short_aed?: number | null

  tiktok_username?: string | null
  youtube_handle?: string | null
  /** The one package a sheet row may carry. More are added on the creator's page. */
  package_name?: string | null
  package_includes?: { type: string; quantity: number }[] | null
  package_cost_aed?: number | null
  package_sell_aed?: number | null

  known_profile: ImportKnownProfile | null
  /** Reflects the chosen existing_mode: an already-present username is 'update' or 'skip'. */
  action: 'create' | 'update' | 'skip'
  existing: { id: string; status: string; followers_count: number | null } | null
  /** Status this row will actually land with — 'inactive' when it has no sell price. */
  effective_status: string
  /** True when an issue is fatal; the row is skipped at commit. */
  blocked: boolean
  issues: ImportRowIssue[]
}

export interface ImportPreviewSummary {
  total_rows: number
  will_create: number
  will_update: number
  will_skip: number
  blocked: number
  warnings: number
  unpriced: number
}

/**
 * What happens to a username already in the database.
 * 'skip' is the default: overwriting curated pricing and notes from a spreadsheet has no undo.
 */
export type ExistingRowMode = 'skip' | 'update'

export interface ExcelImportPreview {
  rows: ImportPreviewRow[]
  columns_detected: string[]
  pricing_columns_detected: string[]
  unknown_columns: string[]
  existing_mode: ExistingRowMode
  summary: ImportPreviewSummary
}

// ─── View State ───────────────────────────────────────────────────────

export type ViewMode = 'table' | 'card'

// ─── Helper Constants ─────────────────────────────────────────────────

export const CATEGORY_OPTIONS: { label: string; value: InfluencerCategory }[] = [
  { label: 'Fashion', value: 'fashion' },
  { label: 'Beauty', value: 'beauty' },
  { label: 'Lifestyle', value: 'lifestyle' },
  { label: 'Food', value: 'food' },
  { label: 'Travel', value: 'travel' },
  { label: 'Fitness', value: 'fitness' },
  { label: 'Tech', value: 'tech' },
  { label: 'Gaming', value: 'gaming' },
  { label: 'Business', value: 'business' },
  { label: 'Entertainment', value: 'entertainment' },
  { label: 'Education', value: 'education' },
  { label: 'Automotive', value: 'automotive' },
  { label: 'Luxury', value: 'luxury' },
  { label: 'Family', value: 'family' },
  { label: 'Other', value: 'other' },
]

export const STATUS_OPTIONS: { label: string; value: InfluencerStatus; color: string }[] = [
  { label: 'Active', value: 'active', color: 'text-green-600' },
  { label: 'Inactive', value: 'inactive', color: 'text-gray-500' },
  { label: 'Blacklisted', value: 'blacklisted', color: 'text-red-600' },
  { label: 'Pending', value: 'pending', color: 'text-yellow-600' },
]

export const TIER_OPTIONS: { label: string; value: PricingTier; color: string }[] = [
  { label: 'Standard', value: 'standard', color: 'bg-gray-100 text-gray-700' },
  { label: 'Premium', value: 'premium', color: 'bg-purple-100 text-purple-700' },
  { label: 'Exclusive', value: 'exclusive', color: 'bg-amber-100 text-amber-700' },
]

export const DURATION_OPTIONS: { label: string; value: ShareDuration }[] = [
  { label: '7 Days', value: '7d' },
  { label: '30 Days', value: '30d' },
  { label: '90 Days', value: '90d' },
  { label: '6 Months', value: '180d' },
  { label: '1 Year', value: '365d' },
  { label: 'Indefinite', value: 'indefinite' },
]

// ─── Utility Functions ────────────────────────────────────────────────

/** Format AED cents (fils) to dirham string */
export function formatCents(cents: number | null): string {
  if (cents === null || cents === undefined) return '—'
  return `⃃${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
}

/** Parse currency string to cents (fils) */
export function parseToCents(dollarString: string): number | null {
  const num = parseFloat(dollarString.replace(/[^0-9.]/g, ''))
  if (isNaN(num)) return null
  return Math.round(num * 100)
}

/** Compute margin % between cost and sell */
export function computeMarginPercent(costCents: number | null, sellCents: number | null): number | null {
  if (!costCents || !sellCents || sellCents === 0) return null
  return ((sellCents - costCents) / sellCents) * 100
}

/** Format number with K/M suffix */
export function formatCount(num: number | null | undefined): string {
  if (num === null || num === undefined || isNaN(num)) return '0'
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return num.toString()
}

/**
 * Engagement rate colour, calibrated to the roster we actually have.
 *
 * The old thresholds (green >=5, yellow >=2, red below) were written for the MEAN
 * engagement rate, which ran 5-90% because one viral reel dragged an average over 12
 * posts. Engagement is now a MEDIAN over ~90 posts, measured against views where a
 * creator's reels outreach their followers. Real numbers, real distribution:
 *
 *   187 creators   p25 = 0.21   median = 0.51   p75 = 1.06   p90 = 1.77   max = 11.87
 *
 * Under the old thresholds that painted 172 of 187 red and 2 green — a colour that is
 * "bad" 92% of the time is not information, it is decoration, and it would have had
 * superadmins reading perfectly healthy creators as failures.
 *
 * These cuts are the roster's own quartiles, so the colour answers the only question it
 * can honestly answer: how does this creator compare to the others we have?
 */
export function getEngagementColor(rate: number): string {
  if (rate >= 1.0) return 'text-green-600'   // top ~25% (p75 = 1.06)
  if (rate >= 0.2) return 'text-yellow-600'  // middle 50%
  return 'text-red-600'                      // bottom ~25% (p25 = 0.21)
}

/** Get default empty cost pricing */
export function getEmptyCostPricing(): CostPricing {
  return {
    cost_post_aed_cents: null,
    cost_story_aed_cents: null,
    cost_reel_aed_cents: null,
    cost_carousel_aed_cents: null,
    cost_video_aed_cents: null,
    cost_bundle_aed_cents: null,
    cost_monthly_aed_cents: null,
    cost_tiktok_video_aed_cents: null,
    cost_tiktok_story_aed_cents: null,
    cost_youtube_video_aed_cents: null,
    cost_youtube_short_aed_cents: null,
  }
}

/** Get default empty sell pricing */
export function getEmptySellPricing(): SellPricing {
  return {
    sell_post_aed_cents: null,
    sell_story_aed_cents: null,
    sell_reel_aed_cents: null,
    sell_carousel_aed_cents: null,
    sell_video_aed_cents: null,
    sell_bundle_aed_cents: null,
    sell_monthly_aed_cents: null,
    sell_tiktok_video_aed_cents: null,
    sell_tiktok_story_aed_cents: null,
    sell_youtube_video_aed_cents: null,
    sell_youtube_short_aed_cents: null,
  }
}

/** Extract cost pricing fields from a flat influencer record */
export function extractCostPricing(inf: MasterInfluencer): CostPricing {
  return {
    cost_post_aed_cents: inf.cost_post_aed_cents,
    cost_story_aed_cents: inf.cost_story_aed_cents,
    cost_reel_aed_cents: inf.cost_reel_aed_cents,
    cost_carousel_aed_cents: inf.cost_carousel_aed_cents,
    cost_video_aed_cents: inf.cost_video_aed_cents,
    cost_bundle_aed_cents: inf.cost_bundle_aed_cents,
    cost_monthly_aed_cents: inf.cost_monthly_aed_cents,
    cost_tiktok_video_aed_cents: inf.cost_tiktok_video_aed_cents ?? null,
    cost_tiktok_story_aed_cents: inf.cost_tiktok_story_aed_cents ?? null,
    cost_youtube_video_aed_cents: inf.cost_youtube_video_aed_cents ?? null,
    cost_youtube_short_aed_cents: inf.cost_youtube_short_aed_cents ?? null,
  }
}

/** Extract sell pricing fields from a flat influencer record */
export function extractSellPricing(inf: MasterInfluencer): SellPricing {
  return {
    sell_post_aed_cents: inf.sell_post_aed_cents,
    sell_story_aed_cents: inf.sell_story_aed_cents,
    sell_reel_aed_cents: inf.sell_reel_aed_cents,
    sell_carousel_aed_cents: inf.sell_carousel_aed_cents,
    sell_video_aed_cents: inf.sell_video_aed_cents,
    sell_bundle_aed_cents: inf.sell_bundle_aed_cents,
    sell_monthly_aed_cents: inf.sell_monthly_aed_cents,
    sell_tiktok_video_aed_cents: inf.sell_tiktok_video_aed_cents ?? null,
    sell_tiktok_story_aed_cents: inf.sell_tiktok_story_aed_cents ?? null,
    sell_youtube_video_aed_cents: inf.sell_youtube_video_aed_cents ?? null,
    sell_youtube_short_aed_cents: inf.sell_youtube_short_aed_cents ?? null,
  }
}
