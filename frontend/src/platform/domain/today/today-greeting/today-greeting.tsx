import { Stub } from '@/platform/core/feedback/stub'
import type { TodayCatchUpProps, TodayGreetingProps } from './today-greeting.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function TodayGreeting(_props: TodayGreetingProps) {
  return <Stub name="TodayGreeting" size="block" parts={['greeting', 'day', 'role']} />
}
export function TodayCatchUp(_props: TodayCatchUpProps) {
  return <Stub name="TodayCatchUp" size="row" parts={['since', 'counts']} />
}
