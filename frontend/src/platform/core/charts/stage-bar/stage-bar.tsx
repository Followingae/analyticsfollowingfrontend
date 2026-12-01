import { Stub } from '@/platform/core/feedback/stub'
import type { StageBarProps } from './stage-bar.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function StageBar<S extends string>(_props: StageBarProps<S>) {
  return <Stub name="StageBar" size="text" parts={['segments', 'stage', 'n of m']} />
}
