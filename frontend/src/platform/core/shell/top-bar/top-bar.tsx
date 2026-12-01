import { Stub } from '@/platform/core/feedback/stub'
import type { TopBarProps } from './top-bar.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function TopBar(_props: TopBarProps) {
  return <Stub name="TopBar" size="bar" parts={['breadcrumb', 'search', 'here', 'bell', 'account']} />
}
