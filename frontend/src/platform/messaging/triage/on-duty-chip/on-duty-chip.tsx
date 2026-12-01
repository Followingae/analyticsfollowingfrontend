import { Stub } from '@/platform/core/feedback/stub'
import type { DutyRotaProps, DutyRotaSkeletonProps, OnDutyChipProps } from './on-duty-chip.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function OnDutyChip(_props: OnDutyChipProps) {
  return <Stub name="OnDutyChip" size="chip" parts={['face', 'on duty', 'name', 'until']} />
}
export function DutyRota(_props: DutyRotaProps) {
  return <Stub name="DutyRota" size="panel" parts={['days', 'shifts', 'cover', 'away']} />
}
export function DutyRotaSkeleton(_props: DutyRotaSkeletonProps) {
  return <Stub name="DutyRotaSkeleton" size="panel" parts={['7 days']} />
}
