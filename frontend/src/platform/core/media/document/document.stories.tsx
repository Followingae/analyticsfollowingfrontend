import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Document } from './document'

export default defineStories({
  id: 'core/media/document', layer: 'core', covers: [],
  waived: {
    loading: 'The frame stands at its final size on fill until the file is there.',
  },
  stories: {
    default: { width: 'panel', render: () => <Document title="Email to Brand Co" html="<p>Hello Brand Co,</p><p>Two pieces of Summer Launch are ready for you to look at.</p>" form="wide" /> },
    'long-name': { width: 'panel', render: () => <Document title={LONG_NAME} html={`<p>${LONG_NAME}</p>`} form="wide" /> },
    arabic: { width: 'panel', render: () => <Document title="Email" html={`<p dir="rtl">${ARABIC_LINE}</p>`} form="wide" /> },
    'no-data': { width: 'panel', render: () => <Document title="Agreement of Sara Haddad" src={null} /> },
  },
})
