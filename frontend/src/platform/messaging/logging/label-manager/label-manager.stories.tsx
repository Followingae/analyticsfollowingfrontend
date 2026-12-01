import { nothing } from '@/platform/data/small'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { act, broken, labelRow, LABELS } from '@/platform/kit/fixtures/messaging'
import type { LabelChange } from './label-manager.types'
import { LabelManager, LabelManagerSkeleton } from './label-manager'

const save = act<LabelChange, 'saveLabel'>('saveLabel')
const other = { retire: act<{ id: string; expected_version: string }, 'retireLabel'>('retireLabel'), bringBack: act<{ id: string; expected_version: string }, 'bringBackLabel'>('bringBackLabel'), merge: act<{ id: string; into: string; expected_version: string }, 'mergeLabels'>('mergeLabels') }

export default defineStories({
  id: 'messaging/logging/label-manager', layer: 'messaging', covers: ['04:label-manager'],
  stories: {
    default: { width: 'panel', roles: ['founder', 'account', 'talent'], render: () => <LabelManager labels={nothing('labels', LABELS)} save={save} {...other} /> },
    full: { width: 'panel', roles: ['founder'], render: () => <LabelManager labels={nothing('labels-full', { ...LABELS, open: 20 })} save={save} {...other} /> },
    'add-only': { width: 'panel', roles: ['founder'], render: () => <LabelManager labels={nothing('labels', LABELS)} save={save} /> },
    loading: { width: 'panel', render: () => <LabelManagerSkeleton /> },
    failed: { width: 'panel', roles: ['founder'], render: () => <LabelManager labels={broken('labels-failed')} save={save} /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => <LabelManager labels={nothing('labels-long', { ...LABELS, rows: [labelRow(0, { meaning: LONG_NAME, used_30d: NINE_DIGITS, open_entries: NINE_DIGITS })] })} save={save} /> },
    arabic: { width: 'panel', roles: ['founder'], render: () => <LabelManager labels={nothing('labels-arabic', { ...LABELS, rows: [labelRow(0, { meaning: ARABIC_LINE })] })} save={save} /> },
    'no-data': { width: 'panel', roles: ['founder'], render: () => <LabelManager labels={nothing('labels-none', { rows: [], open: 0, limit: 20 })} save={save} /> },
  },
})
