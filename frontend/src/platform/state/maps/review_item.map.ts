import { defineStates } from '../define'

/** one map for content pieces and review items; a raw value carries its store. Talk to us ends when its Log entry is done, or when the answer is recorded or undone */
export const reviewItem = defineStates({
  entity: 'review_item',
  brand: true,
  order: ['awaited', 'in_production', 'with_us', 'checked', 'with_client', 'changes_requested', 'talk_to_us', 'approved', 'deemed_approved', 'posted', 'proof_in', 'proof_checked', 'visit_in', 'visit_checked', 'flagged', 'cancelled'],
  states: {
    awaited: { label: 'Not delivered yet', brand: null, tone: 'neutral', icon: 'clock', owner: ['creator'], next: 'chaseContent', moves: { with_us: 'addContent' } },
    in_production: { label: 'Being filmed', brand: null, tone: 'neutral', icon: 'clapperboard', owner: ['creator'], next: 'chaseContent', moves: { with_us: 'addContent' } },
    with_us: { label: 'To check', brand: null, tone: 'info', icon: 'inbox', owner: ['account'], next: 'checkPiece', moves: { checked: 'checkPiece', with_client: 'sendForReview', changes_requested: ['passOn', 'copyNote', 'recordAnswer'], approved: 'recordAnswer' }, limit: [1,2] },
    checked: { label: 'Ready to send', brand: null, tone: 'info', icon: 'badgeCheck', owner: ['founder', 'account'], next: 'sendForReview', moves: { with_client: 'sendForReview', changes_requested: ['passOn', 'copyNote', 'recordAnswer'], approved: 'recordAnswer' }, limit: [1,2] },
    with_client: { label: 'With the client', brand: 'To review', tone: 'info', icon: 'eye', owner: ['client', 'account'], next: 'remindClient', moves: { approved: ['approvePiece', 'recordAnswer'], changes_requested: ['requestChanges', 'recordAnswer'], talk_to_us: 'talkToUs' } },
    changes_requested: { label: 'Changes needed', brand: 'Changes asked', tone: 'warn', icon: 'pencilLine', owner: ['talent'], next: 'passOn', moves: { with_us: 'addContent', approved: 'recordAnswer', with_client: 'undoAnswer' } },
    talk_to_us: { label: 'Client asked to talk', brand: 'With your Account Manager', tone: 'warn', icon: 'messageCircle', owner: ['account'], next: 'recordAnswer', moves: { approved: 'recordAnswer', changes_requested: 'recordAnswer', with_client: 'undoAnswer' } },
    approved: { label: 'Approved', brand: 'Approved', tone: 'good', icon: 'circleCheck', owner: ['creator', 'account'], next: 'recordPostLink', moves: { posted: 'recordPostLink', with_client: 'undoAnswer' } },
    deemed_approved: { label: 'Deemed approved', brand: 'Deemed approved', tone: 'neutral', icon: 'scrollText', owner: ['creator', 'account'], next: 'recordPostLink', moves: { posted: 'recordPostLink', with_client: 'undoAnswer' } },
    posted: { label: 'Posted', brand: 'Live', tone: 'good', icon: 'link2', owner: ['campaign_manager'], next: null, moves: { flagged: 'flagProblem' } },
    proof_in: { label: 'Proof in', brand: 'Live', tone: 'info', icon: 'link2', owner: ['account'], next: 'verifyProof', moves: { proof_checked: ['verifyProof', 'releaseProof', 'confirmProof'], flagged: 'flagProblem' } },
    proof_checked: { label: 'Proof checked', brand: 'Live', tone: 'good', icon: 'badgeCheck', owner: ['nobody'], next: null, moves: {  }, end: true },
    visit_in: { label: 'Visit in', brand: 'Visited', tone: 'info', icon: 'mapPin', owner: ['account'], next: 'verifyProof', moves: { visit_checked: ['verifyProof', 'releaseProof', 'confirmProof'], flagged: 'flagProblem' } },
    visit_checked: { label: 'Visit checked', brand: 'Visited', tone: 'good', icon: 'mapPin', owner: ['nobody'], next: null, moves: {  }, end: true },
    flagged: { label: 'Client flagged a problem', brand: 'You flagged a problem', tone: 'warn', icon: 'flag', owner: ['account'], next: 'verifyProof', moves: { proof_checked: ['verifyProof', 'releaseProof'] } },
    cancelled: { label: 'Cancelled', brand: null, tone: 'neutral', icon: 'circleMinus', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { awaited: 'awaited', in_production: 'in_production', with_us: 'with_us', checked: 'checked', with_client: 'with_client', changes_requested: 'changes_requested', talk_to_us: 'talk_to_us', approved: 'approved', deemed_approved: 'deemed_approved', posted: 'posted', proof_in: 'proof_in', proof_checked: 'proof_checked', visit_in: 'visit_in', visit_checked: 'visit_checked', flagged: 'flagged', cancelled: 'cancelled', 'content:pending': 'with_us', 'content:in_review': 'with_client', 'content:changes_requested': 'changes_requested', 'content:approved': 'approved', 'app:pending': 'awaited', 'app:submitted': 'with_client', 'app:revision_requested': 'changes_requested', 'app:approved': 'approved', 'app:verified': 'proof_checked', 'app:rejected': 'changes_requested', 'app:cancelled': 'cancelled', 'ugc:pending': 'in_production', 'ugc:uploaded': 'with_client', 'ugc:in_review': 'with_client', 'ugc:revision_requested': 'changes_requested', 'ugc:approved': 'approved', 'ugc:final': 'approved' },
})
