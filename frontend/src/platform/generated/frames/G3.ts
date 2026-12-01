import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'foundations/kit/lint': () => import('@/platform/foundations/kit/lint/lint.stories'),
  'kit/mail-frame': () => import('@/platform/kit/mail-frame/mail-frame.stories'),
}
