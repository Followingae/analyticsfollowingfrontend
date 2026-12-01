import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'primitives/checkbox': () => import('@/platform/primitives/checkbox/checkbox.stories'),
  'primitives/label': () => import('@/platform/primitives/label/label.stories'),
  'primitives/radio-group': () => import('@/platform/primitives/radio-group/radio-group.stories'),
  'primitives/select': () => import('@/platform/primitives/select/select.stories'),
  'primitives/slider': () => import('@/platform/primitives/slider/slider.stories'),
  'primitives/switch': () => import('@/platform/primitives/switch/switch.stories'),
  'primitives/tabs': () => import('@/platform/primitives/tabs/tabs.stories'),
  'primitives/toggle-group': () => import('@/platform/primitives/toggle-group/toggle-group.stories'),
}
