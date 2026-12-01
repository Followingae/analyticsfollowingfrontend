import { defineStories } from '@/platform/kit/define'
import { AgentMark } from './agent-mark'

export default defineStories({
  id: 'messaging/inbox/agent-mark', layer: 'messaging', covers: ['04:agent-mark'],
  waived: {
    loading: 'Which agent it is is known before anything is drawn.',
    'long-name': 'Its names are the three of the list.',
    arabic: 'Its names are the three of the list.',
    'no-data': 'An agent is required.',
  },
  stories: {
    default: { render: () => <AgentMark agent="campaign_manager" state="answering" /> },
    'open-call': { render: () => <AgentMark agent="open_call" /> },
    scout: { render: () => <AgentMark agent="scout" /> },
    paused: { render: () => <AgentMark agent="campaign_manager" state="paused" /> },
    sizes: { render: () => <div className="flex gap-s2"><AgentMark agent="campaign_manager" size={20} beside /><AgentMark agent="campaign_manager" size={24} beside /><AgentMark agent="campaign_manager" size={32} beside /></div> },
  },
})
