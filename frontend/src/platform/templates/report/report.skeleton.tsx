import { Stub } from '@/platform/core/feedback/stub'
import type { ReportSkeletonProps } from './report.types'

/* Not built yet. The page's loading file draws this, so a click answers at once. */
export function ReportSkeleton(_props: ReportSkeletonProps) {
  return <Stub name="ReportSkeleton" size="page" parts={['figures', 'baselines', 'rows']} />
}
