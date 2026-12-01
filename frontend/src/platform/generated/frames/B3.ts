import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'brand/briefs/brief-assist': () => import('@/platform/brand/briefs/brief-assist/brief-assist.stories'),
  'brand/briefs/brief-attachments': () => import('@/platform/brand/briefs/brief-attachments/brief-attachments.stories'),
  'brand/briefs/brief-flow-in-shell': () => import('@/platform/brand/briefs/brief-flow-in-shell/brief-flow-in-shell.stories'),
  'brand/briefs/brief-sent-confirmation': () => import('@/platform/brand/briefs/brief-sent-confirmation/brief-sent-confirmation.stories'),
  'brand/briefs/quick-brief': () => import('@/platform/brand/briefs/quick-brief/quick-brief.stories'),
}
