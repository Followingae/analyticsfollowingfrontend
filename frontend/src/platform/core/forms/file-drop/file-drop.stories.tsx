import type { StoredFile } from '@/platform/data/ports'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, BRAND_CO, LONG_NAME, NINE_DIGITS, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { PLATES } from '@/platform/kit/fixtures/plates'
import { FileDrop } from './file-drop'

const FILES: readonly StoredFile[] = [{ id: 'f1', name: 'insights-reach.png', type: 'image/png', size: 482_113, url: PLATES[2] }, { id: 'f2', name: 'agreement.pdf', type: 'application/pdf', size: 1_204_551, url: '' }]

export default defineStories({
  id: 'core/forms/file-drop', layer: 'core', covers: ['02:file-drop', '04:file-drop-messaging'],
  waived: {
    loading: 'The files that are there come with the form. A file on its way shows its own progress, which a builder\'s story plays with an answer.',
  },
  stories: {
    default: { width: 'panel', render: () => <FileDrop label="Screenshots of the insights" accept={['image/*', 'application/pdf']} maxBytes={10_000_000} maxCount={6} subject={SUMMER_LAUNCH} files={FILES} onAdd={() => undefined} onRemove={() => undefined} /> },
    image: { width: 'panel', render: () => <FileDrop form="image" label="Logo" accept={['image/*']} maxBytes={2_000_000} maxCount={1} subject={BRAND_CO} files={FILES.slice(0, 1)} onAdd={() => undefined} onRemove={() => undefined} /> },
    veil: { width: 'panel', render: () => <FileDrop form="veil" label="Files for this comment" line="Drop to attach to this comment" accept={['image/*']} maxBytes={10_000_000} subject={null} files={[]} onAdd={() => undefined} onRemove={() => undefined}><p>The thread</p></FileDrop> },
    'long-name': { width: 'panel', render: () => <FileDrop form="compact" label={LONG_NAME} accept={['image/*']} maxBytes={NINE_DIGITS} subject={null} files={[{ id: 'f1', name: `${LONG_NAME}.png`, type: 'image/png', size: NINE_DIGITS, url: '' }]} onAdd={() => undefined} onRemove={() => undefined} /> },
    arabic: { width: 'panel', render: () => <FileDrop label="Files" accept={['image/*']} maxBytes={10_000_000} subject={null} files={[{ id: 'f1', name: `${ARABIC_NAME}.png`, type: 'image/png', size: 4_096, url: '' }]} onAdd={() => undefined} onRemove={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <FileDrop label="Screenshots of the insights" accept={['image/*']} maxBytes={10_000_000} subject={null} files={[]} onAdd={() => undefined} onRemove={() => undefined} /> },
    blocked: { width: 'panel', render: () => <FileDrop label="Screenshots of the insights" accept={['image/*']} maxBytes={10_000_000} subject={null} files={[]} onAdd={() => undefined} onRemove={() => undefined} blocked="The campaign has ended" /> },
  },
})
