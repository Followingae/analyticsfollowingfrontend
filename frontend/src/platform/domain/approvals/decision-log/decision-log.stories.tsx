import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME, NINE_DIGITS, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { decision, DECISIONS } from '@/platform/kit/fixtures/domain'
import { DecisionLog, DecisionLogSkeleton } from './decision-log'

export default defineStories({
  id: 'domain/approvals/decision-log', layer: 'domain', covers: ['03:decision-log'],
  surfaces: ['review'],
  waived: {
    'by-role': 'Every role of the team reads the same line. A decision holds no amount: what it was about is a name.',
  },
  stories: {
    default: { width: 'panel', render: () => <DecisionLog label="Decisions on Summer Launch" decisions={DECISIONS} /> },
    line: { width: 'panel', render: () => <DecisionLog label="Decision" decisions={DECISIONS.slice(0, 1)} form="line" /> },
    loading: { width: 'panel', render: () => <DecisionLogSkeleton lines={3} /> },
    'long-name': { width: 'panel', render: () => <DecisionLog label={LONG_NAME} decisions={[{ ...decision(0), about: [LONG_NAME, ' ', { ...SUMMER_LAUNCH, name: LONG_NAME }], note: `${LONG_NAME} ${LONG_NAME}` }]} earlier={{ count: NINE_DIGITS, loading: false, onLoad: () => undefined }} /> },
    arabic: { width: 'panel', render: () => <DecisionLog label="Decisions on Summer Launch" decisions={[{ ...decision(1), note: ARABIC_LINE }]} form="section" /> },
    'no-data': { width: 'panel', render: () => <DecisionLog label="Decisions on Summer Launch" decisions={[]} /> },
  },
})
