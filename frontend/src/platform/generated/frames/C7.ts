import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'core/forms/checkbox': () => import('@/platform/core/forms/checkbox/checkbox.stories'),
  'core/forms/field': () => import('@/platform/core/forms/field/field.stories'),
  'core/forms/input': () => import('@/platform/core/forms/input/input.stories'),
  'core/forms/money-input': () => import('@/platform/core/forms/money-input/money-input.stories'),
  'core/forms/percent-input': () => import('@/platform/core/forms/percent-input/percent-input.stories'),
  'core/forms/radio': () => import('@/platform/core/forms/radio/radio.stories'),
  'core/forms/select': () => import('@/platform/core/forms/select/select.stories'),
  'core/forms/slider': () => import('@/platform/core/forms/slider/slider.stories'),
  'core/forms/switch': () => import('@/platform/core/forms/switch/switch.stories'),
  'core/forms/textarea': () => import('@/platform/core/forms/textarea/textarea.stories'),
}
