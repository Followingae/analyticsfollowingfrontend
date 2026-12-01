import { defineStories } from '@/platform/kit/define'
import { BARTER, BRIEF_OFFER, BUDGET, none } from '@/platform/kit/fixtures/brand'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { BudgetField } from './budget-field'

const P = { label: 'Budget', presets: BRIEF_OFFER.presets, onChange: none }

export default defineStories({
  id: 'brand/briefs/budget-field', layer: 'brand', covers: ['07:budget-field'],
  surfaces: ['brief'],
  do: ['Replaces the Budget step of components/brief/BriefSteps.tsx and the budget question of components/brief/Quick.tsx.'],
  dont: ['Never a rate and never what a creator would be paid.'],
  waived: {
    loading: 'A field of a brief that is here already. While it is read the room draws its skeleton.',
  },
  stories: {
    default: { width: 'panel', render: () => <BudgetField {...P} value={BUDGET} /> },
    monthly: { width: 'panel', render: () => <BudgetField {...P} value={{ ...BUDGET, budget_kind: 'monthly', months: 3 }} /> },
    range: { width: 'panel', render: () => <BudgetField {...P} value={{ ...BUDGET, budget_max_aed: 40_000 }} /> },
    barter: { width: 'panel', render: () => <BudgetField {...P} value={BARTER} /> },
    'barter-without-a-value': { width: 'panel', render: () => <BudgetField {...P} value={{ ...BARTER, barter_items: [{ name: 'Dinner for two', value_aed: null, description: null }] }} /> },
    both: { width: 'panel', render: () => <BudgetField {...P} value={{ ...BARTER, ...BUDGET, mode: 'both' }} /> },
    quick: { width: 'panel', render: () => <BudgetField {...P} value={{ mode: 'paid' }} form="quick" /> },
    read: { width: 'panel', render: () => <BudgetField {...P} value={BUDGET} form="read" readOnly /> },
    empty: { width: 'panel', render: () => <BudgetField {...P} value={{}} /> },
    proposed: { width: 'panel', render: () => <BudgetField {...P} value={BUDGET} proposed={['budget_aed']} onConfirm={none} /> },
    error: { width: 'panel', render: () => <BudgetField {...P} value={BUDGET} invalid /> },
    'long-name': { width: 'panel', render: () => <BudgetField {...P} value={{ mode: 'both', budget_aed: NINE_DIGITS, budget_kind: 'monthly', months: 12, barter_items: [{ name: LONG_NAME, value_aed: NINE_DIGITS, description: LONG_NAME }] }} /> },
    arabic: { width: 'panel', render: () => <BudgetField {...P} value={{ ...BARTER, barter_items: [{ name: ARABIC_NAME, value_aed: 300, description: ARABIC_LINE }] }} /> },
    phone: { width: 'panel', render: () => <BudgetField {...P} value={BUDGET} form="quick" /> },
  },
})
