import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'domain/approvals/approval-card': () => import('@/platform/domain/approvals/approval-card/approval-card.stories'),
  'domain/approvals/approval-detail': () => import('@/platform/domain/approvals/approval-detail/approval-detail.stories'),
  'domain/approvals/decision-log': () => import('@/platform/domain/approvals/decision-log/decision-log.stories'),
}
