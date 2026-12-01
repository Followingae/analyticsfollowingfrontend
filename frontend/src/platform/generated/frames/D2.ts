import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'domain/pricing/margin-bar': () => import('@/platform/domain/pricing/margin-bar/margin-bar.stories'),
  'domain/pricing/money-by-role': () => import('@/platform/domain/pricing/money-by-role/money-by-role.stories'),
  'domain/pricing/price-editor': () => import('@/platform/domain/pricing/price-editor/price-editor.stories'),
  'domain/pricing/price-history': () => import('@/platform/domain/pricing/price-history/price-history.stories'),
  'domain/pricing/rate-card': () => import('@/platform/domain/pricing/rate-card/rate-card.stories'),
  'domain/pricing/rate-guide': () => import('@/platform/domain/pricing/rate-guide/rate-guide.stories'),
}
