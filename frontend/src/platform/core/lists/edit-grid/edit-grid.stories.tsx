import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import type { EditGridColumn, EditGridRow } from './edit-grid.types'
import { EditGrid } from './edit-grid'

const COLUMNS: readonly EditGridColumn[] = [
    { id: 'handle', header: 'Handle', width: 'minmax(160px,1fr)', kind: 'text', locked: true },
    { id: 'name', header: 'Name', width: 'minmax(160px,1fr)', kind: 'text' },
    { id: 'city', header: 'City', width: '140px', kind: 'choice', options: [{ value: 'dubai', label: 'Dubai' }, { value: 'riyadh', label: 'Riyadh' }], optional: true },
    { id: 'rate', header: 'Reel rate', width: '120px', kind: 'money', side: 'cost', optional: true },
  ]
const ROWS: readonly EditGridRow[] = [{ id: 'r1', handle: '@sara', name: 'Sara Haddad', city: 'dubai', rate: '3000' }, { id: 'r2', handle: '@omar', name: 'Omar Khalil', city: null, rate: null }]

export default defineStories({
  id: 'core/lists/edit-grid', layer: 'core', covers: [],
  waived: {
    loading: 'A grid is filled from a file that was read on the device, or by hand. It reads nothing from the server.',
  },
  stories: {
    default: { width: 'fill', roles: ['founder', 'talent', 'account'], render: () => <EditGrid label="Creators to import" columns={COLUMNS} rows={ROWS} problems={{ r2: { city: 'Choose a city' } }} onChange={() => undefined} onPaste={() => undefined} onAdd={() => undefined} onRemove={() => undefined} /> },
    'long-name': { width: 'fill', render: () => <EditGrid label={LONG_NAME} columns={COLUMNS} rows={[{ id: 'r1', handle: `@${LONG_NAME}`, name: LONG_NAME, city: null, rate: String(NINE_DIGITS) }]} onChange={() => undefined} /> },
    arabic: { width: 'fill', render: () => <EditGrid label="Creators to import" columns={COLUMNS} rows={[{ id: 'r1', handle: '@sara', name: ARABIC_NAME, city: null, rate: null }]} onChange={() => undefined} /> },
    'no-data': { width: 'fill', render: () => <EditGrid label="Creators to import" columns={COLUMNS} rows={[]} onChange={() => undefined} onAdd={() => undefined} /> },
  },
})
