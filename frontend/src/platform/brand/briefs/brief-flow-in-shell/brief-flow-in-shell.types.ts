import type { ReactNode } from 'react'
import type { AssistAsk, AssistOn, AssistState } from '@/platform/brand/briefs/brief-assist'
import type { BriefFileLimits, BriefLink } from '@/platform/brand/briefs/brief-attachments'
import type { BudgetAnswer } from '@/platform/brand/briefs/budget-field'
import type { BriefDeliverable, BriefFormats, BriefPlatform } from '@/platform/brand/briefs/platforms-and-deliverables-picker'
import type { TimelineAnswer, WorkingDays } from '@/platform/brand/briefs/timeline-field'
import type { VisitAnswer } from '@/platform/brand/briefs/visit-locations-field'
import type { Act } from '@/platform/data/act'
import type { SearchGroup } from '@/platform/data/ports'
import type { ReadDef } from '@/platform/data/query'
import type { IconKey } from '@/platform/icons/map'
import type { BriefDocument } from '@/platform/shared/briefs/brief-review'
import type { RoomProps } from '@/platform/templates/types'
import type * as z from 'zod/mini'

type Words = readonly string[]
type Line = string | null
/** The answers of a brief, section by section, under the names the server keeps them by, so that a path such as "campaign.name" reads the same on
 *  both sides. Nothing is required, and every part may be missing. */
export interface BriefAnswers {
  contact?: { name?: Line; role?: Line; email?: Line; phone?: Line }
  campaign?: { name?: Line; product?: Line; objectives?: Words; background?: Line; key_messages?: Line }
  audience?: { markets?: Words; cities?: Line; age_ranges?: Words; genders?: Words; languages?: Words; notes?: Line }
  creators?: {
    tiers?: Words; categories?: Words; count?: number | null; advise?: boolean | null; creator_gender?: Line; creator_languages?: Words
    liked_handles?: Words; avoid_handles?: Words; avoid_brands?: Words; exclusivity_days?: number | null; notes?: Line
  }
  platforms?: readonly BriefPlatform[]
  deliverables?: readonly BriefDeliverable[]
  tagging?: { accounts?: Words; hashtags?: Words; promo_code?: Line; link?: Line; collab_post?: boolean | null; link_sticker?: boolean | null; notes?: Line }
  visit?: VisitAnswer
  compensation?: BudgetAnswer
  usage?: { rights?: 'organic' | 'paid_ads' | 'full_buyout' | null; days?: number | null; raw_footage?: boolean | null }
  content?: {
    styles?: Words; shoot_locations?: Words; shoot_notes?: Line; dos?: Line; donts?: Line; tones?: Words; references?: Words
    approval_required?: boolean | null; guidelines_link?: Line; notes?: Line
  }
  timeline?: TimelineAnswer
  success?: { kpis?: Words; reporting?: Line; anything_else?: Line }
}
/** One choice of a question. meta: a short line under it. */
export interface BriefChoice { value: string; label: string; icon?: IconKey; meta?: string }
/** How a question is answered. choice, choices: tiles, where other lets a word of their own be added. tags: several words. yes: a switch. The last
 *  five are the parts that are made for a brief, and answer a section whole. */
export type BriefAnswerKind =
  | { is: 'choice' | 'choices'; options: readonly BriefChoice[]; other?: true }
  | { is: 'text'; long?: true; placeholder?: string; /** The helper may put these notes in order. */ tidy?: true }
  | { is: 'tags'; placeholder?: string } | { is: 'number'; unit?: string; min?: number } | { is: 'yes' } | { is: 'day' }
  | { is: 'budget' | 'deliverables' | 'visit' | 'timeline' | 'attachments' }
/** One question, as data: what is asked, where its answer stands ("campaign.name", or the section: "compensation"), and how it is answered. */
export interface BriefQuestion { path: string; ask: string; sub?: string; answer: BriefAnswerKind }
/** One step of the full form: its questions, in order. */
export interface BriefStep { id: string; title: string; label: string; hint?: string; questions: readonly BriefQuestion[] }
/** A brief while it is written, and after. */
export interface BriefDraft {
  id: string
  name: string | null
  answers: BriefAnswers
  /** Answers the helper filled and nobody has confirmed, by path. They count as open. */
  proposed: readonly string[]
  /** Where it was left. null: at the start. */
  step: string | null
  path: 'quick' | 'full' | null
  /** The same brief as a document, for the review before it is sent. It holds the files. */
  document: BriefDocument
  links: readonly BriefLink[]
  assist: { on: AssistOn; last: AssistState | null }
  working: WorkingDays | null
  /** It was sent, or this person may not write in it. */
  readOnly: boolean
  shared: boolean
  revision: string
}
/** The sections that changed, and where the person is. */
export interface BriefSave { id: string; answers: BriefAnswers; step: string | null; path: 'quick' | 'full' | null; revision: string }
/** A file that is stored already, or an address. */
export type BriefEnclosure = { id: string; file: string } | { id: string; link: string }
export interface BriefFlowActs {
  save: Act<BriefSave, unknown, 'saveBrief'>
  send: Act<{ id: string; revision: string }, unknown, 'sendBrief'>
  attach: Act<BriefEnclosure, unknown, 'attachFile'>
  detach: Act<BriefEnclosure, unknown, 'removeBriefFile'>
  share: Act<{ id: string }, unknown, 'shareBrief'>
  assist: Act<AssistAsk, unknown, 'assistBrief'>
  confirm: Act<{ id: string; paths: readonly string[] }, unknown, 'confirmFilled'>
}
/** What is offered with one press and what may come in, as the area knows it. */
export interface BriefFlowOffer {
  /** Whole dirhams. */
  presets: readonly number[]
  formats: BriefFormats
  files: BriefFileLimits
  /** Finds a place by typing. null: the place is typed. */
  places: ((text: string) => ReadDef<readonly SearchGroup[]>) | null
}
/** Writing a brief, one question or one step at a time, in a room of its own on the dark ground. It starts with three ways in, goes on where it was
 *  left, saves as it goes, shows everything before it is sent and says so once it is. What is typed is kept on the device and by the server, and a
 *  step is saved when it is left. Changed in another tab: keep mine, or take theirs. Nothing is required to move on. It gives the Room template
 *  its bar, stage and foot. Keys: Ctrl+Enter goes on, Ctrl+S saves, Escape closes, number keys choose a tile on the quick path. */
export interface BriefFlowInShellProps {
  brief: ReadDef<BriefDraft>
  acts: BriefFlowActs
  schema: z.core.$ZodType<BriefAnswers, BriefAnswers>
  /** The steps of the full form. */
  steps: readonly BriefStep[]
  /** The questions of the quick path, in their fixed order. Only the open ones are asked. */
  questions: readonly BriefQuestion[]
  offer: BriefFlowOffer
  /** account: somebody who is signed in. link: somebody with the link alone, who is asked first who they are. */
  form?: 'account' | 'link'
  /** Where what is typed is kept between two saves. null: it keeps none. */
  place: string | null
  /** The way out, and the two ways on after it was sent. */
  close: RoomProps['close']
  homeHref: string | null
  /** What the page of a sent brief shows, in place of the questions. */
  sent: (draft: BriefDraft) => ReactNode
  /** Draws the room: `(room) => <Room {...room} />`. */
  children: (room: RoomProps) => ReactNode
}
export interface BriefFlowInShellSkeletonProps { at?: 'start' | 'question' | 'review' }
