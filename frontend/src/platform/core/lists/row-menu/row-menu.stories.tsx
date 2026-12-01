import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { RowMenu } from './row-menu'

export default defineStories({
  id: 'core/lists/row-menu', layer: 'core', covers: ['02:row-menu'],
  stories: {
    default: { render: () => <RowMenu of="Sara Haddad" verbs={['openPage', 'addToList', 'assign', 'releaseBooking']} onVerb={() => undefined} /> },
    loading: { render: () => <RowMenu of="Sara Haddad" verbs={['openPage', 'addToList']} onVerb={() => undefined} press={{ verb: 'addToList', working: true, error: null, retry: () => Promise.resolve('done') }} /> },
    blocked: { render: () => <RowMenu of="Sara Haddad" verbs={['openPage', 'addToList']} row={{ blocked: { 'list.add': 'Needs a sell price first' } }} onVerb={() => undefined} /> },
    'long-name': { render: () => <RowMenu of={LONG_NAME} verbs={['openPage']} onVerb={() => undefined} size="sm" /> },
    arabic: { render: () => <RowMenu of={ARABIC_NAME} verbs={['openPage']} onVerb={() => undefined} /> },
    'no-data': { render: () => <RowMenu of="Sara Haddad" verbs={[]} onVerb={() => undefined} /> },
  },
})
