import type { ReactNode } from 'react'

/** A creator as a photograph: their latest post, or their profile picture, in a 3:4 frame with a scrim at the foot for what stands on it.
 *  Our own store only. Without any picture: the initials on fill, and what stands on it turns to ink. */
export interface CreatorPhotoProps {
  /** For the initials and the alt. */
  name: string
  src?: string | null
  /** A larger file of the same picture, where we have one. */
  src1080?: string | null
  /** A tiny blurred one, or a colour, shown until the picture is there. */
  placeholder?: string | null
  /** tile: 3:4 in a grid. peek: 3:4, small. band: the three latest posts side by side over a header. */
  form?: 'tile' | 'peek' | 'band'
  /** band: the three pictures, newest first. */
  band?: readonly string[]
  /** Top start: one chip. */
  chip?: ReactNode
  /** Top end: the selection control. */
  select?: ReactNode
  /** On the scrim, above the name: figures. */
  figures?: ReactNode
  /** On the scrim, at the foot: the name block. */
  foot?: ReactNode
  /** The figures are being measured: a caption stands in their place. */
  analysing?: boolean
  /** In the first row of a page: asked for at once. */
  first?: boolean
}
