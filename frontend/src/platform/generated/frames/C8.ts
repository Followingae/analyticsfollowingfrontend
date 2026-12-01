import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'core/forms/combobox': () => import('@/platform/core/forms/combobox/combobox.stories'),
  'core/forms/date-picker': () => import('@/platform/core/forms/date-picker/date-picker.stories'),
  'core/forms/file-drop': () => import('@/platform/core/forms/file-drop/file-drop.stories'),
  'core/forms/form-section': () => import('@/platform/core/forms/form-section/form-section.stories'),
  'core/forms/form': () => import('@/platform/core/forms/form/form.stories'),
  'core/forms/inline-field': () => import('@/platform/core/forms/inline-field/inline-field.stories'),
  'core/forms/multi-select': () => import('@/platform/core/forms/multi-select/multi-select.stories'),
  'core/forms/save-bar': () => import('@/platform/core/forms/save-bar/save-bar.stories'),
  'core/forms/time-picker': () => import('@/platform/core/forms/time-picker/time-picker.stories'),
}
