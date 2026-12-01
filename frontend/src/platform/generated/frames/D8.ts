import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'domain/money/creator-payment-row': () => import('@/platform/domain/money/creator-payment-row/creator-payment-row.stories'),
  'domain/money/invoice-row': () => import('@/platform/domain/money/invoice-row/invoice-row.stories'),
  'domain/money/ledger-line': () => import('@/platform/domain/money/ledger-line/ledger-line.stories'),
  'domain/money/payout-run-card': () => import('@/platform/domain/money/payout-run-card/payout-run-card.stories'),
  'domain/today/today-greeting': () => import('@/platform/domain/today/today-greeting/today-greeting.stories'),
  'domain/today/waiting-on-me-item': () => import('@/platform/domain/today/waiting-on-me-item/waiting-on-me-item.stories'),
  'domain/today/watch-item': () => import('@/platform/domain/today/watch-item/watch-item.stories'),
}
