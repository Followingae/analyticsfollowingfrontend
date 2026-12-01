import type { ControlProps } from '@/platform/core/forms/field'

/** Where a client can ask for content. It is wider than what we price, so it is a list of its own. */
export type BriefPlatform = 'instagram' | 'tiktok' | 'youtube' | 'snapchat'
export type BriefFormat = 'reel' | 'story' | 'post' | 'carousel' | 'live' | 'video' | 'short' | 'spotlight'
/** One thing each creator makes. */
export interface BriefDeliverable { platform: BriefPlatform; format: BriefFormat; quantity: number }
/** The formats of each platform, in the order they are offered. The first is the commonest. */
export type BriefFormats = Readonly<Record<BriefPlatform, readonly { format: BriefFormat; label: string }[]>>
export interface DeliverablesAnswer {
  platforms?: readonly BriefPlatform[]
  deliverables?: readonly BriefDeliverable[]
  /** How many creators. null: not said. */
  count?: number | null
  /** "Not sure, advise me". */
  advise?: boolean | null
}
/** What a client wants made, and where: the platforms as tiles, then for each one its formats with how many each creator makes, then how many
 *  creators. It describes and never prices. Nothing chosen is fine, and a platform without a format says so without stopping anybody. */
export interface PlatformsAndDeliverablesPickerProps extends ControlProps<DeliverablesAnswer> {
  /** full: the steps. quick: the platforms, with the commonest format of each at one. read: the answer in words. */
  form?: 'full' | 'quick' | 'read'
  formats: BriefFormats
  /** Parts the helper filled and nobody has confirmed. */
  proposed?: readonly (keyof DeliverablesAnswer)[]
  onConfirm?: (part: keyof DeliverablesAnswer) => void
}
