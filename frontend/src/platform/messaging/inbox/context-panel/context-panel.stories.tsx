import type { Read } from '@/platform/data/query'
import { BookingRow } from '@/platform/domain/deliver/booking-row'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, BRAND_CO, creatorRef, failed, LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { booking } from '@/platform/kit/fixtures/domain'
import { entryLink } from '@/platform/kit/fixtures/messaging'
import { PLATES } from '@/platform/kit/fixtures/plates'
import { EntryChip } from '@/platform/messaging/logging/entry-chip'
import type { ContextCard, ContextPanelProps } from './context-panel.types'
import { ContextPanel, ContextPanelSkeleton, ContextPhoto } from './context-panel'

const cards: readonly ContextCard[] = [{ id: 'photo', form: 'media', body: <ContextPhoto name="Sara Haddad" image={PLATES[0] ?? null} followers={48_000} band="Micro" /> }, { id: 'booking', label: 'Booking', body: <BookingRow row={booking(0)} form="card" href="/work/campaigns/c1" onVerb={() => undefined} /> }, { id: 'entries', label: 'In the Log', body: <EntryChip entry={entryLink(0)} form="mini" /> }]
const panel = (read: Read<readonly ContextCard[]>, o: Partial<ContextPanelProps> = {}) => <ContextPanel of={creatorRef(0)} read={read} folded={false} onFold={() => undefined} {...o} />

export default defineStories({
  id: 'messaging/inbox/context-panel', layer: 'messaging', covers: ['04:context-panel'],
  surfaces: ['review'],
  do: ['Replaces the creator\'s panel inside the open call chats.'],
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => panel(ready(cards)) },
    client: { width: 'panel', roles: ['account'], render: () => panel(ready<readonly ContextCard[]>([{ id: 'entries', label: 'In the Log', body: <EntryChip entry={entryLink(1)} form="mini" /> }]), { of: BRAND_CO }) },
    'with-steps': { width: 'panel', roles: ['talent'], render: () => panel(ready(cards), { actions: <span>Mark content received</span> }) },
    folded: { width: 'panel', roles: ['talent'], render: () => panel(ready(cards), { folded: true }) },
    loading: { width: 'panel', render: () => <ContextPanelSkeleton media cards={3} /> },
    failed: { width: 'panel', roles: ['talent'], render: () => panel(failed<readonly ContextCard[]>()) },
    'long-name': { width: 'panel', roles: ['talent'], render: () => panel(ready<readonly ContextCard[]>([{ id: 'photo', form: 'media', body: <ContextPhoto name={LONG_NAME} image={null} followers={NINE_DIGITS} band="Macro" /> }]), { of: { ...creatorRef(0), name: LONG_NAME } }) },
    arabic: { width: 'panel', roles: ['talent'], render: () => panel(ready(cards), { of: { ...creatorRef(0), name: ARABIC_NAME } }) },
    'no-data': { width: 'panel', roles: ['talent'], render: () => panel(ready<readonly ContextCard[]>([])) },
  },
})
