import type { PeekData } from '@/platform/data/ports'
import type { Read } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, failed, LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { peekData, record } from '@/platform/kit/fixtures/messaging'
import type { UnfurledRecord } from './record-unfurl.types'
import { RecordUnfurl, RecordUnfurlSkeleton } from './record-unfurl'

const card = (name: string, read: Read<PeekData | null>, o: Partial<UnfurledRecord> = {}) => <RecordUnfurl record={{ ref: record('proposal', name), expanded: true, ...o }} read={read} onExpand={() => undefined} />

export default defineStories({
  id: 'messaging/threads/record-unfurl', layer: 'messaging', covers: ['04:record-unfurl'],
  surfaces: ['review'],
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => card('Summer Launch proposal', ready<PeekData | null>(peekData())) },
    'with-a-face': { width: 'panel', roles: ['founder'], render: () => <RecordUnfurl record={{ ref: record('creator', 'Sara Haddad'), expanded: true }} read={ready<PeekData | null>(peekData())} face={<span>Photo</span>} /> },
    folded: { width: 'panel', render: () => card('Summer Launch proposal', ready<PeekData | null>(peekData()), { expanded: false }) },
    'no-access': { width: 'panel', render: () => <RecordUnfurl record={{ ref: record('proposal', 'A proposal', false), expanded: true }} read={ready<PeekData | null>(null)} /> },
    gone: { width: 'panel', render: () => card('Summer Launch proposal', failed<PeekData | null>(404)) },
    loading: { width: 'panel', render: () => <RecordUnfurlSkeleton /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => card(LONG_NAME, ready<PeekData | null>(peekData({ facts: [{ label: 'Sell', cents: NINE_DIGITS * 100, side: 'sell' }] }))) },
    arabic: { width: 'panel', render: () => card(ARABIC_NAME, ready<PeekData | null>(peekData())) },
    'no-data': { width: 'panel', render: () => card('Summer Launch proposal', ready<PeekData | null>(peekData({ state: null, facts: [] }))) },
  },
})
