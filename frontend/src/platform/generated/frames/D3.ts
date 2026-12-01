import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'domain/pricing/band-pricing': () => import('@/platform/domain/pricing/band-pricing/band-pricing.stories'),
  'domain/pricing/deliverable-picker': () => import('@/platform/domain/pricing/deliverable-picker/deliverable-picker.stories'),
  'domain/pricing/package-card': () => import('@/platform/domain/pricing/package-card/package-card.stories'),
  'domain/pricing/quote-cell': () => import('@/platform/domain/pricing/quote-cell/quote-cell.stories'),
}
