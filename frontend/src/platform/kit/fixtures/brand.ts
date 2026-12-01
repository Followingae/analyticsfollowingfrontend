import * as z from 'zod/mini'
import type { AssistState } from '@/platform/brand/briefs/brief-assist'
import type { BriefLink } from '@/platform/brand/briefs/brief-attachments'
import type { BriefAnswers, BriefDraft, BriefFlowActs, BriefFlowOffer, BriefQuestion, BriefStep } from '@/platform/brand/briefs/brief-flow-in-shell'
import type { BudgetAnswer } from '@/platform/brand/briefs/budget-field'
import type { BriefRow } from '@/platform/brand/briefs/my-briefs-list'
import type { BriefSummary } from '@/platform/brand/briefs/new-brief-entry'
import type { DeliverablesAnswer } from '@/platform/brand/briefs/platforms-and-deliverables-picker'
import type { TimelineAnswer } from '@/platform/brand/briefs/timeline-field'
import type { BriefLocation, VisitAnswer } from '@/platform/brand/briefs/visit-locations-field'
import type { ReviewGlance } from '@/platform/brand/queues/brand-home-review-block'
import type { QueuePiece, ReviewSummary } from '@/platform/brand/queues/brand-review-queue'
import type { CampaignReviewData, CampaignSegment, ExpectedWork } from '@/platform/brand/queues/campaign-review-tab'
import type { NextExpected } from '@/platform/brand/queues/review-empty-caught-up'
import type { ReviewEmailData } from '@/platform/brand/queues/review-email'
import type { DecisionActs, PieceAnswer, PieceChanges } from '@/platform/brand/reviewer/decision-bar'
import type { PieceVersion, ReviewPiece } from '@/platform/brand/reviewer/review-context-panel'
import type { PieceMark, ReviewerDefs } from '@/platform/brand/reviewer/reviewer'
import type { TalkRequest } from '@/platform/brand/reviewer/talk-to-us-action'
import { defineAction, defineBulk, type Act, type Press } from '@/platform/data/act'
import { ApiError } from '@/platform/data/http'
import type { ListDef, ReadDef } from '@/platform/data/query'
import { nothing } from '@/platform/data/small'
import { openProblem } from '@/platform/data/wire.pure'
import type { Story } from '@/platform/kit/define'
import type { ReviewEvent } from '@/platform/shared/review/review-timeline'
import { at, dayOf } from './clock'
import { BRAND_CO, creatorRef, many, ref, SUMMER_LAUNCH } from './core'
import { briefDocument, CAPTION, CHECKS, EVENTS, file, pin, POINTS, reviewItem, reviewWindow, shape } from './domain'
import { PLATES } from './plates'

/* The shared builders of brand: one of everything a client's pages draw, the definitions a room is given, and what the server would say to each press.
   Every builder takes what a story changes as its last argument. Stories only: amounts are round, pictures are the drawn plates, nobody is anybody. */
export const none = (): void => undefined
export const LONG_TEXT = 'Summer is here and the whole family is invited. Come for the new menu, stay for the view, and bring everybody you know. '.repeat(8).trim()

/* Reads and lists as definitions. */
/** A read that is there at once. */
export const readOf = <T>(name: string, data: T): ReadDef<T> => nothing(`brand-${name}`, data)
/** A read nobody has asked yet, so that it stays loading. */
export const waiting = <T>(name: string): ReadDef<T> => ({ ...nothing<never>(`brand-wait-${name}`, undefined as never), enabled: false })
/** A read that failed. 404: it is not there, or never was theirs. */
export const broken = <T>(name: string, status: 500 | 404 = 500): ReadDef<T> => ({ key: ['fp', 'none', `brand-broken-${name}-${status}`], fetch: () => Promise.reject(new ApiError(openProblem(status, null, 'req_story_1'))), fresh: 'lookup' })
const listDef = <R>(name: string, rows: readonly R[]): ListDef<R> => ({ key: ['fp', 'none', `brand-list-${name}`], fetch: async () => ({ data: rows, meta: { next: null, total: rows.length, asOf: null }, submitted: null, scheduled: false, undo: null }), fresh: 'lookup' })

/* A piece and the answers to it. */
const version = (number: number, over: Partial<PieceVersion> = {}): PieceVersion => ({ number, sentAt: at(number * 3 - 6, '15:10'), caption: CAPTION, added: [], removed: [], asked: null, ...over })
export const reviewPiece = (i: number, over: Partial<ReviewPiece> = {}): ReviewPiece => ({
  ...reviewItem(i, { version: 2 }), revision: '7', mode: 'decide', band: 'micro', rounds: { allowed: 2, used: 1, givenBack: 0 }, caption: CAPTION, checks: CHECKS, points: POINTS,
  versions: [version(1, { asked: { by: 'Noura Saeed', at: at(-4, '11:20'), via: null, note: 'Start with the product, then the view.', pins: [pin(0)] } }), version(2)],
  usage: { line: 'Paid ads for 90 days', ends: dayOf(90) }, decision: null, expectedOn: null, events: EVENTS.slice(0, 3), eventsTotal: EVENTS.length, downloads: true, opens: [], manager: true, ...over,
})
/** Who decided, and when. */
export const DECISION: ReviewEvent = { id: 'decision_1', at: at(-1, '14:05'), what: 'approved', actor: { kind: 'person', id: 'person_noura_saeed', name: 'Noura Saeed' } }
/** What changes on a piece that was approved. */
export const DECIDED: Partial<ReviewPiece> = { mode: 'read', state: 'approved', decidedAt: at(-1, '14:05'), decision: DECISION }
/** What changes on a piece whose new version is awaited. */
export const ASKED: Partial<ReviewPiece> = { mode: 'read', state: 'changes_requested', expectedOn: dayOf(3), decision: { id: 'decision_2', at: at(-1, '14:05'), what: 'changes_asked', actor: 'client', note: 'Start with the product, then the view.' } }
/** A piece with nothing to read beside it. */
export const BARE: Partial<ReviewPiece> = { band: null, rounds: null, window: null, caption: null, checks: [], points: [], versions: [version(1)], version: 1, usage: null, events: [], eventsTotal: 0, downloads: false, manager: false }
export const HISTORY: ListDef<ReviewEvent> = listDef('history', EVENTS)

const told = { answers: z.unknown(), side: 'brand', touches: () => [] } as const
const answerAt = (v: { id: string }): `/${string}` => `/review/${v.id}/answer`
const talkAt = (v: { id: string }): `/${string}` => `/review/${v.id}/talk`
export const TALK: Act<TalkRequest, unknown, 'talkToUs'> = defineAction<TalkRequest>()({ ...told, verb: 'talkToUs', at: talkAt, body: (v) => ({ kind: 'talk', text: v.text }), receipt: () => 'Sent to your Account Manager' })
export const FLAG: Act<TalkRequest, unknown, 'flagProblem'> = defineAction<TalkRequest>()({ ...told, verb: 'flagProblem', at: talkAt, body: (v) => ({ kind: 'flag', text: v.text }), receipt: () => 'Flagged for your Account Manager' })
export const DECISION_ACTS: DecisionActs = {
  approve: defineAction<PieceAnswer>()({ ...told, verb: 'approvePiece', at: answerAt, body: (v) => ({ answer: 'approved', version_n: v.version, expected_version: v.revision }), receipt: () => 'Approved' }),
  changes: defineAction<PieceChanges>()({ ...told, verb: 'requestChanges', at: answerAt, body: (v) => ({ answer: 'changes', version_n: v.version, expected_version: v.revision, note: v.request.note }), receipt: () => 'Changes sent to Following' }),
  confirm: defineAction<PieceAnswer>()({ ...told, verb: 'confirmProof', at: answerAt, body: (v) => ({ answer: 'confirmed', version_n: v.version, expected_version: v.revision }), receipt: () => 'Confirmed' }),
  talk: TALK, flag: FLAG,
}
type Answers = NonNullable<Story['answers']>
const HELD = { data: { state: 'scheduled' }, meta: { undo: { id: 'x', seconds: 5 } } }
/** Every answer is held for five seconds, and can be taken back. */
export const ANSWER_ANSWERS: Answers = { 'POST /brand/review/item_0/answer': HELD, 'POST /brand/review/item_1/answer': HELD, 'POST /brand/review/item_0/talk': HELD, 'POST /brand/undo/x': { data: { state: 'undone' } } }
/** A colleague was faster. */
export const ANSWER_REFUSED: Answers = { 'POST /brand/review/item_0/answer': { status: 409, code: 'stale', detail: 'Your colleague approved this a moment ago.' }, 'POST /brand/review/item_0/talk': { status: 503, detail: 'We could not send it just now. What you wrote is kept.' } }
const MARK: ReviewerDefs['mark'] = defineAction<PieceMark>()({ ...told, verb: 'markPiece', at: (v) => `/review/${v.id}/mark`, body: (v) => v, receipt: () => 'Read' })
export const reviewerDefs = (over: Partial<ReviewerDefs> = {}): ReviewerDefs => ({
  piece: (id) => readOf(`piece-${id}`, reviewPiece(Number(id.replace(/\D/g, '')))), shape: (id, n) => readOf(`shape-${id}-${n}`, shape('draft')), history: () => HISTORY,
  order: readOf('order', { steps: many(18, (i) => ({ id: `item_${i}`, poster: PLATES[i % PLATES.length] ?? null })), total: 18 }), acts: DECISION_ACTS, mark: MARK, onDownload: none, onOpenSet: none, ...over,
})

/* The queue, the home and the campaign. */
export const NEXT: NextExpected = { count: 3, campaign: 'Summer Launch', on: dayOf(3) }
export const queuePiece = (i: number, over: Partial<QueuePiece> = {}): QueuePiece => ({ ...reviewItem(i), mode: 'decide', expectedOn: null, postHref: null, changed: null, ...over })
/** Pieces as they come: past due, due today, tomorrow, later, and one without a day. */
export const queuePieces = (count: number): QueuePiece[] => many(count, (i) => queuePiece(i, { window: [reviewWindow({ due: at(-1, '17:00'), phase: 'past', passed: 3, lateBy: 1 }), reviewWindow({ due: at(0, '17:00'), phase: 'today' }), reviewWindow({ due: at(1, '17:00'), phase: 'tomorrow' }), reviewWindow(), null][i % 5] ?? null }))
export const reviewGlance = (over: Partial<ReviewGlance> = {}): ReviewGlance => ({ toReview: 12, soonest: reviewWindow({ due: at(0, '17:00'), phase: 'today' }), first: 'item_0', strip: many(5, (i) => reviewItem(i)), more: 7, ...over })
export const NOTHING_WAITS: ReviewGlance = reviewGlance({ toReview: 0, soonest: null, first: null, strip: [], more: 0 })
export const reviewSummary = (over: Partial<ReviewSummary> = {}): ReviewSummary => ({
  ...reviewGlance({ toReview: 18, more: 13 }), changesAsked: 4, approved: 30, next: NEXT, campaigns: [{ value: 'campaign_1', label: 'Summer Launch', count: 12 }, { value: 'campaign_2', label: 'Summer Launch, family', count: 6 }],
  creators: many(3, (i) => ({ value: creatorRef(i).id, label: creatorRef(i).name, count: 6 })), shapes: [{ value: 'draft', label: 'Reels', count: 14 }, { value: 'story_frames', label: 'Stories', count: 4 }], ...over,
})
const maker = (i: number) => ({ ...reviewItem(i).creator })
export const NO_COUNTS: Readonly<Record<CampaignSegment, number>> = { to_review: 0, changes: 0, approved: 0, live: 0 }
export const EXPECTED: readonly ExpectedWork[] = [{ id: 'expected_0', creator: maker(0), what: '2 reels', on: dayOf(3) }, { id: 'expected_1', creator: maker(1), what: '1 reel, 3 stories', on: null }]
export const campaignReview = (over: Partial<CampaignReviewData> = {}): CampaignReviewData => ({
  id: SUMMER_LAUNCH.id, name: 'Summer Launch', kind: 'managed', windowDays: 3, rounds: 2, counts: { to_review: 6, changes: 2, approved: 14, live: 9 },
  groups: many(2, (g) => ({ id: creatorRef(g).id, creator: maker(g), label: null, pieces: many(3, (i) => queuePiece(g * 3 + i, { creator: maker(g) })) })), expected: [], subs: [], first: 'item_0', ...over,
})
export const APPROVE_MANY = defineBulk({ verb: 'approvePieces', at: '/review/bulk/approve', said: (n) => `${n} approved`, touches: [], side: 'brand' })
const BULK_CARD = { data: { title: 'Approve 4 pieces?', flags: ['Nobody on your side has opened these yet: Reel 1 of 2, Stories'], version: null, confirm: 'card_1', confirm_required: true } }
export const BULK_ANSWERS: Answers = { 'POST /brand/review/bulk/approve/preview': BULK_CARD, 'POST /brand/review/bulk/approve': { data: { done: 3, refused: [{ id: 'item_3', name: 'Reel 1 of 2', why: 'Your colleague approved this a moment ago.' }] } } }
export const reviewEmail = (over: Partial<ReviewEmailData> = {}): ReviewEmailData => ({
  brand: BRAND_CO, count: 3, campaign: 'Summer Launch', due: at(7, '17:00'), pieces: many(3, (i) => ({ id: `item_${i}`, poster: PLATES[i] ?? null, creator: creatorRef(i).name, deliverable: 'Reel 1 of 2' })),
  from: { is: 'automatic' }, href: 'https://example.com/review/item_0', choicesHref: 'https://example.com/settings', why: 'You get this because you review content for Brand Co.', ...over,
})

/* Briefs. */
export const BUDGET: BudgetAnswer = { mode: 'paid', budget_aed: 25_000, budget_kind: 'campaign' }
export const BARTER: BudgetAnswer = { mode: 'barter', barter_items: [{ name: 'Dinner for two', value_aed: 500, description: 'Any evening' }, { name: 'Gift box', value_aed: 150, description: null }], fulfilment_mode: 'dine_in' }
export const DELIVERABLES: DeliverablesAnswer = { platforms: ['instagram', 'tiktok'], deliverables: [{ platform: 'instagram', format: 'reel', quantity: 1 }, { platform: 'instagram', format: 'story', quantity: 3 }, { platform: 'tiktok', format: 'video', quantity: 1 }], count: 6, advise: false }
export const location = (i: number): BriefLocation => ({ name: `Brand Co Cafe ${i + 1}`, address: 'The promenade', area: 'Marina', map_url: 'https://example.com/map/1', days: ['mon', 'tue', 'wed', 'thu'], from: '12:00', to: '22:00', per_slot: 2, notes: 'Ask for the manager, valet at the front.' })
export const VISIT: VisitAnswer = { needed: true, locations: [location(0)], guests: 2 }
export const TIMELINE: TimelineAnswer = { live_from: dayOf(34), live_to: dayOf(48), key_day: dayOf(40), key_day_name: 'Opening evening', content_by: dayOf(30) }
export const LINKS: readonly BriefLink[] = [{ href: 'https://example.com/board/1', site: 'A mood board' }, { href: 'https://example.com/folder/2', site: null }]
export const assistState = (over: Partial<AssistState> = {}): AssistState => ({ kind: 'describe', state: 'done', at: at(0, '14:04'), field: null, filled: [], said: null, ...over })
export const BRIEF_OFFER: BriefFlowOffer = {
  presets: [10_000, 25_000, 50_000, 100_000], files: { accept: ['application/pdf', 'image/*', 'video/*'], maxBytes: 25_000_000, maxLinks: 10 }, places: null,
  formats: {
    instagram: [{ format: 'reel', label: 'Reel' }, { format: 'story', label: 'Story' }, { format: 'post', label: 'Post' }, { format: 'carousel', label: 'Carousel' }, { format: 'live', label: 'Live' }],
    tiktok: [{ format: 'video', label: 'Video' }, { format: 'live', label: 'Live' }], snapchat: [{ format: 'story', label: 'Story' }, { format: 'spotlight', label: 'Spotlight' }], youtube: [{ format: 'short', label: 'Short' }, { format: 'video', label: 'Video' }],
  },
}
const GOAL: BriefQuestion = { path: 'campaign.objectives', ask: 'What is it for?', sub: 'Choose one or more.', answer: { is: 'choices', options: [{ value: 'awareness', label: 'Awareness', icon: 'megaphone' }, { value: 'launch', label: 'Launch', icon: 'rocket' }, { value: 'footfall', label: 'Footfall', icon: 'store' }, { value: 'sales', label: 'Sales', icon: 'shoppingBag' }] } }
const PRODUCT: BriefQuestion = { path: 'campaign.product', ask: 'What are we promoting?', answer: { is: 'text', long: true, tidy: true } }
const WORK: BriefQuestion = { path: 'deliverables', ask: 'What should creators make?', answer: { is: 'deliverables' } }
const PAY: BriefQuestion = { path: 'compensation', ask: 'What do creators get?', answer: { is: 'budget' } }
const WHEN: BriefQuestion = { path: 'timeline', ask: 'When does it go live?', answer: { is: 'timeline' } }
export const QUESTIONS: readonly BriefQuestion[] = [GOAL, PRODUCT, WORK, PAY, WHEN]
export const STEPS: readonly BriefStep[] = [
  { id: 'campaign', title: 'The campaign', label: 'Campaign', hint: 'Rough notes are fine.', questions: [{ path: 'campaign.name', ask: 'What is it called?', answer: { is: 'text' } }, GOAL, PRODUCT] },
  { id: 'content', title: 'Platforms and posts', label: 'Content', questions: [WORK, { path: 'attachments', ask: 'Anything we should see?', answer: { is: 'attachments' } }] },
  { id: 'visit', title: 'Visit', label: 'Visit', questions: [{ path: 'visit', ask: 'Do creators come to you?', answer: { is: 'visit' } }] }, { id: 'budget', title: 'Budget', label: 'Budget', questions: [PAY] }, { id: 'timing', title: 'Timing', label: 'Timing', questions: [WHEN] },
]
export const BRIEF_SCHEMA: z.core.$ZodType<BriefAnswers, BriefAnswers> = z.custom<BriefAnswers>((v) => typeof v === 'object' && v !== null)
export const briefDraft = (over: Partial<BriefDraft> = {}): BriefDraft => ({
  id: 'brief_0', name: 'Summer Launch', answers: { campaign: { name: 'Summer Launch', product: 'A new summer menu', objectives: ['launch'] }, ...DELIVERABLES_PART, compensation: BUDGET, timeline: TIMELINE }, proposed: [], step: 'content', path: 'full',
  document: briefDocument({ files: [file(5)] }), links: LINKS, assist: { on: 'on', last: null }, working: { days: 24, tight: false }, readOnly: false, shared: false, revision: '3', ...over,
})
const DELIVERABLES_PART: Pick<BriefAnswers, 'platforms' | 'deliverables' | 'creators'> = { platforms: ['instagram', 'tiktok'], deliverables: [{ platform: 'instagram', format: 'reel', quantity: 1 }], creators: { count: 6, categories: ['Food'] } }
/** What changes on a brief nobody has answered anything in. */
export const EMPTY: Partial<BriefDraft> = { answers: {}, name: null, step: null, path: null, document: briefDocument({ name: null, sections: [], summary: null, files: [] }), links: [], working: null }
const onBrief = { ...told, body: (v: object) => v }
const saved = { ...onBrief, verb: 'saveBrief', receipt: () => 'Saved' } as const
export const BRIEF_ACTS: BriefFlowActs = {
  save: defineAction<Parameters<BriefFlowActs['save']['send']>[0]>()({ ...saved, at: (v) => `/briefs/${v.id}/save` }),
  send: defineAction<Parameters<BriefFlowActs['send']['send']>[0]>()({ ...onBrief, verb: 'sendBrief', at: (v) => `/briefs/${v.id}/send`, receipt: () => 'Brief sent' }),
  attach: defineAction<Parameters<BriefFlowActs['attach']['send']>[0]>()({ ...onBrief, verb: 'attachFile', at: (v) => `/briefs/${v.id}/file`, receipt: () => 'Attached' }),
  detach: defineAction<Parameters<BriefFlowActs['detach']['send']>[0]>()({ ...onBrief, verb: 'removeBriefFile', at: (v) => `/briefs/${v.id}/file-remove`, receipt: () => 'Removed' }),
  share: defineAction<Parameters<BriefFlowActs['share']['send']>[0]>()({ ...onBrief, verb: 'shareBrief', at: (v) => `/briefs/${v.id}/share`, receipt: () => 'Shared with your team' }),
  assist: defineAction<Parameters<BriefFlowActs['assist']['send']>[0]>()({ ...onBrief, verb: 'assistBrief', at: (v) => `/briefs/${v.id}/assist`, receipt: () => 'Filled' }),
  confirm: defineAction<Parameters<BriefFlowActs['confirm']['send']>[0]>()({ ...onBrief, verb: 'confirmFilled', at: (v) => `/briefs/${v.id}/confirm`, receipt: () => 'Checked' }),
}
const BRIEF_CARD = { data: { title: 'Send Summer Launch to Following', flags: ['Your Account Manager is told.'], version: '3', confirm: 'card_2', confirm_required: false } }
export const BRIEF_ANSWERS: Answers = { 'POST /brand/briefs/brief_0/save': { data: { id: 'brief_0' } }, 'POST /brand/briefs/brief_0/send/preview': BRIEF_CARD, 'POST /brand/briefs/brief_0/send': { data: { id: 'brief_0' } } }
export const BRIEF_OFFLINE: Answers = { 'POST /brand/briefs/brief_0/save': 'offline' }
export const BRIEF_STALE: Answers = { 'POST /brand/briefs/brief_0/save': { status: 409, code: 'stale', detail: 'It was changed in another tab.', current: { campaign: { name: 'Summer Launch, family' } } } }
const STATES = ['draft', 'brief_sent', 'sourcing', 'proposal_sent'] as const
/** In order: a draft, one that was sent, one that is being sourced, one that led to a proposal. */
export const briefRow = (i: number, over: Partial<BriefRow> = {}): BriefRow => ({
  id: `brief_${i}`, name: i === 0 ? 'Autumn range' : 'Summer Launch', state: STATES[i % 4] ?? null, since: at(-1 - i, '10:00'), platforms: ['instagram', 'tiktok'], pays: 'paid', budgetCents: 2_500_000, budgetMaxCents: null, monthly: null,
  editedAt: at(0, '14:05'), editedBy: null, stops: i % 4 === 0 ? {} : i % 4 === 3 ? { brief_sent: at(-5, '10:00'), received: at(-5, '12:00'), sourcing: at(-4, '09:00'), proposal_sent: at(-3, '16:00') } : { brief_sent: at(-5, '10:00') },
  withdrawn: null, proposal: i % 4 === 3 ? ref('proposal', 'Summer Launch proposal') : null, author: true, shared: false, revision: '3', ...over,
})
export const BRIEF_ROWS: readonly BriefRow[] = many(4, (i) => briefRow(i))
export const briefSummary = (over: Partial<BriefSummary> = {}): BriefSummary => ({ drafts: 1, draft: briefRow(0), latest: [briefRow(3), briefRow(1)], mayWrite: true, quotes: false, ...over })
/** A press that was refused because too many drafts are open. */
export const TOO_MANY: Press = { verb: 'saveBrief', working: false, error: new ApiError(openProblem(409, { detail: 'You have 20 drafts open. Send or delete one first.', code: 'full' }, 'req_story_2')), retry: async () => 'not-done' }
