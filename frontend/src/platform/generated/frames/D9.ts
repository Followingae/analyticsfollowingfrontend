import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'domain/briefs/brief-to-sourcing-action': () => import('@/platform/domain/briefs/brief-to-sourcing-action/brief-to-sourcing-action.stories'),
  'domain/review/record-approval-via': () => import('@/platform/domain/review/record-approval-via/record-approval-via.stories'),
  'domain/review/remind-client-button': () => import('@/platform/domain/review/remind-client-button/remind-client-button.stories'),
  'domain/review/review-chase-list': () => import('@/platform/domain/review/review-chase-list/review-chase-list.stories'),
  'domain/review/review-settings': () => import('@/platform/domain/review/review-settings/review-settings.stories'),
  'domain/review/review-window-setting': () => import('@/platform/domain/review/review-window-setting/review-window-setting.stories'),
  'domain/review/send-for-review-bar': () => import('@/platform/domain/review/send-for-review-bar/send-for-review-bar.stories'),
}
