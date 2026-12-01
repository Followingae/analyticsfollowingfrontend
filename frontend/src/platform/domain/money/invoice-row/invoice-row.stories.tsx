import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, BRAND_CO, LONG_NAME, NINE_DIGITS, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { invoice } from '@/platform/kit/fixtures/domain'
import { InvoiceRow, InvoiceRowSkeleton } from './invoice-row'

export default defineStories({
  id: 'domain/money/invoice-row', layer: 'domain', covers: ['03:invoice-row'],
  density: true,
  surfaces: ['review'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'account'], render: () => <InvoiceRow row={invoice(0)} href="/work/finance/receivables?id=invoice_0" onVerb={() => undefined} menu={<span>Menu</span>} /> },
    'part-paid': { width: 'fill', roles: ['founder'], render: () => <InvoiceRow row={invoice(1, { state: 'part_paid', paidCents: 1_200_000, late: true, due: at(-6, '00:00') })} href={null} onVerb={() => undefined} /> },
    evidence: { width: 'panel', roles: ['founder'], render: () => <InvoiceRow row={invoice(2, { lines: [{ label: 'Summer Launch, first half', cents: 1_200_000 }, { label: 'Summer Launch, second half', cents: 1_200_000 }] })} form="evidence" href={null} /> },
    loading: { width: 'fill', render: () => <InvoiceRowSkeleton count={3} /> },
    'long-name': { width: 'fill', roles: ['founder'], render: () => <InvoiceRow row={invoice(0, { number: `INV-${NINE_DIGITS}`, client: { ...BRAND_CO, name: LONG_NAME }, about: { ...SUMMER_LAUNCH, name: LONG_NAME }, amountCents: NINE_DIGITS * 100, paidCents: NINE_DIGITS * 50 })} href={null} /> },
    arabic: { width: 'fill', roles: ['founder'], render: () => <InvoiceRow row={invoice(0, { client: { ...BRAND_CO, name: ARABIC_NAME } })} href={null} /> },
    'no-data': { width: 'fill', roles: ['founder'], render: () => <InvoiceRow row={invoice(0, { about: null, issuedAt: null, due: null, state: null, amountCents: null, paidCents: null, synced: null })} href={null} /> },
    'by-role': { width: 'fill', roles: ['founder', 'cofounder', 'account', 'talent'], render: () => <InvoiceRow row={invoice(0)} href={null} /> },
  },
})
