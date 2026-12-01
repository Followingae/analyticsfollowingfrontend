import { defineStories } from '@/platform/kit/define'
import { ANSWER_ANSWERS, broken, DECIDED, LONG_TEXT, NEXT, none, readOf, reviewerDefs, reviewPiece, waiting } from '@/platform/kit/fixtures/brand'
import { ARABIC_LINE, LONG_NAME, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { shape } from '@/platform/kit/fixtures/domain'
import { Room } from '@/platform/templates/room'
import type { RoomProps } from '@/platform/templates/types'
import { Reviewer } from './reviewer'

const room = (p: RoomProps) => <Room {...p} />
const P = { onAt: none, defs: reviewerDefs(), close: { label: 'Review', href: '/review' }, campaignHref: (id: string) => `/campaigns/${id}/review`, next: NEXT, place: (id: string) => `review:${id}` }

export default defineStories({
  id: 'brand/reviewer/reviewer', layer: 'brand', covers: ['07:reviewer'],
  surfaces: ['review'],
  do: ['Give the room its definitions and nothing else.', 'Replaces the player of ContentWall in components/content, the review part of components/campaigns/fa/ParticipantDetailSheet.tsx and the review of a video on app/campaigns/[id]/ugc.'],
  dont: ['Never an answer to several pieces from inside the room.'],
  stories: {
    default: { width: 'fill', answers: ANSWER_ANSWERS, render: () => <Reviewer {...P} at="item_0">{room}</Reviewer> },
    campaign: { width: 'fill', answers: ANSWER_ANSWERS, render: () => <Reviewer {...P} at="item_0" scope="campaign" onward={{ label: 'Continue to other campaigns', href: '/review' }}>{room}</Reviewer> },
    last: { width: 'fill', answers: ANSWER_ANSWERS, render: () => <Reviewer {...P} at="item_17" next={null}>{room}</Reviewer> },
    'answered-meanwhile': { width: 'fill', render: () => <Reviewer {...P} at="item_0" defs={reviewerDefs({ piece: () => readOf('piece', reviewPiece(0, DECIDED)) })}>{room}</Reviewer> },
    'story-frames': { width: 'fill', render: () => <Reviewer {...P} at="item_0" defs={reviewerDefs({ shape: () => readOf('frames', shape('story_frames')) })}>{room}</Reviewer> },
    'live-post': { width: 'fill', render: () => <Reviewer {...P} at="item_0" defs={reviewerDefs({ shape: () => readOf('live', shape('post_live_proof')) })}>{room}</Reviewer> },
    visit: { width: 'fill', render: () => <Reviewer {...P} at="item_0" defs={reviewerDefs({ shape: () => readOf('visit', shape('visit_proof')) })}>{room}</Reviewer> },
    files: { width: 'fill', render: () => <Reviewer {...P} at="item_0" defs={reviewerDefs({ shape: () => readOf('files', shape('ugc_files')) })}>{room}</Reviewer> },
    loading: { width: 'fill', render: () => <Reviewer {...P} at="item_0" defs={reviewerDefs({ piece: () => waiting('piece') })}>{room}</Reviewer> },
    error: { width: 'fill', render: () => <Reviewer {...P} at="item_0" defs={reviewerDefs({ piece: () => broken('piece') })}>{room}</Reviewer> },
    'stage-error': { width: 'fill', render: () => <Reviewer {...P} at="item_0" defs={reviewerDefs({ shape: () => broken('shape') })}>{room}</Reviewer> },
    'not-there': { width: 'fill', render: () => <Reviewer {...P} at="item_0" defs={reviewerDefs({ piece: () => broken('piece', 404) })}>{room}</Reviewer> },
    'long-name': { width: 'fill', render: () => <Reviewer {...P} at="item_0" defs={reviewerDefs({ piece: () => readOf('piece', reviewPiece(0, { campaign: { ...SUMMER_LAUNCH, name: LONG_NAME }, caption: LONG_TEXT })) })}>{room}</Reviewer> },
    arabic: { width: 'fill', render: () => <Reviewer {...P} at="item_0" defs={reviewerDefs({ piece: () => readOf('piece', reviewPiece(0, { caption: ARABIC_LINE, note: ARABIC_LINE })) })}>{room}</Reviewer> },
    phone: { width: 'fill', answers: ANSWER_ANSWERS, render: () => <Reviewer {...P} at="item_1">{room}</Reviewer> },
  },
})
