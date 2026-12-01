import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { SNOOZE_TIMES } from '@/platform/kit/fixtures/messaging'
import { SnoozeMenu } from './snooze-menu'

export default defineStories({
  id: 'messaging/triage/snooze-menu', layer: 'messaging', covers: ['04:snooze-menu'],
  waived: {
    loading: 'Its times are known before it is opened.',
  },
  stories: {
    default: { render: () => <SnoozeMenu label="Snooze Sara Haddad" times={SNOOZE_TIMES} onSnooze={() => undefined} /> },
    'live-work': { render: () => <SnoozeMenu label="Snooze Sara Haddad" times={SNOOZE_TIMES} live onSnooze={() => undefined} /> },
    'after-four': { render: () => <SnoozeMenu label="Snooze Sara Haddad" times={SNOOZE_TIMES.filter((t) => t.id !== 'later')} onSnooze={() => undefined} /> },
    'long-name': { render: () => <SnoozeMenu label={`Snooze ${LONG_NAME}`} times={SNOOZE_TIMES} onSnooze={() => undefined} /> },
    arabic: { render: () => <SnoozeMenu label={`Snooze ${ARABIC_NAME}`} times={SNOOZE_TIMES} onSnooze={() => undefined} /> },
    'no-data': { render: () => <SnoozeMenu label="Snooze Sara Haddad" times={[]} onSnooze={() => undefined} /> },
  },
})
