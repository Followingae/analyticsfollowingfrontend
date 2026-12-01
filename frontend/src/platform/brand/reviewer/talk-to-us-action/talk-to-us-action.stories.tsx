import { defineStories } from '@/platform/kit/define'
import { ANSWER_ANSWERS, ANSWER_REFUSED, FLAG, reviewPiece, TALK } from '@/platform/kit/fixtures/brand'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { ITEM_REF } from '@/platform/kit/fixtures/domain'
import { TalkToUsAction } from './talk-to-us-action'

export default defineStories({
  id: 'brand/reviewer/talk-to-us-action', layer: 'brand', covers: ['07:talk-to-us-action'],
  surfaces: ['review'],
  waived: {
    loading: 'It is drawn from a piece that is here already. While that is read, the column and the bar draw their skeletons.',
    arabic: 'Its words are ours. What is typed in it stands in the field of the Composer, which keeps its own direction.',
  },
  stories: {
    default: { answers: ANSWER_ANSWERS, render: () => <TalkToUsAction piece={reviewPiece(0, { mode: 'talk' })} subject={ITEM_REF} form="bar" place="review:item_0" act={TALK} /> },
    link: { render: () => <TalkToUsAction piece={reviewPiece(0)} subject={ITEM_REF} form="link" place="review:item_0" act={TALK} /> },
    flag: { answers: ANSWER_ANSWERS, render: () => <TalkToUsAction kind="flag" piece={reviewPiece(0, { state: 'posted', mode: 'flag' })} subject={ITEM_REF} form="bar" place="review:item_0" act={FLAG} /> },
    deemed: { render: () => <TalkToUsAction piece={reviewPiece(0, { state: 'deemed_approved', mode: 'read' })} subject={ITEM_REF} form="link" place="review:item_0" act={TALK} /> },
    'with-the-manager': { render: () => <TalkToUsAction piece={reviewPiece(0, { state: 'talk_to_us', mode: 'read' })} subject={ITEM_REF} form="link" place="review:item_0" act={TALK} /> },
    error: { answers: ANSWER_REFUSED, render: () => <TalkToUsAction piece={reviewPiece(0)} subject={ITEM_REF} form="bar" place="review:item_0" act={TALK} /> },
    'long-name': { render: () => <TalkToUsAction piece={reviewPiece(0)} subject={{ ...ITEM_REF, name: LONG_NAME }} form="link" place="review:item_0" act={TALK} /> },
    phone: { render: () => <TalkToUsAction piece={reviewPiece(0, { mode: 'talk' })} subject={ITEM_REF} form="bar" place={null} act={TALK} /> },
  },
})
