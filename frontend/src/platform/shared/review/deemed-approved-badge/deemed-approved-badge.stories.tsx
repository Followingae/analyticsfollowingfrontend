import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME } from '@/platform/kit/fixtures/core'
import { DEEMED } from '@/platform/kit/fixtures/domain'
import { DeemedApprovedBadge } from './deemed-approved-badge'

export default defineStories({
  id: 'shared/review/deemed-approved-badge', layer: 'shared', covers: ['07:deemed-approved-badge'],
  surfaces: ['review'],
  waived: {
    loading: 'It is drawn from an item that was read. While that is read the panel around it draws its skeleton.',
  },
  stories: {
    default: { width: 'panel', render: () => <DeemedApprovedBadge term={DEEMED} /> },
    chip: { render: () => <DeemedApprovedBadge term={DEEMED} form="chip" /> },
    team: { width: 'panel', render: () => <DeemedApprovedBadge term={{ ...DEEMED, tickedBy: 'leadership' }} side="team" /> },
    'long-name': { width: 'panel', render: () => <DeemedApprovedBadge term={{ ...DEEMED, clause: LONG_NAME, words: `${LONG_NAME} ${LONG_NAME}` }} /> },
    arabic: { width: 'panel', render: () => <DeemedApprovedBadge term={{ ...DEEMED, words: ARABIC_LINE }} /> },
    'no-data': { render: () => <DeemedApprovedBadge term={null} /> },
    phone: { width: 'panel', render: () => <DeemedApprovedBadge term={{ ...DEEMED, clause: null, words: null, agreement: null }} /> },
  },
})
