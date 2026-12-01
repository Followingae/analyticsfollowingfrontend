import type { ComponentProps } from 'react'

/** The same picture at another width, for a screen that has the pixels. */
export interface StoreImageSource { src: string; /** Its width in pixels. */ width: number }
/** The only picture element of the platform. It draws an address only when it is one of our own places; anybody else's is never put into the page,
 *  so nothing is asked of them. Behind the picture, and alone when there is none, stand the initials on fill.
 *  className goes to the box, which the caller sizes; ref and every other prop go to the picture, when there is one. */
export interface StoreImageProps extends Omit<ComponentProps<'img'>, 'src' | 'srcSet' | 'alt' | 'style' | 'children' | 'width' | 'height'> {
  /** Any address, or none. */
  src: string | null | undefined
  /** What the picture shows. Empty beside a name that says it already. */
  alt: string
  /** Whose picture it is. Its initials are drawn behind: two letters for a person, one for an organisation, none for a plain picture. */
  name?: string | null
  /** person is round, organisation a square with corners of a quarter, plain a box whose corners the caller decides. */
  form?: 'person' | 'organisation' | 'plain'
  /** cover fills the box and cuts what does not fit, contain shows all of it. */
  fit?: 'cover' | 'contain'
  /** Other widths of the same picture. One that is not ours is left out. */
  set?: readonly StoreImageSource[]
}
