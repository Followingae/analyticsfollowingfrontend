import { Stub } from '@/platform/core/feedback/stub'
import type { AgreementMeterProps, AgreementMeterSkeletonProps } from './agreement-meter.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function AgreementMeter(_props: AgreementMeterProps) {
  return <Stub name="AgreementMeter" size="block" parts={['left', 'months', 'bands']} />
}
export function AgreementMeterSkeleton(_props: AgreementMeterSkeletonProps) {
  return <Stub name="AgreementMeterSkeleton" size="block" parts={['left', 'months']} />
}
