import type { ReactNode } from 'react'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, many, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import type { DocumentProps } from './document.types'
import { Document } from './document'
import { DocumentSkeleton } from './document.skeleton'

const CONTENTS: DocumentProps['contents'] = [{ id: 'start', label: 'Start here', href: '/work/guide', depth: 1, on: true }, { id: 'log', label: 'The Log', href: '/work/guide/log', depth: 1, on: false }, { id: 'log-due', label: 'Times', href: '/work/guide/log#times', depth: 2, on: false }]
const page = (contents: DocumentProps['contents'], title = 'Guide', body: ReactNode = <p>Every screen has one job.</p>) => (
    <Document title={title} contents={contents} body={body} onThisPage={[{ id: 'one', label: 'One job a screen' }, { id: 'two', label: 'Who decides' }]} search={<p>Search the Guide</p>} />
  )

export default defineStories({
  id: 'templates/document', layer: 'templates', covers: ['05:document-template'],
  waived: {
    error: 'The text is given whole by the screen, which draws its own failure in its place. The template holds no read.',
    offline: 'A text that is on the page stays readable. The shell\'s line says the page is offline.',
    'no-access': 'A person without the module never reaches the page: the root draws "This page is not part of your role" in the shell.',
  },
  stories: {
    default: { width: 'fill', render: () => page(CONTENTS) },
    loading: { width: 'fill', render: () => <DocumentSkeleton contents /> },
    empty: { width: 'fill', render: () => <Document title="Guide" contents={[]} body={null} onThisPage={[]} /> },
    'one-item': { width: 'fill', render: () => page(CONTENTS.slice(0, 1)) },
    'ten-thousand': { width: 'fill', render: () => page(many(10_000, (i) => ({ id: `c${i}`, label: `Section ${i + 1}`, href: `/work/guide/${i}`, depth: 1 as const, on: i === 0 }))) },
    'long-name': { width: 'fill', render: () => page(CONTENTS.map((c) => ({ ...c, label: LONG_NAME })), LONG_NAME, <p>{`${LONG_NAME} ${NINE_DIGITS}`}</p>) },
    arabic: { width: 'fill', render: () => page(CONTENTS, ARABIC_NAME, <p dir="auto">{ARABIC_LINE}</p>) },
    phone: { width: 'fill', render: () => page(CONTENTS) },
  },
})
