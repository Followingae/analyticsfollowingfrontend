import { area } from '../rules'

export const finance = area('finance', 'console', {
  ready: false,
  screens: [
    ['/finance', 'finance/door', 'document', { fallback: '/money' }],
    ['/finance/business', 'finance/business', 'report', { fallback: '/money' }],
    ['/finance/receivables', 'finance/receivables', 'index', { fallback: '/money' }],
    ['/finance/creator-payments', 'finance/creator-payments', 'index', { fallback: '/payables' }],
    ['/mor', 'finance/contracting', 'index'],
    ['/mor/:kind/:id', 'finance/contract', 'record'],
    ['/billing', 'finance/billing', 'index'],
  ],
  forwards: [
    ['/money', '/finance'],
    ['/payables', '/finance/creator-payments?view=by-creator'],
    ['/payouts', '/finance/creator-payments?view=runs'],
    ['/enrolments/payments', '/finance/creator-payments?view=instalments'],
    ['/fa/withdrawals', '/finance/creator-payments?view=withdrawals'],
    ['/fa/receipt-claims', '/finance/creator-payments?view=receipts'],
    ['/fa/wallets', '/finance/creator-payments?view=balances'],
  ],
})
