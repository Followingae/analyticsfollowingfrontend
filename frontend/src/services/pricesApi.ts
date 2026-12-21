/** The public price list: the same plans, top-ups and credit prices the server charges with. */
import { API_CONFIG } from '@/config/api'

export interface PriceList {
  vat_percent: number
  plans: { key: string; name: string; credits: number; seats: number; monthly_aed: number; annual_aed: number }[]
  topups: { key: string; credits: number; price_aed: number }[]
  credits: Record<string, number>
}

export async function fetchPrices(): Promise<PriceList> {
  const res = await fetch(`${API_CONFIG.BASE_URL}/api/v1/checkout/pricing`)
  if (!res.ok) throw new Error(String(res.status))
  return res.json()
}

export const money = (aed: number) => `⃃ ${Math.round(aed).toLocaleString('en')}`

/** Who can be approached for barter on each plan. */
export const BARTER: Record<string, string> = { starter: 'Micro creators', growth: 'Up to mid-tier', pro: 'Every creator size' }
/** Barter creators a month and our fee on paid creators, per plan (founder, 21 Dec 2026). Same numbers as following.ae/pricing. */
export const BARTER_COUNT: Record<string, number> = { starter: 10, growth: 25, pro: 100 }
export const PAID_FEE: Record<string, string> = { starter: '15%', growth: '12.5%', pro: '10%' }
