import { Stub } from '@/platform/core/feedback/stub'
import type { CommandBarProps } from './command-bar.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function CommandBar(_props: CommandBarProps) {
  return <Stub name="CommandBar" size="panel" parts={['search', 'recent', 'places', 'records', 'actions', 'preview']} />
}
