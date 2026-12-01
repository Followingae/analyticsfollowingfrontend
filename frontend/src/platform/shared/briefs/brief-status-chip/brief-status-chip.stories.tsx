import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { BriefStatusChip } from './brief-status-chip'

export default defineStories({
  id: 'shared/briefs/brief-status-chip', layer: 'shared', covers: ['07:brief-status-chip'],
  surfaces: ['review', 'brief'],
  waived: {
    loading: 'A chip is drawn from a state that was read. While it is read the row draws its skeleton.',
    'long-name': 'Its label comes from the map, where a label is two or three words.',
    arabic: 'Its label comes from the map, which is written in English.',
  },
  stories: {
    default: { render: () => <BriefStatusChip state="received" since={at(-4, '09:40')} /> },
    dot: { render: () => <BriefStatusChip state="sourcing" form="dot" /> },
    yours: { render: () => <BriefStatusChip state="brief_sent" row={{ mine: true }} /> },
    'no-data': { render: () => <BriefStatusChip state={null} /> },
    unknown: { render: () => <BriefStatusChip state="a_value_nobody_knows" /> },
    phone: { render: () => <BriefStatusChip state="proposal_sent" /> },
  },
})
