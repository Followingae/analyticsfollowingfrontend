import * as z from 'zod/mini'
import type { Offer } from '@/platform/access/viewer'
import type { ReadDef } from '@/platform/data/query'
import { nothing } from '@/platform/data/small'
import type { Approval } from '@/platform/domain/approvals/approval-card'
import type { ApprovalDetailData } from '@/platform/domain/approvals/approval-detail'
import type { Decision } from '@/platform/domain/approvals/decision-log'
import type { Commitment, Reliability } from '@/platform/domain/creators/reliability-panel'
import type { TeamCreator, TeamCreatorBrief } from '@/platform/domain/creators/team-creator-card'
import type { TeamCreatorHeroData } from '@/platform/domain/creators/team-creator-hero'
import type { TeamCreatorPeekData } from '@/platform/domain/creators/team-creator-peek'
import type { BookingDetail } from '@/platform/domain/deliver/booking-peek'
import type { Booking } from '@/platform/domain/deliver/booking-row'
import type { CampaignHead } from '@/platform/domain/deliver/campaign-header'
import type { Casting } from '@/platform/domain/deliver/casting-card'
import type { Casualty } from '@/platform/domain/deliver/casualty-row'
import type { ContentItem } from '@/platform/domain/deliver/content-item-card'
import type { LiveDay, LiveSeat } from '@/platform/domain/deliver/live-day-board'
import type { Participant } from '@/platform/domain/deliver/participant-row'
import type { VisitLine } from '@/platform/domain/deliver/visit-row'
import type { Payable } from '@/platform/domain/money/creator-payment-row'
import type { Invoice } from '@/platform/domain/money/invoice-row'
import type { LedgerEntry } from '@/platform/domain/money/ledger-line'
import type { PayoutRun } from '@/platform/domain/money/payout-run-card'
import type { BandCreator } from '@/platform/domain/pricing/band-pricing'
import type { DeliverableOption } from '@/platform/domain/pricing/deliverable-picker'
import type { CreatorPackage } from '@/platform/domain/pricing/package-card'
import type { PriceSheet } from '@/platform/domain/pricing/price-editor'
import type { PriceChange } from '@/platform/domain/pricing/price-history'
import type { Quote } from '@/platform/domain/pricing/quote-cell'
import type { RateSheet } from '@/platform/domain/pricing/rate-card'
import type { RateGuideData } from '@/platform/domain/pricing/rate-guide'
import type { ChaseClient } from '@/platform/domain/review/review-chase-list'
import type { ReviewSettingsData } from '@/platform/domain/review/review-settings'
import type { ReviewRules } from '@/platform/domain/review/review-window-setting'
import type { AgreementMonth } from '@/platform/domain/sell/agreement-meter'
import type { ClientSummary } from '@/platform/domain/sell/client-tile'
import type { Deal } from '@/platform/domain/sell/deal-card'
import type { Lineup } from '@/platform/domain/sell/proposal-lineup-card'
import type { ProposalSummary } from '@/platform/domain/sell/proposal-row'
import type { ShareLink } from '@/platform/domain/sell/share-link-card'
import type { WaitingJob } from '@/platform/domain/today/waiting-on-me-item'
import type { EntityRef } from '@/platform/lib/entity'
import type { Notice } from '@/platform/shared/alerts/notification-item'
import type { BriefDocument } from '@/platform/shared/briefs/brief-review'
import type { AudienceBlock } from '@/platform/shared/creators/audience-summary'
import type { CreatorBrief, CreatorFacts } from '@/platform/shared/creators/creator-card'
import type { CreatorHeroData } from '@/platform/shared/creators/creator-hero'
import type { CreatorPeekData } from '@/platform/shared/creators/creator-peek'
import type { Post } from '@/platform/shared/creators/post-tile'
import type { SizeBandKey } from '@/platform/shared/creators/size-band'
import type { BriefPoint } from '@/platform/shared/review/brief-checklist'
import type { CaptionCheck } from '@/platform/shared/review/caption-block'
import type { DeemedTerm } from '@/platform/shared/review/deemed-approved-badge'
import type { DeliverableLine } from '@/platform/shared/review/deliverable-checklist'
import type { ReviewItem } from '@/platform/shared/review/review-item-card'
import type { ReviewMedia } from '@/platform/shared/review/review-player'
import type { ShapeData, ShapeKind } from '@/platform/shared/review/review-shape'
import type { ReviewEvent } from '@/platform/shared/review/review-timeline'
import type { ReviewWindow } from '@/platform/shared/review/review-window-countdown'
import type { Pin } from '@/platform/shared/review/timecode-pin'
import type { ReviewVersion } from '@/platform/shared/review/version-compare'
import type { Visit } from '@/platform/shared/visits/visit-pass'
import type { Attachment } from '@/platform/shared/writing/attachment-tile'
import type { QuotedLine } from '@/platform/shared/writing/quoted-original'
import { at, dayOf, fromNow } from './clock'
import { BRAND_CO, creatorRef, LINA, many, OMAR, PEOPLE, ref, SARA, SUMMER_LAUNCH } from './core'
import { PLATE_NAMES, PLATES } from './plates'

/* The shared builders of shared and domain: the brief's fictional people as creators, and one of everything the two layers draw. Every builder
   takes what a story changes as its last argument. Stories only: amounts are round, pictures are the drawn plates, and nothing here is anybody. */
const person = (i: number): EntityRef => PEOPLE[i % PEOPLE.length] ?? SARA
const plate = (i: number): string | null => PLATES[i % PLATES.length] ?? null
const handleOf = (name: string): string => name.toLowerCase().replace(/[^a-z]+/g, '.')
const BANDS: readonly SizeBandKey[] = ['micro', 'nano', 'macro', 'micro', 'mega']

/* Creators. */
export const post = (i: number, over: Partial<Post> = {}): Post => ({ id: `post_${i}`, image: plate(i), type: i % 3 === 1 ? 'reel' : 'image', likes: 1_200 + i * 100, comments: 40 + i, views: 18_000 + i * 1_000, postedAt: at(-1 - i * 2, '18:00'), href: null, paid: false, ...over })
export const posts = (count: number): Post[] => many(count, (i) => post(i))
export const creatorBrief = (i: number, over: Partial<CreatorBrief> = {}): CreatorBrief => ({ id: `creator_${i}`, name: person(i).name, handle: handleOf(person(i).name), image: null, followers: 48_000 + i * 12_000, stage: 'ready', ...over })
export const creator = (i: number, over: Partial<CreatorFacts> = {}): CreatorFacts => ({ ...creatorBrief(i), engagement: 4.2, band: BANDS[i % BANDS.length] ?? 'micro', country: 'AE', categories: ['Food', 'Travel'], inferred: ['Lifestyle'], posts: posts(4), analysing: null, ...over })
export const creatorPeek = (i: number, over: Partial<CreatorPeekData> = {}): CreatorPeekData => ({ ...creator(i, { posts: posts(6) }), averageViews: 22_000, ...over })
export const creatorHero = (i: number, over: Partial<CreatorHeroData> = {}): CreatorHeroData => ({ ...creatorPeek(i), postsPerWeek: 3, accounts: [{ platform: 'tiktok', handle: handleOf(person(i).name), href: null }], countryFrom: 'From their profile', ...over })
export const PEEK_OFFERS: readonly Offer[] = [
  { verb: 'openPage', mode: 'do', label: 'Open full page', button: 'Open', blocked: null }, { verb: 'addToList', mode: 'do', label: 'Add to list', button: 'Add to list', blocked: null },
  { verb: 'addToProposal', mode: 'do', label: 'Add to proposal', button: 'Add to proposal', blocked: null }, { verb: 'messageCreator', mode: 'do', label: 'Message', button: 'Message', blocked: 'No WhatsApp number on file' },
]
export const AUDIENCE: readonly AudienceBlock[] = [
  { kind: 'countries', source: 'insights', measuredAt: at(-18, '09:00'), shares: [{ key: 'AE', label: 'AE', share: 46 }, { key: 'SA', label: 'SA', share: 22 }, { key: 'EG', label: 'EG', share: 12 }, { key: 'KW', label: 'KW', share: 8 }, { key: 'QA', label: 'QA', share: 5 }] },
  { kind: 'languages', source: 'captions', measuredAt: at(-3, '09:00'), shares: [{ key: 'en', label: 'English', share: 62 }, { key: 'ar', label: 'Arabic', share: 38 }] },
  { kind: 'followers', source: 'insights', measuredAt: at(-18, '09:00'), shares: [{ key: '18', label: '18 to 24', share: 34 }, { key: '25', label: '25 to 34', share: 48 }, { key: '35', label: '35 to 44', share: 18 }] },
]
export const teamBrief = (i: number, over: Partial<TeamCreatorBrief> = {}): TeamCreatorBrief => ({ ...creatorBrief(i), reliability: { standing: 'good', line: '4 of 4 on time' }, ...over })
export const teamCreator = (i: number, over: Partial<TeamCreator> = {}): TeamCreator => ({
  ...creator(i), reliability: { standing: i % 3 === 2 ? 'warn' : 'good', line: i % 3 === 2 ? '1 late content' : '4 of 4 on time' }, sources: [{ key: 'app', since: at(-40, '10:00') }], flags: ['on_app', 'whatsapp'],
  from: { deliverable: 'story', costCents: 60_000, sellCents: 100_000, target: 35 }, owner: LINA, hold: null, ...over,
})
export const teamPeek = (i: number, over: Partial<TeamCreatorPeekData> = {}): TeamCreatorPeekData => ({
  ...teamCreator(i, { posts: posts(6) }), averageViews: 22_000, phone: true,
  rates: [{ deliverable: 'reel', costCents: 200_000, sellCents: 300_000 }, { deliverable: 'story', costCents: 60_000, sellCents: 100_000 }],
  bookings: [{ booking: ref('booking', 'Summer Launch booking'), client: BRAND_CO, campaign: SUMMER_LAUNCH, outcome: 'on_time', at: at(-30, '12:00') }], ...over,
})
export const teamHero = (i: number, over: Partial<TeamCreatorHeroData> = {}): TeamCreatorHeroData => ({ ...teamCreator(i, { posts: posts(6) }), averageViews: 22_000, postsPerWeek: 3, accounts: [], countryFrom: 'From their profile', holdWhy: null, ...over })
export const COMMITMENT: Commitment = { id: 'commitment_1', booking: ref('booking', 'Summer Launch booking'), client: BRAND_CO, campaign: SUMMER_LAUNCH, terms: 'Thu 17:00, 1 reel', cashCents: 30_000, saidYes: { how: 'In the app', at: at(-6, '14:02') }, outcome: 'on_time', endedBy: null, noticeHours: null, refilled: null }
export const reliability = (over: Partial<Reliability> = {}): Reliability => ({
  summary: { standing: 'warn', line: '3 of 4 on time' }, commitments: 4, delivered: 3, onTime: 75, cancellations: 1, noShows: 0, hold: null, lifted: null,
  record: [COMMITMENT, { ...COMMITMENT, id: 'commitment_2' }, { ...COMMITMENT, id: 'commitment_3', outcome: 'cancelled_early', endedBy: 'creator', noticeHours: 48, refilled: true }, { ...COMMITMENT, id: 'commitment_4', outcome: 'open' }], ...over,
})
export const casualty = (i: number, over: Partial<Casualty> = {}): Casualty => ({
  id: `casualty_${i}`, creator: teamBrief(i, { reliability: { standing: 'bad', line: '1 late cancellation' } }), campaign: SUMMER_LAUNCH, booking: ref('booking', 'Summer Launch booking'), endedBy: 'creator', endedAt: at(-1, '13:00'),
  noticeHours: 4, reason: 'Something came up at home.', consequence: { is: 'paused', until: dayOf(60) }, counts: true, seat: { is: 'refilled', by: creatorRef(i + 1) }, lifted: null, awaiting: false, ...over,
})

/* Writing and alerts. */
const FILES: readonly Attachment[] = [
  ...many(5, (i): Attachment => ({ id: `file_${i}`, name: `photo-${i + 1}.jpg`, type: 'image/jpeg', size: 480_000, url: plate(i) ?? '', by: OMAR })),
  { id: 'file_5', name: 'brief.pdf', type: 'application/pdf', size: 2_400_000, url: 'https://example.com/files/brief.pdf', pages: 6, by: OMAR },
]
export const file = (i: number): Attachment => FILES[i % FILES.length] ?? { id: 'file_none', name: 'file.txt', type: 'text/plain', size: 10, url: '' }
export const QUOTE: readonly QuotedLine[] = [{ id: 'q1', sender: 'Noura Saeed, Brand Co', saidAt: at(0, '14:05'), text: 'Can we move the shoot to *Thursday*?' }, { id: 'q2', sender: 'Noura Saeed, Brand Co', saidAt: at(0, '14:06'), text: 'The venue is closed on Wednesday.' }]
export const notice = (i: number, over: Partial<Notice> = {}): Notice => ({ id: `notice_${i}`, kind: ['assigned', 'due_soon', 'comment', 'mentioned', 'done', 'overdue'][i % 6] ?? 'assigned', actor: person(i + 1), parts: [person(i + 1), ' gave you a request on ', SUMMER_LAUNCH, ': swap two creators'], at: fromNow(-30 - i * 95), unread: i < 3, about: SUMMER_LAUNCH, ...over })
export const NOTICES: readonly Notice[] = many(6, (i) => notice(i))

/* Review and briefs. */
export const ITEM_REF: EntityRef = ref('review_item', 'Reel 1 of 2')
export const BRIEF_REF: EntityRef = ref('brief', 'Summer Launch brief')
export const pin = (i: number, over: Partial<Pin> = {}): Pin => ({ id: `pin_${i}`, index: i + 1, anchor: { on: 'time', seconds: 12 + i * 7 }, note: ['Start with the product.', 'Show the view here.', 'Cut this part.'][i % 3] ?? '', version: 1, state: 'sent', ...over })
export const media = (i: number, over: Partial<ReviewMedia> = {}): ReviewMedia => ({ id: `media_${i}`, kind: 'video', src: null, poster: plate(i === 0 ? 5 : i), seconds: 28, aspect: '9/16', alt: PLATE_NAMES[(i === 0 ? 5 : i) % PLATE_NAMES.length] ?? 'A picture', ...over })
const still = (i: number, aspect: ReviewMedia['aspect'] = '4/5'): ReviewMedia => media(i, { kind: 'image', src: plate(i), seconds: null, aspect })
const SHAPES: { [K in ShapeKind]: Extract<ShapeData, { shape: K }> } = {
  draft: { id: 'item_draft', shape: 'draft', deliverable: 'Reel 1 of 2', version: 2, media: [media(0)] },
  story_frames: { id: 'item_story', shape: 'story_frames', deliverable: 'Story 1 of 1', version: 1, frames: many(5, (i) => still(i, '9/16')), notes: 'A link sticker on the last frame.' },
  post_live_proof: { id: 'item_live', shape: 'post_live_proof', deliverable: 'Reel 1 of 2', version: 2, channel: 'instagram', href: 'https://example.com/p/1', broken: false, postedAt: at(-1, '19:40'), screenshot: still(1), insights: { views: 18_400, reach: 12_900, likes: 1_240, saves: 310, screenshot: plate(2) }, checked: true },
  visit_proof: { id: 'item_visit', shape: 'visit_proof', deliverable: 'Visit', version: 1, branch: 'Brand Co Cafe, Marina', slot: at(-2, '20:00'), checkedInAt: at(-2, '20:05'), photos: many(5, (i) => still(i)), report: null, checked: false },
  ugc_files: { id: 'item_files', shape: 'ugc_files', deliverable: 'Video 1 of 1', version: 1, rights: { line: 'Paid ads for 90 days, raw footage included', ends: dayOf(90), soon: false }, files: many(3, (i) => ({ id: `ugc_${i}`, name: `cut-${i + 1}.mp4`, media: media(i), width: 1080, height: 1920, bytes: 84_000_000, type: 'video/mp4', download: null })) },
}
export const shape = <K extends ShapeKind>(kind: K): Extract<ShapeData, { shape: K }> => SHAPES[kind]
export const VERSIONS: readonly [ReviewVersion, ReviewVersion] = [{ id: 'v1', number: 1, uploadedAt: at(-6, '10:00'), media: [media(0)], caption: 'Summer is here. Come and try the new menu.' }, { id: 'v2', number: 2, uploadedAt: at(-3, '16:30'), media: [media(0)], caption: 'Summer is here. Come and try the new menu at @brandco. #SummerLaunch' }]
export const reviewWindow = (over: Partial<ReviewWindow> = {}): ReviewWindow => ({ sentAt: at(0, '10:10'), due: at(5, '17:00'), days: 3, passed: 1, phase: 'running', lateBy: null, skipped: [{ name: 'A public holiday', before: 2 }], paused: null, ...over })
export const DEEMED: DeemedTerm = { at: at(-1, '17:00'), clause: '6.2', words: 'Content that is not answered within the review window is treated as approved.', agreement: ref('contract', 'Brand Co agreement') }
export const reviewItem = (i: number, over: Partial<ReviewItem> = {}): ReviewItem => ({ id: `item_${i}`, shape: 'draft', count: null, poster: plate(i), version: i % 2 === 1 ? 2 : 1, state: 'with_client', window: reviewWindow(), creator: { id: `creator_${i}`, name: person(i).name, handle: handleOf(person(i).name), image: null }, deliverable: 'Reel 1 of 2', campaign: SUMMER_LAUNCH, fresh: i % 2 === 0, note: null, decidedAt: null, deemed: null, ...over })
export const CAPTION = 'Summer is here. Come and try the new menu at @brandco. #SummerLaunch'
export const CHECKS: readonly CaptionCheck[] = [{ id: 'tag', label: 'Tags @brandco', result: 'found' }, { id: 'hash', label: '#SummerLaunch', result: 'found' }, { id: 'code', label: 'Promo code SUMMER20', result: 'missing' }, { id: 'label', label: 'Paid partnership label', result: 'by_hand' }]
export const POINTS: readonly BriefPoint[] = [{ id: 'p1', text: 'Show the new menu in the first 3 seconds', ticked: true, checked: true }, { id: 'p2', text: 'Mention delivery on the app', ticked: false, checked: false }, { id: 'p3', text: 'Daylight, no filters', ticked: false, checked: true }]
export const EVENTS: readonly ReviewEvent[] = [
  { id: 'e5', at: at(-1, '14:05'), what: 'approved', actor: 'client', via: 'whatsapp', recordedBy: 'account' }, { id: 'e4', at: at(-3, '16:30'), what: 'new_version', actor: 'creator', version: 2 },
  { id: 'e3', at: at(-4, '11:20'), what: 'changes_asked', actor: 'client', note: 'Start with the product, then the view.', pins: [pin(0)] }, { id: 'e2', at: at(-5, '09:00'), what: 'opened', actor: 'client' }, { id: 'e1', at: at(-6, '15:10'), what: 'sent', actor: OMAR },
]
export const deliverableLine = (i: number): DeliverableLine => ({ id: `line_${i}`, label: ['Reel 1 of 1', 'Story 1 of 3', 'Story 2 of 3', 'Story 3 of 3'][i % 4] ?? 'Reel', state: ['posted', 'approved', 'with_client', 'awaited'][i % 4] ?? null, since: at(-2 - i, '10:00'), due: at(3 - i, '17:00'), late: false, extendedTo: null, note: null, proof: { content: i < 2 ? post(i) : null, href: i === 0 ? 'https://example.com/p/1' : null, insights: i === 0 ? plate(2) : null } })
export const LINES: readonly DeliverableLine[] = many(4, deliverableLine)
export const briefDocument = (over: Partial<BriefDocument> = {}): BriefDocument => ({
  name: 'Summer Launch', brand: BRAND_CO, state: 'draft', stops: {}, missing: [{ id: 'dates', label: 'Dates' }], summary: { text: 'Brand Co opens its summer menu and wants food creators to visit in the first two weeks.', stale: false },
  sections: [{ id: 'goal', title: 'What it is for', items: [{ label: 'Goal', value: 'Visits in the first two weeks' }, { label: 'Audience', value: 'Families in the city' }] }, { id: 'work', title: 'What we need', items: [{ label: 'Deliverables', value: '6 reels, 12 stories' }] }],
  files: [file(5)], contact: { name: 'Noura Saeed', line: 'Marketing' }, proposal: null, ...over,
})
export const visit = (i: number, over: Partial<Visit> = {}): Visit => ({ id: `visit_${i}`, creator: { id: `creator_${i}`, name: person(i).name, handle: handleOf(person(i).name), image: null }, venue: 'Brand Co Cafe', area: 'Marina', mapHref: 'https://example.com/map/1', campaign: SUMMER_LAUNCH, slot: at(1, '19:30'), state: 'booked', checkedInAt: null, near: null, recordedBy: null, ...over })
export const visitLine = (i: number, over: Partial<VisitLine> = {}): VisitLine => { const { creator: _plain, ...v } = visit(i); return { ...v, creator: teamBrief(i), lateToSlot: false, contentDue: at(4, '17:00'), ...over } }
export const REVIEW_RULES: ReviewRules = { windowDays: 3, roundsBarter: 1, roundsPaid: 2, proofs: false, lapse: 'chase', agreementId: null, clause: null }
export const REVIEW_SETTINGS: ReviewSettingsData = { rules: REVIEW_RULES, inherited: null, following: false, deemed: { may: false, agreements: [ref('contract', 'Brand Co agreement')] }, reminders: 'person', setBy: { windowDays: { by: 'account', at: at(-12, '10:00') } } }
export const RULES_SCHEMA: z.core.$ZodType<ReviewRules, ReviewRules> = z.object({ windowDays: z.int(), roundsBarter: z.int(), roundsPaid: z.int(), proofs: z.boolean(), lapse: z.enum(['chase', 'deemed']), agreementId: z.nullable(z.string()), clause: z.nullable(z.string()) })
export const previewOf = (days: number): ReadDef<ReviewWindow> => nothing(`review-preview-${days}`, reviewWindow({ days, passed: 0 }))
export const SEND_ITEMS: readonly { id: string; poster: string | null; deliverable: string }[] = many(6, (i) => ({ id: `item_${i}`, poster: plate(i), deliverable: i % 2 === 0 ? 'Reel 1 of 1' : 'Story 1 of 3' }))
export const CONTACTS: readonly { id: string; name: string; line: string | null }[] = [{ id: 'contact_1', name: 'Noura Saeed', line: 'Marketing' }, { id: 'contact_2', name: 'Yousef Rahman', line: null }]
export const CHASE: readonly [ChaseClient, ChaseClient] = [
  { client: BRAND_CO, manager: OMAR, waiting: 6, oldestDays: 8, late: 2, last: { at: at(-1, '10:12'), how: 'email', by: OMAR }, talk: [], items: many(3, (i) => reviewItem(i, i === 0 ? { window: reviewWindow({ phase: 'past', passed: 3, lateBy: 2 }) } : {})) },
  { client: ref('client', 'Summer Launch Studio'), manager: OMAR, waiting: 1, oldestDays: 1, late: 0, last: null, talk: [{ item: 'item_4', entry: ref('log_entry', 'Request 1042') }], items: [reviewItem(4, { state: 'talk_to_us' })] },
]

/* Pricing. */
export const PACKAGE: CreatorPackage = { id: 'package_1', name: 'Launch pack', includes: [{ key: 'reel', quantity: 1 }, { key: 'story', quantity: 3 }], costCents: 300_000, sellCents: 420_000, note: 'Agreed for launches only.', saves: 12 }
export const OPTIONS: readonly DeliverableOption[] = [{ key: 'reel', platform: 'instagram', costCents: 200_000, sellCents: 300_000, priced: true }, { key: 'story', platform: 'instagram', costCents: 60_000, sellCents: 100_000, priced: true }, { key: 'tiktok_video', platform: 'tiktok', costCents: 180_000, sellCents: null, priced: false }]
export const RATE_GUIDE: RateGuideData = {
  deliverable: 'reel', band: 'micro', category: 'Food',
  cost: { points: [120_000, 140_000, 150_000, 150_000, 170_000, 200_000, 240_000], median: 150_000, creators: 7, nearest: many(3, (i) => ({ creator: teamBrief(i + 1), cents: 140_000 + i * 20_000, campaign: SUMMER_LAUNCH, booking: ref('booking', 'Summer Launch booking'), day: dayOf(-40 - i * 20) })) },
  sell: { points: [180_000, 210_000, 230_000, 240_000, 260_000, 300_000, 340_000], median: 240_000, creators: 7, nearest: [] },
}
export const priceSheet = (over: Partial<PriceSheet> = {}): PriceSheet => ({
  creator: creatorRef(0), band: 'micro', target: 35, margin: 25, version: 'v1', packages: [PACKAGE],
  lines: [
    { deliverable: 'reel', platform: 'instagram', asked: { amount: 200_000, currency: 'QAR', rate: 1.01, rateAt: at(-3, '10:00'), cents: 202_000 }, costCents: 200_000, sellCents: 300_000, changedBy: { sell: { by: 'leadership', at: at(-18, '12:00') } } },
    { deliverable: 'story', platform: 'instagram', asked: null, costCents: 60_000, sellCents: null, suggested: 80_000 }, { deliverable: 'tiktok_video', platform: 'tiktok', asked: null, costCents: 180_000, sellCents: 220_000 },
  ], ...over,
})
export const RATES: RateSheet = { tier: 'standard', updated: { at: at(-18, '12:00'), by: 'talent' }, packages: [PACKAGE], barter: { open: true, note: 'Restaurants only.' }, lines: [{ deliverable: 'reel', platform: 'instagram', asked: null, lastAgreed: { cents: 180_000, booking: ref('booking', 'Summer Launch booking') }, costCents: 200_000, sellCents: 300_000, target: 35 }, { deliverable: 'story', platform: 'instagram', asked: null, costCents: 60_000, sellCents: 100_000, target: 35 }, { deliverable: 'tiktok_video', platform: 'tiktok', asked: null, costCents: null, sellCents: null }] }
export const PRICE_CHANGES: readonly PriceChange[] = many(4, (i): PriceChange => ({ id: `change_${i}`, at: at(-2 - i * 9, '11:00'), by: i === 1 ? 'leadership' : person(i), deliverable: i % 2 === 0 ? 'reel' : 'story', change: { label: i % 2 === 0 ? 'Reel sell' : 'Story cost', from: { cents: 220_000 - i * 10_000, side: i % 2 === 0 ? 'sell' : 'cost' }, to: { cents: 260_000 - i * 10_000, side: i % 2 === 0 ? 'sell' : 'cost' } }, source: (['typed', 'approved', 'band', 'proposal'] as const)[i % 4] ?? 'typed', from: i === 3 ? ref('proposal', 'Summer Launch proposal') : null, decision: i === 1 ? 'approved' : null }))
export const QUOTE_CELL: Quote = { asked: { amount: 200_000, currency: 'QAR', rate: 1.01, rateAt: at(-3, '10:00'), cents: 202_000 }, agreedCents: 180_000, sellCents: 260_000, bundle: [{ key: 'reel', quantity: 1 }], usageMonths: 3, note: null, flags: [] }
export const BAND_CREATORS: readonly BandCreator[] = many(5, (i) => ({ creator: teamBrief(i), band: BANDS[i % BANDS.length] ?? 'micro', costs: { reel: 150_000 + i * 20_000, story: 50_000 + i * 5_000 }, sells: { reel: null, story: null } }))

/* Approvals and sell. */
export const approval = (i: number, over: Partial<Approval> = {}): Approval => ({
  id: `approval_${i}`, kind: 'creator_price', subject: creatorRef(i), title: ['Price ', creatorRef(i), ': reel and story'], askedBy: LINA, askedAt: fromNow(-120 - i * 600), from: null, expiresAt: null, state: 'pending', mine: true,
  can: { 'approval.answer': 'do' }, flags: [{ id: 'f1', tone: 'warn', text: 'Margin under the target of the band.' }], amount: { cents: 300_000, side: 'sell' }, changedSince: null, gone: false, ...over,
})
export const approvalDetail = (over: Partial<ApprovalDetailData> = {}): ApprovalDetailData => ({ ...approval(0), changes: [{ label: 'Reel sell', from: { cents: 260_000, side: 'sell' }, to: { cents: 300_000, side: 'sell' } }, { label: 'Stage', from: { state: 'to_price', map: 'creator' }, to: { state: 'ready', map: 'creator' } }], ...over })
export const decision = (i: number): Decision => ({ id: `decision_${i}`, at: at(-1 - i, '12:20'), by: i === 2 ? 'founder' : SARA, state: ['approved', 'sent_back', 'rejected', 'expired'][i % 4] ?? null, about: ['Price ', creatorRef(i)], note: i === 1 ? 'Ask for the story rate as well.' : null, where: (['platform', 'email_link', 'phone'] as const)[i % 3] ?? null, reversedBy: null, href: `/work/creators/creator_${i}` })
export const DECISIONS: readonly Decision[] = many(4, decision)
export const clientSummary = (i: number, over: Partial<ClientSummary> = {}): ClientSummary => ({ id: `client_${i}`, name: i === 0 ? 'Brand Co' : `Brand Co ${i + 1}`, logo: null, state: 'active', manager: OMAR, now: { line: 'Proposal waiting on them, 3 days', tone: 'warn', mine: false }, live: 2, proposalsOut: 1, asksOpen: 2, lastTouch: at(-2, '15:00'), unread: i === 1 ? 2 : null, ...over })
export const deal = (i: number, over: Partial<Deal> = {}): Deal => ({ id: `deal_${i}`, brand: BRAND_CO, title: 'Summer Launch', state: 'proposal_due', valueCents: 4_800_000, next: { line: 'Send proposal', due: at(1, '12:00'), late: false }, owner: OMAR, lastTouch: at(-2, '15:00'), ...over })
export const proposalSummary = (i: number, over: Partial<ProposalSummary> = {}): ProposalSummary => ({ id: `proposal_${i}`, name: 'Summer Launch proposal', client: BRAND_CO, label: { text: 'Launch', hue: 2 }, state: 'sent', late: false, since: at(-3, '10:00'), creators: 18, picked: 6, declined: 2, faces: many(4, creatorRef), costCents: 3_200_000, sellCents: 4_800_000, target: 35, sentAt: at(-3, '10:00'), openedAt: fromNow(-120), owner: OMAR, parent: null, more: null, linkExpired: false, ...over })
export const LINEUP: Lineup = { proposal: ref('proposal', 'Summer Launch proposal'), faces: many(8, creatorRef), creators: 8, bands: { nano: 4, micro: 3, macro: 1 }, deliverables: [{ key: 'reel', quantity: 12 }, { key: 'story', quantity: 20 }], choices: { picked: 3, declined: 1, unseen: 4 }, costCents: 3_200_000, sellCents: 4_800_000, target: 35, analysing: 0, unpriced: 0, paused: 0 }
export const MONTHS: readonly AgreementMonth[] = ['2026-09-01', '2026-10-01', '2026-11-01', '2026-12-01', '2027-01-01', '2027-02-01'].map((month, i) => ({ month, allowance: 10, used: i < 2 ? 9 - i : i === 2 ? 4 : 0, when: i < 2 ? 'past' : i === 2 ? 'current' : 'to_come', children: i < 3 ? [ref('proposal', `Proposal ${i + 1}`)] : [] }))
export const shareLinkOf = (i: number, over: Partial<ShareLink> = {}): ShareLink => ({ id: `link_${i}`, purpose: 'Proposal for Brand Co', target: ref('proposal', 'Summer Launch proposal'), address: `https://example.com/p/summer-launch-${i}`, audience: BRAND_CO, state: 'active', expiresAt: at(6, '00:00'), gated: true, opens: 4, lastOpenedAt: fromNow(-120), createdBy: OMAR, preview: null, ...over })

/* Deliver, money and Today. */
export const campaignHead = (over: Partial<CampaignHead> = {}): CampaignHead => ({ campaign: SUMMER_LAUNCH, client: BRAND_CO, proposal: ref('proposal', 'Summer Launch proposal'), starts: dayOf(1), ends: dayOf(20), owners: [OMAR, LINA], booked: 12, contentIn: 7, contentOf: 24, posted: 3, late: 2, hrefs: { booked: '/work/campaigns/c1/delivery', content: '/work/campaigns/c1/content' }, app: null, closed: false, ...over })
export const booking = (i: number, over: Partial<Booking> = {}): Booking => ({ id: `booking_${i}`, creator: teamBrief(i), campaign: SUMMER_LAUNCH, client: BRAND_CO, state: 'contracted', late: false, since: at(-2, '10:00'), due: at(2, '17:00'), waitingOn: null, deliverables: [{ key: 'reel', quantity: 1 }, { key: 'story', quantity: 3 }], costCents: 200_000, sellCents: 300_000, chat: { channel: 'whatsapp', unread: i % 2 === 0 }, owner: LINA, dropped: null, mine: true, ...over })
export const bookingDetail = (over: Partial<BookingDetail> = {}): BookingDetail => ({
  ...booking(0), stops: { enrolled: at(-9, '10:00'), rate_agreed: at(-7, '12:00'), contracted: at(-2, '10:00') }, commitment: { terms: 'Thu 17:00, 1 reel and 3 stories', place: 'Brand Co Cafe, Marina', at: at(3, '17:00'), saidYes: { how: 'In the app', at: at(-2, '14:02') } },
  lines: LINES, visit: visit(0), talk: { tail: [{ id: 'm1', from: 'us', text: 'The guide is on its way.', at: at(0, '09:10') }, { id: 'm2', from: 'creator', text: 'Thank you, see you on Thursday.', at: at(0, '09:30') }], windowEnds: fromNow(360), holder: 'person' }, standby: null, ...over,
})
export const contentItem = (i: number, over: Partial<ContentItem> = {}): ContentItem => ({ id: `item_${i}`, poster: plate(i), kind: i % 2 === 0 ? 'video' : 'image', version: i % 2 === 1 ? 2 : 1, state: 'with_us', late: false, since: at(-1, '10:00'), creator: teamBrief(i), campaign: SUMMER_LAUNCH, deliverable: 'Reel 1 of 2', note: null, outside: null, checkedBy: null, decided: null, upload: null, window: null, rounds: { allowed: 2, used: 0 }, deemed: null, ...over })
export const participant = (i: number, over: Partial<Participant> = {}): Participant => ({ id: `participant_${i}`, creator: teamBrief(i), state: 'applied', appliedAt: at(-1, '18:00'), approvedAt: null, fulfilment: null, delivered: null, toDeliver: 3, thread: null, refused: null, can: { 'participant.decide': 'do' }, ...over })
export const liveSeat = (i: number, over: Partial<LiveSeat> = {}): LiveSeat => ({ id: `seat_${i}`, creator: teamBrief(i), photo: plate(i), slot: at(0, '19:30'), state: ['arrived', 'late', 'on_the_way', 'confirmed', 'out'][i % 5] ?? null, at: i % 5 === 0 ? at(0, '19:42') : null, lateBy: i % 5 === 1 ? 12 : null, lastMessageAt: at(0, '18:50'), ...over })
export const liveDay = (over: Partial<LiveDay> = {}): LiveDay => ({ name: 'Summer Launch evening', venue: 'Brand Co Cafe, Marina', starts: at(0, '19:30'), client: BRAND_CO, liveHref: 'https://example.com/live/summer-launch', phase: 'live', wrappedAt: null, counts: { confirmed: 2, on_the_way: 2, arrived: 2, late: 1, out: 1 }, seats: many(8, (i) => liveSeat(i)), standbys: [teamBrief(3), teamBrief(4)], ...over })
export const casting = (i: number, over: Partial<Casting> = {}): Casting => ({ id: `casting_${i}`, name: 'Summer Launch evening', client: BRAND_CO, eventAt: at(4, '19:30'), venue: 'Brand Co Cafe, Marina', state: 'live', audience: 240, reached: 180, replied: 60, committed: 12, standby: 4, spent: { messagesCents: 12_000, aiCents: 3_000, cashCents: 360_000 }, link: shareLinkOf(i, { purpose: 'Live page of Summer Launch evening' }), stopped: null, ...over })
export const invoice = (i: number, over: Partial<Invoice> = {}): Invoice => ({ id: `invoice_${i}`, number: `INV-000${i + 1}`, client: BRAND_CO, about: SUMMER_LAUNCH, issuedAt: at(-12, '10:00'), due: at(18, '00:00'), late: false, state: 'issued', amountCents: 2_400_000, paidCents: 0, synced: i % 2 === 0, ...over })
export const payable = (i: number, over: Partial<Payable> = {}): Payable => ({ id: `payable_${i}`, creator: teamBrief(i), campaign: SUMMER_LAUNCH, booking: ref('booking', 'Summer Launch booking'), deliverables: [{ key: 'reel', quantity: 1 }], agreedCents: 150_000, paidCents: 50_000, onFileCents: 180_000, due: at(6, '00:00'), late: false, state: 'owed', instalment: { index: 2, of: 3 }, run: null, blockedWhy: null, ...over })
export const payoutRun = (over: Partial<PayoutRun> = {}): PayoutRun => ({ id: 'run_0', name: 'December run 1', day: dayOf(2), state: 'checked', totalCents: 1_800_000, included: 12, blockedCount: 0, fileAt: null, executedAt: null, createdBy: SARA, blockedLines: [], ...over })
export const ledgerEntry = (i: number, over: Partial<LedgerEntry> = {}): LedgerEntry => ({ id: `ledger_${i}`, day: dayOf(-i), direction: 'in', cents: 2_400_000, parts: [`INV-000${i + 1}, `, BRAND_CO], source: 'bank', balanceCents: 9_600_000, state: 'posted', reversal: null, href: `/work/finance/receivables?id=invoice_${i}`, ...over })
export const waitingJob = (i: number, over: Partial<WaitingJob> = {}): WaitingJob => ({ id: `job_${i}`, kind: ['price_creators', 'chase_content', 'answer_client'][i % 3] ?? 'price_creators', title: ['Price 8 creators', 'Chase 3 pieces of content', 'Answer Brand Co'][i % 3] ?? '', where: [BRAND_CO, SUMMER_LAUNCH], faces: many(4, creatorRef), since: at(-5 + i, '10:00'), due: null, next: (['setSell', 'chaseContent', 'openPage'] as const)[i % 3] ?? null, href: '/work/creators/to-price', mine: true, ...over })
