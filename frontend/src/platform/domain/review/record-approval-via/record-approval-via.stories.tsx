import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, many, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { CONTACTS, ITEM_REF, SEND_ITEMS } from '@/platform/kit/fixtures/domain'
import { RecordApprovalVia } from './record-approval-via'

export default defineStories({
  id: 'domain/review/record-approval-via', layer: 'domain', covers: ['07:record-approval-via'],
  waived: {
    loading: 'It is a form that is filled in, and it reads nothing before it can be. While it saves, its button says so.',
  },
  stories: {
    default: { width: 'panel', render: () => <RecordApprovalVia items={SEND_ITEMS.slice(0, 1)} subject={ITEM_REF} contacts={CONTACTS} rounds={{ allowed: 2, used: 0 }} onRecord={async () => 'done'} onClose={() => undefined} /> },
    several: { width: 'panel', render: () => <RecordApprovalVia items={SEND_ITEMS} subject={SUMMER_LAUNCH} contacts={CONTACTS} rounds={null} onRecord={async () => 'done'} onClose={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <RecordApprovalVia items={many(30, (i) => ({ id: `i${i}`, poster: null, deliverable: LONG_NAME }))} subject={SUMMER_LAUNCH} contacts={[{ id: 'k1', name: LONG_NAME, line: LONG_NAME }]} rounds={null} onRecord={async () => 'done'} onClose={() => undefined} /> },
    arabic: { width: 'panel', render: () => <RecordApprovalVia items={SEND_ITEMS.slice(0, 1)} subject={ITEM_REF} contacts={[{ id: 'k1', name: ARABIC_NAME, line: null }]} rounds={{ allowed: 1, used: 0 }} onRecord={async () => 'done'} onClose={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <RecordApprovalVia items={SEND_ITEMS.slice(0, 1)} subject={ITEM_REF} contacts={[]} rounds={null} onRecord={async () => 'not-done'} onClose={() => undefined} /> },
    'by-role': { width: 'panel', roles: ['founder', 'account', 'talent'], render: () => <RecordApprovalVia items={SEND_ITEMS.slice(0, 1)} subject={ITEM_REF} contacts={CONTACTS} rounds={{ allowed: 2, used: 1 }} onRecord={async () => 'submitted'} onClose={() => undefined} /> },
  },
})
