'use client'

/**
 * How an account came to us: opened by us, a partner's trial, or signed up alone.
 * One label, used on the Clients list and on the client's own page.
 */
import { StatusChip, type Tone } from './primitives'
import type { AccountType } from '@/services/clientManagementApi'

export const ACCOUNT_TYPE: Record<AccountType, { label: string; tone: Tone }> = {
  managed: { label: 'Managed', tone: 'good' },
  partner_trial: { label: 'Partner trial', tone: 'info' },
  self_serve: { label: 'Self-serve', tone: 'warn' },
  prospect: { label: 'No account yet', tone: 'neutral' },
}

export function AccountTypeChip({ type }: { type?: AccountType | null }) {
  const t = type ? ACCOUNT_TYPE[type] : null
  if (!t) return null
  return <StatusChip tone={t.tone} className="whitespace-nowrap normal-case">{t.label}</StatusChip>
}
