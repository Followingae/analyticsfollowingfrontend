import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, failed, LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { approvalDetail } from '@/platform/kit/fixtures/domain'
import type { ApprovalDetailData } from './approval-detail.types'
import { ApprovalDetail, ApprovalDetailSkeleton } from './approval-detail'

export default defineStories({
  id: 'domain/approvals/approval-detail', layer: 'domain', covers: ['03:approval-detail'],
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => <ApprovalDetail read={ready<ApprovalDetailData | null>(approvalDetail())} header={<span>Header</span>} evidence={<span>Evidence</span>} history={<span>History</span>} thread={<span>Thread</span>} onVerb={() => undefined} /> },
    loading: { width: 'panel', render: () => <ApprovalDetailSkeleton /> },
    failed: { width: 'panel', render: () => <ApprovalDetail read={failed<ApprovalDetailData | null>()} onVerb={() => undefined} /> },
    gone: { width: 'panel', roles: ['founder'], render: () => <ApprovalDetail read={ready<ApprovalDetailData | null>(approvalDetail({ gone: true, subject: null }))} onVerb={() => undefined} /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => <ApprovalDetail read={ready<ApprovalDetailData | null>(approvalDetail({ title: [LONG_NAME, ' ', LONG_NAME], changes: [{ label: LONG_NAME, from: LONG_NAME, to: { cents: NINE_DIGITS * 100, side: 'sell' } }] }))} onVerb={() => undefined} /> },
    arabic: { width: 'panel', roles: ['founder'], render: () => <ApprovalDetail read={ready<ApprovalDetailData | null>(approvalDetail({ changes: [{ label: 'Note', from: null, to: ARABIC_LINE }] }))} onVerb={() => undefined} /> },
    'no-data': { width: 'panel', roles: ['founder'], render: () => <ApprovalDetail read={ready<ApprovalDetailData | null>(null)} onVerb={() => undefined} /> },
    'by-role': { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => <ApprovalDetail read={ready<ApprovalDetailData | null>(approvalDetail())} form="sheet" onVerb={() => undefined} /> },
  },
})
