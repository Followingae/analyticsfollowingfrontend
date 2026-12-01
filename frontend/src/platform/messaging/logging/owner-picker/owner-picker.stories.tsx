import { nothing } from '@/platform/data/small'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { never, OWNERS, teammate } from '@/platform/kit/fixtures/messaging'
import { OwnerPicker } from './owner-picker'

const owners = (text: string) => nothing(`owners-${text}`, OWNERS)

export default defineStories({
  id: 'messaging/logging/owner-picker', layer: 'messaging', covers: ['04:owner-picker'],
  do: ['Replaces the claim of the desk and the claim and owner of the old requests.'],
  stories: {
    default: { render: () => <OwnerPicker label="Owner" value={teammate(0)} owners={owners} onChange={() => undefined} /> },
    chip: { render: () => <OwnerPicker label="Owner" form="chip" value={teammate(1)} owners={owners} onChange={() => undefined} /> },
    face: { render: () => <OwnerPicker label="Answers" form="face" of="conversation" value={teammate(2)} owners={owners} onChange={() => undefined} onClear={() => undefined} /> },
    inline: { width: 'panel', render: () => <OwnerPicker label="Owner" form="inline" value={null} text="li" owners={owners} onChange={() => undefined} onDismiss={() => undefined} /> },
    away: { render: () => <OwnerPicker label="Owner" value={teammate(3, { away: true, cover: 'Lina Aziz' })} owners={owners} onChange={() => undefined} /> },
    blocked: { render: () => <OwnerPicker label="Owner" form="chip" value={teammate(1)} owners={owners} onChange={() => undefined} row={{ blocked: { 'log.assign': 'It was removed.' } }} /> },
    working: { render: () => <OwnerPicker label="Owner" form="chip" value={teammate(1)} owners={owners} onChange={() => undefined} working="Saving" /> },
    error: { render: () => <OwnerPicker label="Owner" value={null} owners={owners} onChange={() => undefined} error="Who owns it?" /> },
    loading: { render: () => <OwnerPicker label="Owner" value={null} owners={(text) => never(`owners-${text}`)} onChange={() => undefined} /> },
    'long-name': { render: () => <OwnerPicker label="Owner" value={teammate(0, { name: LONG_NAME })} owners={() => nothing('owners-long', { ...OWNERS, account: [{ person: teammate(0, { name: LONG_NAME }), open: NINE_DIGITS, default: true, blocked: null }] })} onChange={() => undefined} /> },
    arabic: { render: () => <OwnerPicker label="Owner" value={teammate(0, { name: ARABIC_NAME })} owners={owners} onChange={() => undefined} /> },
    'no-data': { render: () => <OwnerPicker label="Owner" value={null} owners={() => nothing('owners-none', { me: null, account: [{ person: null, open: null, default: false, blocked: 'No Account Manager on this client' }], duty: [], team: [] })} onChange={() => undefined} /> },
  },
})
