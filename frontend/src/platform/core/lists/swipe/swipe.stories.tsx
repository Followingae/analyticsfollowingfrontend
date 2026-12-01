import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Swipe } from './swipe'

export default defineStories({
  id: 'core/lists/swipe', layer: 'core', covers: [],
  waived: {
    loading: 'It holds a row that is already there.',
  },
  stories: {
    default: { width: 'panel', render: () => <Swipe start="markDone" end="snooze" onVerb={() => undefined}><p>Sara Haddad</p></Swipe> },
    opens: { width: 'panel', render: () => <Swipe start="markDone" opens={{ label: 'State', icon: 'circleDot', run: () => undefined }} onVerb={() => undefined}><p>Summer Launch</p></Swipe> },
    'long-name': { width: 'panel', render: () => <Swipe start="markDone" onVerb={() => undefined}><p>{LONG_NAME}</p></Swipe> },
    arabic: { width: 'panel', render: () => <Swipe end="snooze" onVerb={() => undefined}><p dir="auto">{ARABIC_NAME}</p></Swipe> },
    'no-data': { width: 'panel', render: () => <Swipe start={null} end={null} onVerb={() => undefined}><p>Sara Haddad</p></Swipe> },
  },
})
