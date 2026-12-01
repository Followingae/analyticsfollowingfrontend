import { Stub } from '@/platform/core/feedback/stub'
import type { ReviewSettingsProps, ReviewSettingsSkeletonProps } from './review-settings.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ReviewSettings(_props: ReviewSettingsProps) {
  return <Stub name="ReviewSettings" size="panel" parts={['fields', 'preview', 'save bar']} />
}
export function ReviewSettingsSkeleton(_props: ReviewSettingsSkeletonProps) {
  return <Stub name="ReviewSettingsSkeleton" size="panel" parts={['fields']} />
}
