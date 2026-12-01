import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, BRAND_CO, LONG_NAME, many, ref, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { SEND_ITEMS } from '@/platform/kit/fixtures/domain'
import { SendForReviewBar } from './send-for-review-bar'

export default defineStories({
  id: 'domain/review/send-for-review-bar', layer: 'domain', covers: ['07:send-for-review-bar'],
  waived: {
    loading: 'It is drawn from rows that are chosen, which are there already. While it sends, its button says so.',
  },
  stories: {
    default: { width: 'fill', render: () => <SendForReviewBar items={SEND_ITEMS} campaign={SUMMER_LAUNCH} client={BRAND_CO} due={{ at: at(5, '17:00'), days: 3 }} reminders="person" alsoEmail={false} onAlsoEmail={() => undefined} onSend={() => undefined} /> },
    automatic: { width: 'fill', render: () => <SendForReviewBar items={SEND_ITEMS.slice(0, 1)} campaign={SUMMER_LAUNCH} client={ref('merchant', 'Brand Co Cafe')} due={{ at: at(5, '17:00'), days: 3 }} reminders="automatic" onSend={() => undefined} /> },
    refused: { width: 'fill', render: () => <SendForReviewBar items={SEND_ITEMS} campaign={SUMMER_LAUNCH} client={BRAND_CO} due={{ at: at(5, '17:00'), days: 3 }} reminders="person" row={{ blocked: { 'content.send_client': 'One piece has no caption yet.' } }} onSend={() => undefined} /> },
    'long-name': { width: 'fill', render: () => <SendForReviewBar items={many(40, (i) => ({ id: `i${i}`, poster: null, deliverable: LONG_NAME }))} campaign={{ ...SUMMER_LAUNCH, name: LONG_NAME }} client={{ ...BRAND_CO, name: LONG_NAME }} due={{ at: at(400, '17:00'), days: 10 }} reminders="person" onSend={() => undefined} /> },
    arabic: { width: 'fill', render: () => <SendForReviewBar items={SEND_ITEMS} campaign={{ ...SUMMER_LAUNCH, name: ARABIC_NAME }} client={BRAND_CO} due={{ at: at(5, '17:00'), days: 3 }} reminders="person" onSend={() => undefined} /> },
    'no-data': { width: 'fill', render: () => <SendForReviewBar items={[]} campaign={SUMMER_LAUNCH} client={BRAND_CO} due={null} reminders="person" onSend={() => undefined} /> },
    'by-role': { width: 'fill', roles: ['founder', 'account', 'talent'], render: () => <SendForReviewBar items={SEND_ITEMS} campaign={SUMMER_LAUNCH} client={BRAND_CO} due={{ at: at(5, '17:00'), days: 3 }} reminders="person" onSend={() => undefined} /> },
  },
})
