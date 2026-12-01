import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'templates/create-flow': () => import('@/platform/templates/create-flow/create-flow.stories'),
  'templates/record': () => import('@/platform/templates/record/record.stories'),
  'templates/workspace': () => import('@/platform/templates/workspace/workspace.stories'),
}
