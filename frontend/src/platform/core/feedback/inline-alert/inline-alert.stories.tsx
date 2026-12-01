import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { InlineAlert } from './inline-alert'

export default defineStories({
  id: 'core/feedback/inline-alert', layer: 'core', covers: ['02:inline-alert'],
  waived: {
    'no-data': 'With nothing to say it is not drawn.',
  },
  stories: {
    default: { width: 'panel', render: () => <InlineAlert tone="warn" action={{ label: 'Open the booking', href: '/work/campaigns/c1/bookings/b1' }}>The visit time has passed and nobody was marked as there.</InlineAlert> },
    bad: { width: 'panel', render: () => <InlineAlert tone="bad" action={{ label: 'Try again', onPress: () => undefined }}>The price was not saved. Somebody changed it a moment ago.</InlineAlert> },
    loading: { width: 'panel', render: () => <InlineAlert tone="bad" action={{ label: 'Try again', onPress: () => undefined, working: 'Trying' }}>The price was not saved.</InlineAlert> },
    banner: { width: 'fill', render: () => <InlineAlert tone="info" form="banner" dismiss="kit.sample">You are offline. Log entries and comments are kept on this device.</InlineAlert> },
    'long-name': { width: 'panel', render: () => <InlineAlert tone="good" action={{ label: LONG_NAME, onPress: () => undefined }}>{`${LONG_NAME} ${LONG_NAME} ${NINE_DIGITS}`}</InlineAlert> },
    arabic: { width: 'panel', render: () => <InlineAlert tone="info"><span dir="auto">{ARABIC_LINE}</span></InlineAlert> },
  },
})
