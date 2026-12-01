import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'messaging/log/brief-inbox-entry': () => import('@/platform/messaging/log/brief-inbox-entry/brief-inbox-entry.stories'),
  'messaging/log/log-adoption-strip': () => import('@/platform/messaging/log/log-adoption-strip/log-adoption-strip.stories'),
  'messaging/log/log-entry-page': () => import('@/platform/messaging/log/log-entry-page/log-entry-page.stories'),
  'messaging/log/log-entry-peek': () => import('@/platform/messaging/log/log-entry-peek/log-entry-peek.stories'),
  'messaging/log/log-entry-row': () => import('@/platform/messaging/log/log-entry-row/log-entry-row.stories'),
  'messaging/log/log-filters': () => import('@/platform/messaging/log/log-filters/log-filters.stories'),
  'messaging/log/log-search': () => import('@/platform/messaging/log/log-search/log-search.stories'),
  'messaging/log/log-tab': () => import('@/platform/messaging/log/log-tab/log-tab.stories'),
  'messaging/log/overdue-by-owner': () => import('@/platform/messaging/log/overdue-by-owner/overdue-by-owner.stories'),
  'messaging/log/today-log-block': () => import('@/platform/messaging/log/today-log-block/today-log-block.stories'),
}
