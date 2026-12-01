/** A picture from our own store in a fixed box, so nothing jumps when it arrives. An address that is not ours is refused and never asked for:
 *  the fill stands there instead. Lazy, except in the first row of a page. */
export interface PictureProps {
  /** Our own store. null: no picture, the fill alone. */
  src: string | null
  /** What it shows. Empty beside a name that already says it. */
  alt: string
  /** native: the picture's own ratio, in Content. */
  aspect?: 'square' | '3/4' | '4/5' | '9/16' | 'video' | 'native'
  fit?: 'cover' | 'contain'
  /** In the first row of a page: asked for at once. */
  first?: boolean
  /** Given: a press opens it large. */
  onOpen?: () => void
}
