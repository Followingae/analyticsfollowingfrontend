import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { BRAND_CO, LONG_NAME, NINE_DIGITS, OMAR, ref } from '@/platform/kit/fixtures/core'
import { RemindClientButton } from './remind-client-button'

export default defineStories({
  id: 'domain/review/remind-client-button', layer: 'domain', covers: ['07:remind-client-button'],
  waived: {
    loading: 'It is drawn from a client\'s row that was read. While it sends, its button says so.',
    arabic: 'Its labels are the verbs\' and are written in English. A client\'s name is in its confirm, which the confirm draws.',
  },
  stories: {
    default: { render: () => <RemindClientButton client={BRAND_CO} waiting={6} last={null} line="Six pieces are waiting for your review." groupHref={null} onRemind={() => undefined} onChased={() => undefined} /> },
    reminded: { render: () => <RemindClientButton client={BRAND_CO} waiting={6} last={{ at: at(0, '10:12'), how: 'email', by: OMAR }} line="Six pieces are waiting for your review." groupHref={null} onRemind={() => undefined} onChased={() => undefined} /> },
    automatic: { render: () => <RemindClientButton client={ref('merchant', 'Brand Co Cafe')} waiting={2} last={{ at: at(0, '10:00'), how: 'automatic', by: 'system' }} line={null} groupHref={null} onRemind={() => undefined} onChased={() => undefined} /> },
    'no-email': { render: () => <RemindClientButton client={BRAND_CO} waiting={3} row={{ blocked: { 'review.remind_client': 'No contact email on file.' } }} last={null} line="Three pieces are waiting for your review." groupHref={null} onRemind={() => undefined} onChased={() => undefined} size="sm" /> },
    'long-name': { width: 'panel', render: () => <RemindClientButton client={{ ...BRAND_CO, name: LONG_NAME }} waiting={NINE_DIGITS} last={{ at: at(-400, '10:12'), how: 'whatsapp', by: { ...OMAR, name: LONG_NAME } }} line={LONG_NAME} groupHref={null} onRemind={() => undefined} onChased={() => undefined} /> },
    'no-data': { render: () => <RemindClientButton client={BRAND_CO} waiting={0} last={null} line={null} groupHref={null} onRemind={() => undefined} onChased={() => undefined} /> },
    'by-role': { roles: ['founder', 'account', 'talent'], render: () => <RemindClientButton client={BRAND_CO} waiting={6} last={null} line="Six pieces are waiting for your review." groupHref={null} onRemind={() => undefined} onChased={() => undefined} /> },
  },
})
