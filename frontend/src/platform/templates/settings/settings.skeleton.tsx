import { Stub } from '@/platform/core/feedback/stub'
import type { SettingsSkeletonProps } from './settings.types'

/* Not built yet. The page's loading file draws this, so a click answers at once. */
export function SettingsSkeleton(_props: SettingsSkeletonProps) {
  return <Stub name="SettingsSkeleton" size="page" parts={['sections', 'fields']} />
}
