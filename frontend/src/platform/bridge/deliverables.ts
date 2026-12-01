import { DELIVERABLE_KEYS, DELIVERABLE_SPECS, PLATFORM_LABEL, PLATFORMS, describeKey, describeLine, isBundleKey, platformOf, type DeliverableKey, type Platform } from '@/lib/deliverables'

/** What can be booked from a creator: today's one list, and nothing that is written here a second time. */
export type { DeliverableKey, Platform }
export interface Deliverable { key: DeliverableKey; platform: Platform; /** Read under a platform: "Reel", "Short". */ label: string; /** Read by itself: "Reel", "TikTok video". */ full: string }
export const DELIVERABLES: readonly Deliverable[] = DELIVERABLE_SPECS.map((d) => ({ ...d, full: describeKey(d.key) }))
export const PLATFORM_ORDER: readonly Platform[] = PLATFORMS
export const platformName = (p: Platform): string => PLATFORM_LABEL[p]
export const isDeliverable = (v: string): v is DeliverableKey => DELIVERABLE_KEYS.some((k) => k === v)
/** A package or a one-off deal is one line of its own, booked whole, under its own name. */
export const isPackage = (key: string): boolean => isBundleKey(key)
/** null: a package, or a word nobody knows. */
export const platformFor = (key: string): Platform | null => platformOf(key)
/** One line in today's words. name is the package's own. */
export const deliverableName = (key: string, o: { name?: string | null; quantity?: number } = {}): string => describeLine({ type: key, ...o })
