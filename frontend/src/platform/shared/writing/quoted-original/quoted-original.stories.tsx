import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, many } from '@/platform/kit/fixtures/core'
import { file, QUOTE } from '@/platform/kit/fixtures/domain'
import { QuotedOriginal } from './quoted-original'

export default defineStories({
  id: 'shared/writing/quoted-original', layer: 'shared', covers: ['04:quoted-original'],
  waived: {
    loading: 'A quote is drawn from an entry that was read. While that is read the entry draws its skeleton.',
  },
  stories: {
    default: { width: 'panel', render: () => <QuotedOriginal lines={QUOTE} screenshots={[file(0), file(1)]} pastedBy="account" onCorrect={() => undefined} /> },
    editor: { width: 'panel', render: () => <QuotedOriginal form="editor" lines={[]} subject={null} onChange={() => undefined} /> },
    hint: { render: () => <QuotedOriginal form="hint" lines={QUOTE} /> },
    correction: { width: 'panel', render: () => <QuotedOriginal lines={QUOTE.slice(0, 1)} correction={{ by: 'account', at: at(0, '14:30') }} /> },
    'long-name': { width: 'panel', render: () => <QuotedOriginal lines={[{ id: 'q1', sender: LONG_NAME, saidAt: at(-1, '18:30'), text: many(12, () => LONG_NAME).join('\n') }]} /> },
    arabic: { width: 'panel', render: () => <QuotedOriginal lines={[{ id: 'q1', sender: ARABIC_NAME, saidAt: at(-1, '18:30'), text: ARABIC_LINE }, { id: 'q2', sender: 'Omar Khalil', saidAt: at(-1, '18:32'), text: 'Thursday works for us.' }]} /> },
    'no-data': { width: 'panel', render: () => <QuotedOriginal lines={[]} screenshots={[]} /> },
    phone: { width: 'panel', render: () => <QuotedOriginal lines={[{ id: 'q1', sender: null, saidAt: null, text: 'Can we move the shoot to Thursday?' }]} screenshots={[file(0), file(1), file(2), file(3), file(4)]} /> },
  },
})
