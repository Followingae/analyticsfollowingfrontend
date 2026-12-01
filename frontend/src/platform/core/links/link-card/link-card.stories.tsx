import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { LinkCard } from './link-card'

export default defineStories({
  id: 'core/links/link-card', layer: 'core', covers: ['02:link-card'],
  waived: {
    loading: 'A door is static. Its count pops in when it is known.',
  },
  stories: {
    default: { width: 'panel', render: () => <LinkCard href="/work/decisions" label="Decisions" icon="badgeCheck" meta="Prices, sends and payments that wait for a yes" count={4} /> },
    row: { width: 'panel', render: () => <LinkCard form="row" href="/work/guide" label="Guide" icon="bookOpen" /> },
    'long-name': { width: 'panel', render: () => <LinkCard href="/work/decisions" label={LONG_NAME} icon="badgeCheck" meta={LONG_NAME} count={NINE_DIGITS} /> },
    arabic: { width: 'panel', render: () => <LinkCard href="/work/lists/l1" label={ARABIC_NAME} icon="listChecks" meta={ARABIC_LINE} /> },
    'no-data': { width: 'panel', render: () => <LinkCard href="/work/decisions" label="Decisions" icon="badgeCheck" meta={null} count={null} /> },
  },
})
