import { Stub } from '@/platform/core/feedback/stub'
import type { MoneyProps, MoneySkeletonProps } from './money.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Money(_props: MoneyProps) {
  return <Stub name="Money" size="text" parts={['sign', 'digits']} />
}
export function MoneySkeleton(_props: MoneySkeletonProps) {
  return <Stub name="MoneySkeleton" size="text" parts={['digits']} />
}
