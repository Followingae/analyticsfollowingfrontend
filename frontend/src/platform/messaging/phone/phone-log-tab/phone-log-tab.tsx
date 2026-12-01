import { Stub } from '@/platform/core/feedback/stub'
import type { PhoneLogItem, PhoneLogTabProps } from './phone-log-tab.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function PhoneLogTab(_props: PhoneLogTabProps) {
  return <Stub name="PhoneLogTab" size="control" parts={['plus', 'log']} />
}
export const phoneLogItem: PhoneLogItem = ({ current, unread, onHold }) => ({ id: 'log', label: 'Log', href: '/work/log', icon: 'notebookPen', count: unread, current, onHold })
