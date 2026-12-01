import { Stub } from '@/platform/core/feedback/stub'
import type { BadgeCountProps, UseAppBadge } from './badge-count.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function BadgeCount({ children }: BadgeCountProps) {
  return <Stub name="BadgeCount" size="control" parts={['icon', 'count']}>{children}</Stub>
}
/* Not built yet: it sets nothing. */
export const useAppBadge: UseAppBadge = () => undefined
