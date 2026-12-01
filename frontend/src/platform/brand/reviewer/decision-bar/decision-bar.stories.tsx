import { defineStories } from '@/platform/kit/define'
import { ANSWER_ANSWERS, ANSWER_REFUSED, ASKED, DECIDED, DECISION, DECISION_ACTS, none, reviewPiece } from '@/platform/kit/fixtures/brand'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { DEEMED, ITEM_REF } from '@/platform/kit/fixtures/domain'
import { DecisionBar, DecisionBarSkeleton } from './decision-bar'

const P = { acts: DECISION_ACTS, subject: ITEM_REF, place: 'review:item_0', onCompose: none, onAnswered: none, onTakenBack: none }

export default defineStories({
  id: 'brand/reviewer/decision-bar', layer: 'brand', covers: ['07:decision-bar'],
  surfaces: ['review'],
  do: ['Let the server say what a piece offers.', 'Replaces the Approve and Edit buttons of SubmissionCard and Approve all of ContentWall in components/content.'],
  dont: ['Never two lime buttons, and never a Reject.'],
  stories: {
    default: { width: 'panel', answers: ANSWER_ANSWERS, render: () => <DecisionBar {...P} piece={reviewPiece(0)} /> },
    'take-back': { width: 'panel', answers: ANSWER_ANSWERS, render: () => <DecisionBar {...P} piece={reviewPiece(0)} /> },
    'draft-note': { width: 'panel', render: () => <DecisionBar {...P} piece={reviewPiece(0)} draft /> },
    'last-edit': { width: 'panel', render: () => <DecisionBar {...P} piece={reviewPiece(0, { rounds: { allowed: 2, used: 1, givenBack: 0 } })} /> },
    'edits-used': { width: 'panel', render: () => <DecisionBar {...P} piece={reviewPiece(0, { mode: 'talk', rounds: { allowed: 2, used: 2, givenBack: 0 } })} /> },
    proof: { width: 'panel', render: () => <DecisionBar {...P} piece={reviewPiece(0, { mode: 'proof', shape: 'post_live_proof', state: 'proof_in' })} /> },
    'flag-alone': { width: 'panel', render: () => <DecisionBar {...P} piece={reviewPiece(0, { mode: 'flag', shape: 'visit_proof', state: 'visit_in' })} /> },
    composing: { width: 'panel', render: () => <DecisionBar {...P} piece={reviewPiece(0)} composing /> },
    decided: { width: 'panel', render: () => <DecisionBar {...P} piece={reviewPiece(1, DECIDED)} /> },
    'changes-asked': { width: 'panel', render: () => <DecisionBar {...P} piece={reviewPiece(1, ASKED)} /> },
    deemed: { width: 'panel', render: () => <DecisionBar {...P} piece={reviewPiece(1, { mode: 'read', state: 'deemed_approved', deemed: DEEMED })} /> },
    'with-the-manager': { width: 'panel', render: () => <DecisionBar {...P} piece={reviewPiece(1, { mode: 'read', state: 'talk_to_us' })} /> },
    'not-theirs': { width: 'panel', render: () => <DecisionBar {...P} piece={reviewPiece(0, { blocked: { 'review.answer': 'Your team member decides on this campaign.' } })} /> },
    loading: { width: 'panel', render: () => <DecisionBarSkeleton /> },
    error: { width: 'panel', answers: ANSWER_REFUSED, render: () => <DecisionBar {...P} piece={reviewPiece(0)} /> },
    'long-name': { width: 'panel', render: () => <DecisionBar {...P} piece={reviewPiece(1, { ...DECIDED, decision: { ...DECISION, actor: { kind: 'person', id: 'person_1', name: LONG_NAME } } })} /> },
    arabic: { width: 'panel', render: () => <DecisionBar {...P} piece={reviewPiece(1, { ...DECIDED, decision: { ...DECISION, actor: { kind: 'person', id: 'person_1', name: ARABIC_NAME } } })} /> },
    phone: { width: 'fill', answers: ANSWER_ANSWERS, render: () => <DecisionBar {...P} piece={reviewPiece(0)} form="phone" /> },
  },
})
