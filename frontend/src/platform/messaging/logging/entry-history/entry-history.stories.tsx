import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, listFailed, listOf, LONG_NAME } from '@/platform/kit/fixtures/core'
import { change, CHANGES, teammate } from '@/platform/kit/fixtures/messaging'
import { EntryHistory, EntryHistorySkeleton, LastChange } from './entry-history'

export default defineStories({
  id: 'messaging/logging/entry-history', layer: 'messaging', covers: ['04:entry-history'],
  stories: {
    default: { width: 'panel', render: () => <EntryHistory label="History of Request 1042" changes={listOf(CHANGES)} /> },
    section: { width: 'panel', render: () => <EntryHistory label="History of Request 1042" form="section" changes={listOf(CHANGES, 12)} /> },
    last: { render: () => <LastChange change={change(0)} /> },
    loading: { width: 'panel', render: () => <EntryHistorySkeleton lines={4} /> },
    failed: { width: 'panel', render: () => <EntryHistory label="History of Request 1042" changes={listFailed()} /> },
    'long-name': { width: 'panel', render: () => <EntryHistory label="History of Request 1042" changes={listOf([change(0, { by: teammate(0, { name: LONG_NAME }), what: 'title', before: LONG_NAME, after: LONG_NAME, diff: true })])} /> },
    arabic: { width: 'panel', render: () => <EntryHistory label="History of Request 1042" changes={listOf([change(0, { by: teammate(0, { name: ARABIC_NAME }), what: 'title', before: ARABIC_LINE, after: ARABIC_NAME, diff: true })])} /> },
    'no-data': { width: 'panel', render: () => <EntryHistory label="History of Request 1042" changes={listOf([change(0, { by: null, by_words: 'a rule', before: null, after: null })])} /> },
  },
})
