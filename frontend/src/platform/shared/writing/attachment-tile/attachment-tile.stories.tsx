import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { file } from '@/platform/kit/fixtures/domain'
import { AttachmentTile } from './attachment-tile'

export default defineStories({
  id: 'shared/writing/attachment-tile', layer: 'shared', covers: ['04:attachment-tile'],
  stories: {
    default: { width: 'panel', render: () => <AttachmentTile label="Files of this comment" files={[file(0), file(1), file(2)]} onSave={() => undefined} /> },
    document: { width: 'panel', render: () => <AttachmentTile label="Files of this comment" files={[file(5)]} /> },
    tray: { width: 'panel', render: () => <AttachmentTile label="Files to send" form="tray" files={[file(0), { ...file(1), state: { is: 'uploading', share: 0.4 } }, { ...file(2), state: { is: 'failed', why: 'The file is larger than 10 MB.' } }]} onRemove={() => undefined} onRetry={() => undefined} /> },
    loading: { width: 'panel', render: () => <AttachmentTile label="Files to send" form="tray" files={[{ ...file(0), state: { is: 'uploading', share: 0 } }]} onRemove={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <AttachmentTile label="Files of this comment" files={[{ ...file(5), name: `${LONG_NAME} ${LONG_NAME}.pdf`, size: NINE_DIGITS, pages: 480 }]} /> },
    arabic: { width: 'panel', render: () => <AttachmentTile label="Files of this comment" files={[{ ...file(5), name: `${ARABIC_NAME}.pdf` }]} /> },
    'no-data': { width: 'panel', render: () => <AttachmentTile label="Files of this comment" files={[]} /> },
    phone: { width: 'panel', render: () => <AttachmentTile label="Screenshots" form="screenshots" files={[file(0), { ...file(1), insights: true }, file(2), file(3), file(4)]} /> },
  },
})
