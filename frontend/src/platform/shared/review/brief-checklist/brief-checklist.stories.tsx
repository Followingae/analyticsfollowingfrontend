import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME } from '@/platform/kit/fixtures/core'
import { POINTS } from '@/platform/kit/fixtures/domain'
import { BriefChecklist } from './brief-checklist'

export default defineStories({
  id: 'shared/review/brief-checklist', layer: 'shared', covers: ['07:brief-checklist'],
  waived: {
    loading: 'It is drawn from an item that was read. While that is read the panel around it draws its skeleton.',
  },
  stories: {
    default: { width: 'panel', render: () => <BriefChecklist points={POINTS} onTick={() => undefined} /> },
    team: { width: 'panel', render: () => <BriefChecklist points={POINTS} form="team" onTick={() => undefined} /> },
    'read-only': { width: 'panel', render: () => <BriefChecklist points={POINTS} /> },
    'long-name': { width: 'panel', render: () => <BriefChecklist points={[{ id: 'p1', text: `${LONG_NAME} ${LONG_NAME}`, ticked: false, checked: true }]} onTick={() => undefined} /> },
    arabic: { width: 'panel', render: () => <BriefChecklist points={[{ id: 'p1', text: ARABIC_LINE, ticked: true, checked: false }]} onTick={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <BriefChecklist points={[]} /> },
    phone: { width: 'panel', render: () => <BriefChecklist points={POINTS.slice(0, 2)} onTick={() => undefined} /> },
  },
})
