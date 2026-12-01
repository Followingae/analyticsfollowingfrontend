import type { Ref } from 'react'
import type { Read } from '@/platform/data/query'
import type { Channel } from '@/platform/icons/marks'
import type { EntityRef } from '@/platform/lib/entity'
import type { ReviewMedia, ReviewPlayerHandle } from '@/platform/shared/review/review-player'
import type { Pin, PinAnchor } from '@/platform/shared/review/timecode-pin'

/** The five shapes a piece can have in review. The deliverable picks the shape, on the server. The kind of campaign never does. */
export type ShapeKind = 'draft' | 'story_frames' | 'post_live_proof' | 'visit_proof' | 'ugc_files'
/** One delivered file of a set. */
export interface UgcFile {
  id: string
  name: string
  media: ReviewMedia
  /** Its facts as numbers: the component writes the line. */
  width: number | null
  height: number | null
  bytes: number | null
  type: string
  /** The address a download asks for. null: downloads are not open, and no glyph is drawn. */
  download: string | null
}
interface Common {
  id: string
  /** "Reel 1 of 2". */
  deliverable: string
  /** The version that is shown. */
  version: number
  /** A video that is still being prepared: its poster with a thin bar and one line. */
  preparing?: boolean
}
/** What a shape draws, as the server sends it. Each shape holds only what it needs: a visit holds no payment, no phone number and no value of a barter. */
export type ShapeData =
  | (Common & { shape: 'draft'; media: readonly ReviewMedia[] })
  | (Common & { shape: 'story_frames'; frames: readonly ReviewMedia[]; /** What the creator said about the story as a whole. */ notes: string | null })
  | (Common & {
    shape: 'post_live_proof'; channel: Channel; /** The post's own address. */ href: string | null; /** The address no longer opens. */ broken: boolean; postedAt: string | null
    /** Our own copy of how it looks live. */ screenshot: ReviewMedia | null
    /** null: not in yet, and the strip is not drawn. */ insights: { views: number | null; reach: number | null; likes: number | null; saves: number | null; screenshot: string | null } | null
    /** Checked by the team. */ checked: boolean
  })
  | (Common & {
    shape: 'visit_proof'; branch: string; slot: string | null; checkedInAt: string | null; photos: readonly ReviewMedia[]
    /** What the venue said about the visit, in its own words. */ report: { venue: EntityRef; words: string; at: string | null } | null; checked: boolean
  })
  | (Common & {
    shape: 'ugc_files'; files: readonly UgcFile[]
    /** The rights as agreed, in the server's words, and when they end. soon: they end within the days the server watches. */ rights: { line: string; ends: string | null; soon: boolean } | null
  })
/** What a deliverable is in review: it decides what fills the stage. Every shape stands on the same stage, the media in a raised frame at the
 *  largest size that crops nothing, with its shape's chip above it. While it is read the frame stands at its final size. A piece that cannot be
 *  loaded says so in one line with Try again, and what stands beside it stays usable. */
export interface ReviewShapeProps {
  read: Read<ShapeData>
  /** The player inside it, for the keys of whoever holds the stage. */
  player?: Ref<ReviewPlayerHandle>
  pins?: readonly Pin[]
  onPin?: (pin: Pin) => void
  /** Given: a press on a picture adds a point. */
  onPoint?: (anchor: PinAnchor) => void
  onMove?: (anchor: PinAnchor) => void
  /** post_live_proof: given, "Compare with approved" is offered. */
  onCompare?: () => void
  /** ugc_files: given, every file that is open can be taken, and all of them at once. */
  onDownload?: (fileId: string | 'all') => void
  /** In the first row of a page: asked for at once. */
  first?: boolean
}
export interface ReviewShapeSkeletonProps { shape?: ShapeKind }
