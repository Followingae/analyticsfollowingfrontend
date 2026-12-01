import type { Ref } from 'react'
import type { Pin, PinAnchor } from '@/platform/shared/review/timecode-pin'

/** One picture, video or frame of a piece. Every address is our own store's. */
export interface ReviewMedia {
  id: string
  kind: 'video' | 'image'
  /** A stream or a file. null: it cannot be shown, and its place says so. */
  src: string | null
  /** A plain file of the same video, for a browser that cannot play the stream. */
  fallback?: string | null
  poster: string | null
  /** A larger file of a picture, for zooming. */
  large?: string | null
  /** A tiny blurred one, or a colour, shown until the picture is there. */
  placeholder?: string | null
  seconds: number | null
  /** Its true shape: nothing is cropped in review. */
  aspect: 'square' | '4/5' | '9/16' | 'video'
  /** A captions track, where we have one. */
  captions?: string | null
  /** What it shows, for somebody who cannot see it. */
  alt: string
  /** What the creator said goes on it: a link sticker, a mention, a poll. */
  note?: string | null
  /** Against the version before, in a comparison of stories. */
  change?: 'added' | 'removed' | null
}
/** What the keys of a reviewer and a comparison ask of the player: Space, the arrows, P for a pin, and keeping two players in step. */
export interface ReviewPlayerHandle {
  toggle: () => void
  /** A video: five seconds. Pictures and frames: the next or the one before. */
  step: (by: 1 | -1) => void
  /** Where it stands now, as the anchor a pin made here would have. null: nothing is shown. */
  now: () => PinAnchor | null
  seek: (to: PinAnchor) => void
  pause: () => void
}
/** The media of a piece in its frame, played in place and never in a new tab. Video: controls on the frame's foot, the pins riding the scrub bar,
 *  sound on where the browser allows it, speed and full screen. A picture zooms where it is pressed and pans. A carousel shows its row of
 *  thumbnails, a story its segment bar and its strip of frames. Nothing starts with sound by itself that was not asked for. */
export interface ReviewPlayerProps {
  ref?: Ref<ReviewPlayerHandle>
  /** Its accessible name: "Reel 1 of 2 by Sara Haddad, version 2". */
  label: string
  /** In order. One for a video or a picture, several for a carousel or a story. */
  media: readonly ReviewMedia[]
  /** story: frames advance like the app does. step: one at a time. Left out: what the media are. */
  form?: 'single' | 'carousel' | 'story' | 'step'
  pins?: readonly Pin[]
  /** A pin on the bar or the picture was pressed: the caller opens its note. */
  onPin?: (pin: Pin) => void
  /** Given: a press on a picture adds a point there, and the caller makes the pin. */
  onPoint?: (anchor: PinAnchor) => void
  /** It moved: another player follows, and "Pin at 0:12" says the moment. */
  onMove?: (anchor: PinAnchor) => void
  /** The next piece, warmed so that it starts at once. */
  next?: ReviewMedia | null
  /** In the first row of a page: asked for at once. */
  first?: boolean
}
export interface ReviewPlayerSkeletonProps { aspect?: ReviewMedia['aspect'] }
