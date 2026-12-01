import { defineStories } from '@/platform/kit/define'
import { booking } from '@/platform/state/maps/booking.map'
import { NextActionButton } from './next-action-button'

export default defineStories({
  id: 'core/actions/next-action-button', layer: 'core', covers: ['03:next-action-button'],
  waived: {
    'long-name': 'Its label is a verb\'s, which is two or three words by rule.',
    arabic: 'Its label is a verb\'s and verbs are written in English.',
  },
  stories: {
    default: { render: () => <NextActionButton map={booking} state="contracted" onPress={() => undefined} /> },
    loading: { render: () => <NextActionButton map={booking} state="contracted" onPress={() => undefined} press={{ verb: 'sendGuide', working: true, error: null, retry: () => Promise.resolve('done') }} /> },
    given: { render: () => <NextActionButton map={booking} state="briefed" next="nudge" kind="ghost" size="sm" onPress={() => undefined} /> },
    'no-data': { render: () => <NextActionButton map={booking} state={null} next={null} onPress={() => undefined} /> },
    blocked: { render: () => <NextActionButton map={booking} state="contracted" row={{ blocked: { 'booking.guide': 'Add the visit times first' } }} onPress={() => undefined} /> },
  },
})
