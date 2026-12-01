import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { LONG_NAME, ref } from '@/platform/kit/fixtures/core'
import { BriefStatusTimeline } from './brief-status-timeline'

export default defineStories({
  id: 'shared/briefs/brief-status-timeline', layer: 'shared', covers: ['07:brief-status-timeline'],
  surfaces: ['review', 'brief'],
  waived: {
    loading: 'It is drawn from a brief that was read. While that is read the page around it draws its skeleton.',
    arabic: 'Its words come from the brief map, which is written in English.',
  },
  stories: {
    default: { width: 'panel', render: () => <BriefStatusTimeline state="received" stops={{ brief_sent: at(-5, '16:20'), received: at(-4, '09:40') }} /> },
    done: { width: 'panel', render: () => <BriefStatusTimeline state="proposal_sent" stops={{ brief_sent: at(-9, '16:20'), received: at(-8, '09:40'), sourcing: at(-6, '11:00'), proposal_sent: at(-1, '15:00') }} proposal={ref('proposal', 'Summer Launch proposal')} /> },
    withdrawn: { width: 'panel', render: () => <BriefStatusTimeline state="withdrawn" stops={{ brief_sent: at(-5, '16:20') }} withdrawnAt={at(-3, '10:00')} /> },
    'long-name': { width: 'panel', render: () => <BriefStatusTimeline state="proposal_sent" stops={{ brief_sent: at(-400, '16:20'), received: at(-399, '09:40'), sourcing: at(-398, '11:00'), proposal_sent: at(-397, '15:00') }} proposal={ref('proposal', LONG_NAME)} /> },
    'no-data': { width: 'panel', render: () => <BriefStatusTimeline state="draft" stops={{}} /> },
    phone: { width: 'panel', render: () => <BriefStatusTimeline state="sourcing" stops={{ brief_sent: at(-5, '16:20'), received: at(-4, '09:40'), sourcing: at(-2, '11:00') }} form="down" /> },
  },
})
