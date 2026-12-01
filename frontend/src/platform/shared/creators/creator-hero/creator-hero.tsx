import { Stub } from '@/platform/core/feedback/stub'
import type { CreatorHeroProps, CreatorHeroSkeletonProps } from './creator-hero.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function CreatorHero(_props: CreatorHeroProps) {
  return <Stub name="CreatorHero" size="panel" parts={['band', 'face', 'name', 'flags', 'figures', 'chip', 'owner', 'actions']} />
}
export function CreatorHeroSkeleton(_props: CreatorHeroSkeletonProps) {
  return <Stub name="CreatorHeroSkeleton" size="panel" parts={['band', 'face', 'figures']} />
}
