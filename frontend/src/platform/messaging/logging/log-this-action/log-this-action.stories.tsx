import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { entryLink, SEED } from '@/platform/kit/fixtures/messaging'
import { LogThisAction } from './log-this-action'

export default defineStories({
  id: 'messaging/logging/log-this-action', layer: 'messaging', covers: ['04:log-this-action'],
  waived: {
    loading: 'It draws what it was given and reads nothing.',
    arabic: 'Its words are the verb\'s and the number of the entry. Nobody types one.',
  },
  stories: {
    default: { roles: ['founder'], render: () => <LogThisAction seed={SEED} logged={null} /> },
    button: { roles: ['founder'], render: () => <LogThisAction seed={SEED} logged={null} form="button" /> },
    line: { width: 'panel', roles: ['founder'], render: () => <LogThisAction seed={SEED} logged={null} form="line" /> },
    logged: { roles: ['founder'], render: () => <LogThisAction seed={SEED} logged={entryLink(0)} form="button" /> },
    'long-name': { roles: ['founder'], render: () => <LogThisAction seed={SEED} logged={entryLink(0, { number: NINE_DIGITS })} form="button" /> },
    'no-data': { render: () => <LogThisAction seed={null} logged={null} /> },
  },
})
