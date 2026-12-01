import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, LONG_NAME, many, OMAR } from '@/platform/kit/fixtures/core'
import { draft } from '@/platform/kit/fixtures/messaging'
import type { AgentDraftProps } from './agent-draft.types'
import { AgentDraft } from './agent-draft'

const card = (o: Parameters<typeof draft>[0] = {}, verbs: AgentDraftProps['verbs'] = { send: 'sendDraft', discard: 'discardDraft' }) => <AgentDraft draft={draft(o)} verbs={verbs} onSend={async () => 'done'} onDiscard={() => undefined} href="/work/campaigns" />

export default defineStories({
  id: 'messaging/inbox/agent-draft', layer: 'messaging', covers: ['04:agent-draft'],
  do: ['Replaces the approval by message that CampaignManager retires.'],
  waived: {
    loading: 'It draws what it was given. A conversation without a draft that waits has none.',
  },
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent'], render: () => card() },
    stale: { width: 'panel', roles: ['founder'], render: () => card({ stale: true }) },
    'with-a-change': { width: 'panel', roles: ['founder'], render: () => card({ changes: [{ label: 'Visit', from: { at: at(2, '19:00') }, to: { at: at(4, '19:00') } }], actions: [{ id: 'book', label: 'and book Fri 19:00' }] }) },
    'read-only': { width: 'panel', roles: ['sales'], render: () => card({}, null) },
    'long-name': { width: 'panel', roles: ['founder'], render: () => card({ text: many(12, () => LONG_NAME).join(' '), why: LONG_NAME, waits_for: { ...OMAR, name: LONG_NAME } }) },
    arabic: { width: 'panel', roles: ['founder'], render: () => card({ text: ARABIC_LINE, why: ARABIC_LINE }) },
    'no-data': { width: 'panel', roles: ['founder'], render: () => card({ why: null, since: null, waits_for: null, actions: [] }) },
  },
})
