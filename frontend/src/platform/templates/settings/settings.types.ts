export type { PageAction, SettingsProps } from '@/platform/templates/types'

/** The page while its values have not answered: the sections and the fields. */
export interface SettingsSkeletonProps {
  sections?: number
  /** "Who this changes" stands beside the fields. */
  affects?: boolean
}
