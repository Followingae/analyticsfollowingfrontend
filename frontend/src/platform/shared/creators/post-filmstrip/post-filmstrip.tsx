import { Stub } from '@/platform/core/feedback/stub'
import type { PostFilmstripProps, PostFilmstripSkeletonProps } from './post-filmstrip.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function PostFilmstrip(_props: PostFilmstripProps) {
  return <Stub name="PostFilmstrip" size="tile" parts={['posts']} />
}
export function PostFilmstripSkeleton(_props: PostFilmstripSkeletonProps) {
  return <Stub name="PostFilmstripSkeleton" size="tile" parts={['posts']} />
}
