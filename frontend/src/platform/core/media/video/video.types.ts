import type { Ref } from 'react'

/** The only video element. Our own private files; a stream is attached on first play. Exactly one captions track, never sound without a press,
 *  keyboard controls. The player around it (review, content) takes the element through `ref` for its own keys. */
export interface VideoProps {
  /** A five-minute address of ours. null: nothing to play, the poster or the fill alone. */
  src: string | null
  /** What it is, for a screen reader: "Reel by Sara Haddad, version 2". */
  label: string
  poster?: string | null
  /** The one captions track. null: we have none. */
  captions?: { src: string; lang: string; label: string } | null
  aspect?: '9/16' | '4/5' | 'square' | 'video'
  /** own: play, time and sound drawn by us. none: the player around it draws them. */
  controls?: 'own' | 'none'
  /** Plays silently in a loop while it is seen: a tile of a post. Never with sound. */
  ambient?: boolean
  ref?: Ref<HTMLVideoElement>
  /** Seconds, as it plays: for pins on a timecode. */
  onTime?: (seconds: number) => void
}
