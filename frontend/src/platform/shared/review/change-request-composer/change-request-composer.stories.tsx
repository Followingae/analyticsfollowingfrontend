import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { ITEM_REF, pin } from '@/platform/kit/fixtures/domain'
import { ChangeRequestComposer } from './change-request-composer'

export default defineStories({
  id: 'shared/review/change-request-composer', layer: 'shared', covers: ['07:change-request-composer'],
  waived: {
    loading: 'It reads nothing before it can be typed in. Its draft arrives into the field by itself.',
  },
  stories: {
    default: { width: 'panel', render: () => <ChangeRequestComposer subject={ITEM_REF} place="story:changes" pins={[pin(0, { state: 'draft' })]} onPins={() => undefined} playhead={{ on: 'time', seconds: 12 }} onPinHere={() => undefined} quick={['Show the new menu in the first 3 seconds', 'Add the promo code']} rounds={{ allowed: 2, used: 0 }} onSend={async () => 'done'} onCancel={() => undefined} /> },
    last: { width: 'panel', render: () => <ChangeRequestComposer subject={ITEM_REF} place={null} pins={[]} onPins={() => undefined} rounds={{ allowed: 2, used: 1 }} onSend={async () => 'done'} onCancel={() => undefined} /> },
    team: { width: 'panel', render: () => <ChangeRequestComposer form="team" subject={ITEM_REF} place={null} pins={[]} onPins={() => undefined} rounds={{ allowed: 1, used: 0 }} via={<span>Via</span>} onSend={async () => 'done'} onCancel={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <ChangeRequestComposer subject={ITEM_REF} place={null} pins={[pin(0, { note: LONG_NAME, state: 'draft' }), pin(1, { note: LONG_NAME, state: 'draft' })]} onPins={() => undefined} quick={[LONG_NAME, LONG_NAME]} rounds={{ allowed: NINE_DIGITS, used: 0 }} onSend={async () => 'done'} onCancel={() => undefined} /> },
    arabic: { width: 'panel', render: () => <ChangeRequestComposer subject={ITEM_REF} place={null} pins={[pin(0, { note: ARABIC_LINE, state: 'draft' })]} onPins={() => undefined} quick={[ARABIC_LINE]} rounds={{ allowed: 2, used: 0 }} onSend={async () => 'done'} onCancel={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <ChangeRequestComposer subject={ITEM_REF} place={null} pins={[]} onPins={() => undefined} rounds={null} onSend={async () => 'not-done'} onCancel={() => undefined} /> },
    phone: { width: 'panel', render: () => <ChangeRequestComposer subject={ITEM_REF} place="story:changes-phone" pins={[pin(0, { state: 'draft' })]} onPins={() => undefined} rounds={{ allowed: 2, used: 1 }} onSend={async () => 'cancelled'} onCancel={() => undefined} /> },
  },
})
