import { defineStories } from '@/platform/kit/define'
import { BRAND_CO, LONG_NAME } from '@/platform/kit/fixtures/core'
import { deskRow, entryLink, SEED, teammate } from '@/platform/kit/fixtures/messaging'
import type { DeskRowActionsProps } from './desk-row-actions.types'
import { DeskRowActions } from './desk-row-actions'

const bar = (o: Parameters<typeof deskRow>[0] = {}, props: Partial<DeskRowActionsProps> = {}) => <DeskRowActions row={deskRow(o)} seed={SEED} onOpenThread={() => undefined} onAssign={() => undefined} onPlace={() => undefined} verbs={['workMessage']} onVerb={() => undefined} {...props} />

export default defineStories({
  id: 'messaging/triage/desk-row-actions', layer: 'messaging', covers: ['04:desk-row-actions'],
  do: ['Replaces the claim and the handled button of the desk.'],
  waived: {
    loading: 'It draws what it was given. The row it stands on draws the skeleton.',
    arabic: 'Its words are the verbs\'. Nobody types one.',
  },
  stories: {
    default: { roles: ['founder', 'talent', 'account'], render: () => bar() },
    'of-a-client': { roles: ['account'], render: () => bar({ placed: BRAND_CO, conversation: null }) },
    'not-placed': { roles: ['talent'], render: () => bar({ placed: null, conversation: null }, { seed: null }) },
    logged: { roles: ['account'], render: () => bar({ logged: entryLink(0) }) },
    foot: { width: 'panel', roles: ['talent'], render: () => bar({}, { form: 'foot' }) },
    'long-name': { roles: ['talent'], render: () => bar({ placed: { ...BRAND_CO, name: LONG_NAME }, assigned: teammate(0, { name: LONG_NAME }) }) },
    'no-data': { roles: ['talent'], render: () => bar({ placed: null, conversation: null, assigned: null, logged: null }, { seed: null, verbs: [] }) },
  },
})
