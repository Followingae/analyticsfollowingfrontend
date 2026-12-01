/** One post of a creator, as the server sends it. Every picture is a copy in our own store. */
export interface Post {
  id: string
  /** Our own store. null: no copy that can be shown, and the tile is not drawn. */
  image: string | null
  type: 'image' | 'reel' | 'carousel' | 'video'
  likes: number | null
  comments: number | null
  views: number | null
  postedAt: string | null
  /** The post's own address, as the server sends it. null: no link. */
  href: string | null
  /** A paid partnership, where we know it. */
  paid: boolean | null
}
/** One post cover from our own store. Square in strips, 3:4 in a peek and a hero, its own shape in Content. A reel or a carousel carries its glyph.
 *  The pointer or the focus brings its figures and its age. Without a picture it is not drawn and the parent closes up. */
export interface PostTileProps {
  post: Post
  aspect?: 'square' | '3/4' | '4/5' | '9/16' | 'native'
  /** Its corners follow what holds it: control inside a strip, card when it stands alone, none inside a strip's middle. */
  corners?: 'control' | 'card' | 'none'
  /** micro: 36 in a row, without figures. */
  size?: 'micro' | 'fluid'
  /** In the first row of a page: asked for at once. */
  first?: boolean
  /** Given: a press opens it large, with the arrow keys between posts. */
  onOpen?: (id: string) => void
}
export interface PostTileSkeletonProps { aspect?: PostTileProps['aspect']; size?: PostTileProps['size'] }
