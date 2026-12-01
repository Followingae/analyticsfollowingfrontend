import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import type { MenuEntry } from './dropdown-menu.types'
import { DropdownMenu } from './dropdown-menu'

const ENTRIES: readonly MenuEntry[] = [
    { kind: 'link', id: 'open', label: 'Open full page', icon: 'arrowUpRight', href: '/work/campaigns/c1' },
    { id: 'rename', label: 'Rename', icon: 'pencil', keys: 'e', onPress: () => undefined },
    { id: 'send', label: 'Send to the client', icon: 'send', blocked: 'Needs an approved price first', onPress: () => undefined },
    { kind: 'rule', id: 'r1' }, { kind: 'heading', id: 'h1', label: 'Show' },
    { kind: 'check', id: 'late', label: 'Late only', checked: true, onChange: () => undefined },
    { kind: 'choice', id: 'density', label: 'Density', value: 'comfortable', options: [{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }], onChange: () => undefined },
    { kind: 'more', id: 'move', label: 'Move to', icon: 'folderInput', entries: [{ id: 'a', label: 'Another campaign', onPress: () => undefined }] },
    { id: 'remove', label: 'Remove', icon: 'trash2', danger: true, onPress: () => undefined },
  ]

export default defineStories({
  id: 'core/overlays/dropdown-menu', layer: 'core', covers: ['02:dropdown-menu'],
  stories: {
    default: { render: () => <DropdownMenu trigger={<span>More</span>} label="More actions for Summer Launch" entries={ENTRIES} /> },
    loading: { render: () => <DropdownMenu trigger={<span>More</span>} label="More actions" entries={[{ id: 'export', label: 'Download', working: 'Downloading', onPress: () => undefined }]} /> },
    'long-name': { width: 'panel', render: () => <DropdownMenu trigger={<span>{LONG_NAME}</span>} label={LONG_NAME} entries={[{ id: 'a', label: LONG_NAME, blocked: LONG_NAME, onPress: () => undefined }]} head={<p>{LONG_NAME}</p>} /> },
    arabic: { render: () => <DropdownMenu trigger={<span>Lists</span>} label="Lists" entries={[{ id: 'a', label: ARABIC_NAME, onPress: () => undefined }]} /> },
    'no-data': { render: () => <DropdownMenu trigger={<span>More</span>} label="More actions" entries={[]} /> },
  },
})
