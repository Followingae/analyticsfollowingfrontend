import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LINA, LONG_NAME, SARA } from '@/platform/kit/fixtures/core'
import { agentNow } from '@/platform/kit/fixtures/messaging'
import { AgentStatus } from './agent-status'

export default defineStories({
  id: 'messaging/inbox/agent-status', layer: 'messaging', covers: ['04:agent-status'],
  do: ['Replaces the handover, human and yours words of the open call chats.'],
  waived: {
    loading: 'It draws what it was given. The header that reads it draws the skeleton.',
  },
  stories: {
    default: { roles: ['founder', 'talent'], render: () => <AgentStatus agent={agentNow()} onVerb={() => undefined} /> },
    person: { roles: ['talent'], render: () => <AgentStatus agent={agentNow({ state: 'person', label: 'You are answering' })} held={LINA} onVerb={() => undefined} /> },
    handed: { roles: ['talent'], render: () => <AgentStatus agent={agentNow({ state: 'handed', label: 'Handed to you', why: 'The creator asked to change the day.' })} held={LINA} onVerb={() => undefined} /> },
    off: { render: () => <AgentStatus agent={agentNow({ state: 'off', label: 'Agent off for this campaign' })} /> },
    'long-name': { render: () => <AgentStatus agent={agentNow({ state: 'person', label: `${LONG_NAME} is answering`, why: LONG_NAME })} held={{ ...SARA, name: LONG_NAME }} /> },
    arabic: { render: () => <AgentStatus agent={agentNow({ state: 'person', label: 'A colleague is answering' })} held={{ ...SARA, name: ARABIC_NAME }} /> },
    'no-data': { render: () => <AgentStatus agent={null} /> },
  },
})
