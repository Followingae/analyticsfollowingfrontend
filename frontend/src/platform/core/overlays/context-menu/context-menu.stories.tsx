import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { ContextMenu } from './context-menu'

export default defineStories({
  id: 'core/overlays/context-menu', layer: 'core', covers: ['02:context-menu'],
  waived: {
    loading: 'A menu lists verbs that came with the row. It reads nothing.',
  },
  stories: {
    default: { width: 'panel', render: () => <ContextMenu of="Sara Haddad" verbs={['openPage', 'addToList']} onVerb={() => undefined} href="/work/creators/c1"><p>Sara Haddad</p></ContextMenu> },
    chosen: { width: 'panel', render: () => <ContextMenu of="Sara Haddad" verbs={['addToList']} onVerb={() => undefined} chosen={12}><p>Sara Haddad</p></ContextMenu> },
    'long-name': { width: 'panel', render: () => <ContextMenu of={LONG_NAME} verbs={['openPage']} onVerb={() => undefined}><p>{LONG_NAME}</p></ContextMenu> },
    arabic: { width: 'panel', render: () => <ContextMenu of={ARABIC_NAME} verbs={['openPage']} onVerb={() => undefined}><p dir="auto">{ARABIC_NAME}</p></ContextMenu> },
    'no-data': { width: 'panel', render: () => <ContextMenu of="Sara Haddad" verbs={[]} onVerb={() => undefined}><p>Sara Haddad</p></ContextMenu> },
  },
})
