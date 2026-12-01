import type { Post } from '@/platform/shared/creators/post-tile'

/** A row or a fixed grid of post tiles of one size: the outer corners on the container's radius, the inner ones square, no words.
 *  three and micro are not drawn with fewer posts than they hold, so no tile looks lopsided. six and hero draw what there is. No posts: not drawn. */
export interface PostFilmstripProps {
  /** What they are, for a screen reader: "Latest posts of Sara Haddad". */
  label: string
  /** Newest first. */
  posts: readonly Post[]
  /** three: under a tile's photograph. micro: three of 36 in a row. six: three by two at the head of a peek. hero: up to six 3:4 columns over a page. */
  form: 'three' | 'micro' | 'six' | 'hero'
  /** Posts to skip at the start: a card skips the one that is its photograph. */
  offset?: number
  /** In the first row of a page: asked for at once. */
  first?: boolean
  /** Given: a cell opens its post large. */
  onOpen?: (id: string) => void
}
export interface PostFilmstripSkeletonProps { form: PostFilmstripProps['form'] }
