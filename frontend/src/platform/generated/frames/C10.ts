import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'core/links/back-link': () => import('@/platform/core/links/back-link/back-link.stories'),
  'core/links/breadcrumb': () => import('@/platform/core/links/breadcrumb/breadcrumb.stories'),
  'core/page/page-header': () => import('@/platform/core/page/page-header/page-header.stories'),
  'core/page/record-header': () => import('@/platform/core/page/record-header/record-header.stories'),
  'core/page/record-tabs': () => import('@/platform/core/page/record-tabs/record-tabs.stories'),
  'core/shell/account-menu': () => import('@/platform/core/shell/account-menu/account-menu.stories'),
  'core/shell/app-shell': () => import('@/platform/core/shell/app-shell/app-shell.stories'),
  'core/shell/bell-button': () => import('@/platform/core/shell/bell-button/bell-button.stories'),
  'core/shell/command-bar': () => import('@/platform/core/shell/command-bar/command-bar.stories'),
  'core/shell/keyboard-help': () => import('@/platform/core/shell/keyboard-help/keyboard-help.stories'),
  'core/shell/phone-nav': () => import('@/platform/core/shell/phone-nav/phone-nav.stories'),
  'core/shell/sidebar': () => import('@/platform/core/shell/sidebar/sidebar.stories'),
  'core/shell/skip-link': () => import('@/platform/core/shell/skip-link/skip-link.stories'),
  'core/shell/stepper': () => import('@/platform/core/shell/stepper/stepper.stories'),
  'core/shell/top-bar': () => import('@/platform/core/shell/top-bar/top-bar.stories'),
}
