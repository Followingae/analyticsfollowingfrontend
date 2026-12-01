import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'brand/briefs/budget-field': () => import('@/platform/brand/briefs/budget-field/budget-field.stories'),
  'brand/briefs/platforms-and-deliverables-picker': () => import('@/platform/brand/briefs/platforms-and-deliverables-picker/platforms-and-deliverables-picker.stories'),
  'brand/briefs/timeline-field': () => import('@/platform/brand/briefs/timeline-field/timeline-field.stories'),
  'brand/briefs/visit-locations-field': () => import('@/platform/brand/briefs/visit-locations-field/visit-locations-field.stories'),
}
