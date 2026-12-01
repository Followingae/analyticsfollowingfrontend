import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'domain/sell/agreement-meter': () => import('@/platform/domain/sell/agreement-meter/agreement-meter.stories'),
  'domain/sell/client-tile': () => import('@/platform/domain/sell/client-tile/client-tile.stories'),
  'domain/sell/deal-card': () => import('@/platform/domain/sell/deal-card/deal-card.stories'),
  'domain/sell/proposal-lineup-card': () => import('@/platform/domain/sell/proposal-lineup-card/proposal-lineup-card.stories'),
  'domain/sell/proposal-row': () => import('@/platform/domain/sell/proposal-row/proposal-row.stories'),
  'domain/sell/share-link-card': () => import('@/platform/domain/sell/share-link-card/share-link-card.stories'),
}
