import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME } from '@/platform/kit/fixtures/core'
import { deliverableLine, LINES } from '@/platform/kit/fixtures/domain'
import { DeliverableChecklist, DeliverableChecklistSkeleton } from './deliverable-checklist'

export default defineStories({
  id: 'shared/review/deliverable-checklist', layer: 'shared', covers: ['03:deliverable-checklist'],
  surfaces: ['review'],
  stories: {
    default: { width: 'panel', render: () => <DeliverableChecklist label="Deliverables of Sara Haddad" lines={LINES} onOpen={() => undefined} /> },
    summary: { render: () => <DeliverableChecklist label="Deliverables of Sara Haddad" lines={LINES} form="summary" /> },
    loading: { width: 'panel', render: () => <DeliverableChecklistSkeleton lines={3} /> },
    'long-name': { width: 'panel', render: () => <DeliverableChecklist label={LONG_NAME} lines={[{ ...deliverableLine(0), label: LONG_NAME, note: `${LONG_NAME} ${LONG_NAME}`, state: 'changes_requested' }]} /> },
    arabic: { width: 'panel', render: () => <DeliverableChecklist label="Deliverables of Sara Haddad" lines={[{ ...deliverableLine(0), note: ARABIC_LINE, state: 'changes_requested' }]} /> },
    'no-data': { width: 'panel', render: () => <DeliverableChecklist label="Deliverables of Sara Haddad" lines={[{ ...deliverableLine(0), state: null, since: null, due: null, proof: { content: null, href: null, insights: null } }]} /> },
    phone: { width: 'panel', render: () => <DeliverableChecklist label="Deliverables of Sara Haddad" lines={LINES.slice(0, 2)} menu={() => <span>Menu</span>} /> },
  },
})
