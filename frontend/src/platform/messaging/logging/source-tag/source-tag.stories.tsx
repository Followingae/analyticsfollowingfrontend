import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { said } from '@/platform/kit/fixtures/messaging'
import { SourceTag } from './source-tag'

export default defineStories({
  id: 'messaging/logging/source-tag', layer: 'messaging', covers: ['04:source-tag'],
  do: ['Replaces the channel select of the old touch dialog.'],
  waived: {
    loading: 'It draws what it was given. The sheet that reads it draws the skeleton.',
  },
  stories: {
    default: { render: () => <SourceTag said={said()} loggedAt={at(0, '14:12')} /> },
    compact: { render: () => <SourceTag form="compact" said={said()} /> },
    comment: { render: () => <SourceTag said={said({ channel: 'comment', group: null, what: 'Summer Launch proposal' })} /> },
    call: { render: () => <SourceTag said={said({ channel: 'call', group: null, at: at(-1, '18:30') })} /> },
    'brand-account': { render: () => <SourceTag said={said({ channel: 'brand_account', group: null })} /> },
    field: { width: 'panel', render: () => <SourceTag form="field" label="Said on" said={said()} onChange={() => undefined} groups={['Brand Co group', 'Summer Launch group']} /> },
    error: { width: 'panel', render: () => <SourceTag form="field" label="Where was it agreed?" said={null} onChange={() => undefined} error="This can be at most 14 days back" /> },
    'long-name': { render: () => <SourceTag said={said({ group: LONG_NAME })} /> },
    arabic: { render: () => <SourceTag said={said({ group: ARABIC_NAME })} /> },
    'no-data': { render: () => <SourceTag said={null} /> },
  },
})
