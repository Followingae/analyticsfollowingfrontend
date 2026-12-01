import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'domain/deliver/booking-peek': () => import('@/platform/domain/deliver/booking-peek/booking-peek.stories'),
  'domain/deliver/booking-row': () => import('@/platform/domain/deliver/booking-row/booking-row.stories'),
  'domain/deliver/campaign-header': () => import('@/platform/domain/deliver/campaign-header/campaign-header.stories'),
  'domain/deliver/content-item-card': () => import('@/platform/domain/deliver/content-item-card/content-item-card.stories'),
  'domain/deliver/participant-row': () => import('@/platform/domain/deliver/participant-row/participant-row.stories'),
}
