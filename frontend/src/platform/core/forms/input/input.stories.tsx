import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { Input } from './input'

export default defineStories({
  id: 'core/forms/input', layer: 'core', covers: ['02:input'],
  waived: {
    loading: 'A control is drawn with the form it stands in. While the form is read its skeleton stands there.',
  },
  stories: {
    default: { width: 'panel', render: () => <Input label="Campaign name" value="Summer Launch" onChange={() => undefined} /> },
    handle: { width: 'panel', render: () => <Input label="Handle" type="handle" value="sara" onChange={() => undefined} warn /> },
    'read-only': { width: 'panel', render: () => <Input label="Email" type="email" value="sara@example.com" readOnly /> },
    blocked: { width: 'panel', render: () => <Input label="Campaign name" value="Summer Launch" blocked="The campaign has ended" /> },
    'long-name': { width: 'panel', render: () => <Input label={LONG_NAME} value={`${LONG_NAME} ${NINE_DIGITS}`} onChange={() => undefined} size="sm" /> },
    arabic: { width: 'panel', render: () => <Input label="Name" value={ARABIC_NAME} onChange={() => undefined} autoComplete="name" /> },
    'no-data': { width: 'panel', render: () => <Input label="Campaign name" value="" onChange={() => undefined} placeholder="Summer Launch" /> },
  },
})
