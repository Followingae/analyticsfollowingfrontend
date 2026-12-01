import { defineStories } from '@/platform/kit/define'
import { BRIEF_OFFER, LINKS, none } from '@/platform/kit/fixtures/brand'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { BRIEF_REF, file } from '@/platform/kit/fixtures/domain'
import { BriefAttachments } from './brief-attachments'

const P = { subject: BRIEF_REF, limits: BRIEF_OFFER.files, onAdd: none, onRemove: none, onAddLink: none, onRemoveLink: none }

export default defineStories({
  id: 'brand/briefs/brief-attachments', layer: 'brand', covers: ['07:brief-attachments'],
  surfaces: ['brief'],
  do: ['Replaces the document input of the start screen in components/brief/BriefFlow.tsx.'],
  stories: {
    default: { width: 'panel', render: () => <BriefAttachments {...P} files={[file(5)]} links={LINKS} /> },
    start: { width: 'panel', render: () => <BriefAttachments {...P} files={[]} links={[]} form="start" /> },
    'document-read': { width: 'panel', render: () => <BriefAttachments {...P} files={[]} links={[]} form="start" reads /> },
    'was-read': { width: 'panel', render: () => <BriefAttachments {...P} files={[file(5)]} links={[]} wasRead={['file_5']} /> },
    read: { width: 'panel', render: () => <BriefAttachments {...P} files={[file(0), file(5)]} links={LINKS} form="read" /> },
    nothing: { width: 'panel', render: () => <BriefAttachments {...P} files={[]} links={[]} form="read" /> },
    loading: { width: 'panel', render: () => <BriefAttachments {...P} files={[{ ...file(5), state: { is: 'uploading', share: 0.4 } }]} links={[]} /> },
    error: { width: 'panel', render: () => <BriefAttachments {...P} files={[{ ...file(5), state: { is: 'failed', why: 'The connection broke off.' } }]} links={[]} refusal="That address cannot be read." /> },
    'long-name': { width: 'panel', render: () => <BriefAttachments {...P} files={[{ ...file(5), name: `${LONG_NAME}.pdf`, size: NINE_DIGITS }]} links={[{ href: 'https://example.com/boards/summer-launch-and-the-autumn-range', site: LONG_NAME }]} /> },
    arabic: { width: 'panel', render: () => <BriefAttachments {...P} files={[{ ...file(5), name: `${ARABIC_NAME}.pdf` }]} links={[]} /> },
    phone: { width: 'panel', render: () => <BriefAttachments {...P} files={[file(0), file(5)]} links={LINKS} /> },
  },
})
