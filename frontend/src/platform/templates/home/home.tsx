import { Stub } from '@/platform/core/feedback/stub'
import type { HomeProps } from './home.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Home(_props: HomeProps) {
  return <Stub name="Home" size="page" parts={['greeting', 'catch-up or live', 'waiting', 'tiles', 'work', 'watch', 'agenda', 'doors']} />
}
