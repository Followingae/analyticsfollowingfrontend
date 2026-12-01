import { Stub } from '@/platform/core/feedback/stub'
import type { ShareLinkCardProps, ShareLinkCardSkeletonProps } from './share-link-card.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ShareLinkCard(_props: ShareLinkCardProps) {
  return <Stub name="ShareLinkCard" size="row-2" parts={['disc', 'purpose', 'address', 'audience', 'state', 'opens', 'copy', 'menu']} />
}
export function ShareLinkCardSkeleton(_props: ShareLinkCardSkeletonProps) {
  return <Stub name="ShareLinkCardSkeleton" size="row-2" parts={['disc', 'purpose']} />
}
