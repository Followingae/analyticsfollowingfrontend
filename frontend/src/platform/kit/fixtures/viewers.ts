import { NOBODY, type Role, type Viewer } from '@/platform/access/viewer'
import type { Can } from '@/platform/data/wire.pure'
import { VERBS } from '@/platform/state/verbs'

const every = (g: 'do' | 'submit'): Can => Object.fromEntries(Object.values(VERBS).flatMap((v) => (v.act === null ? [] : [[v.act, g]])))
const person = (role: Role, name: string, owns: Viewer['owns'], money: Viewer['money'], can: Can): Viewer => ({ ...NOBODY, status: 'ready', id: role, name, role, owns, money, can, viewOnly: false, modules: {} })
/** The people every component is looked at as. Fictional, and in stories only: in the product all of it comes from GET /me. */
export const VIEWERS: Record<Role, Viewer> = {
  founder: person('founder', 'Sara Haddad', ['founder', 'leadership', 'finance'], { cost: true, sell: true, margin: true, payout: true }, every('do')),
  cofounder: person('cofounder', 'Noura Saeed', ['leadership', 'finance'], { cost: true, sell: true, margin: true, payout: true }, every('submit')),
  ceo: person('ceo', 'Yousef Rahman', ['leadership'], { cost: true, sell: true, margin: true, payout: true }, every('submit')),
  talent: person('talent', 'Lina Aziz', ['talent'], { cost: true, sell: false, margin: false, payout: false }, every('submit')),
  account: person('account', 'Omar Khalil', ['account'], { cost: false, sell: true, margin: false, payout: false }, every('submit')),
  sales: person('sales', 'Omar Khalil', ['sales'], { cost: false, sell: true, margin: false, payout: false }, every('submit')),
  view_only: { ...person('view_only', 'Brand Co viewer', [], NOBODY.money, {}), viewOnly: true },
  brand: person('brand', 'Brand Co', ['client'], NOBODY.money, { 'review.answer': 'do', 'review.talk': 'do', 'brief.write': 'do' }),
  merchant: person('merchant', 'Brand Co Cafe', ['client'], NOBODY.money, { 'review.answer': 'do', 'review.talk': 'do', 'participant.decide': 'do' }),
}
