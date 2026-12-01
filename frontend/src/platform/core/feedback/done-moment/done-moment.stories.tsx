import { defineStories } from '@/platform/kit/define'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { DoneMoment } from './done-moment'

export default defineStories({
  id: 'core/feedback/done-moment', layer: 'core', covers: ['01:done-moment'],
  waived: {
    loading: 'While the press runs the button inside it shows its own pressed label.',
    arabic: 'Its label is the past tense of a verb of ours.',
    'no-data': 'Without a control it is not drawn.',
  },
  stories: {
    default: { render: () => <DoneMoment state="idle" label="Approved"><span>Approve</span></DoneMoment> },
    done: { render: () => <DoneMoment state="done" label="Approved"><span>Approve</span></DoneMoment> },
    refused: { render: () => <DoneMoment state="refused" label="Approved"><span>Approve</span></DoneMoment> },
    'long-name': { width: 'panel', render: () => <DoneMoment state="idle" label={LONG_NAME}><span>{LONG_NAME}</span></DoneMoment> },
  },
})
