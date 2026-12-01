import type { Kind } from '../lib/entity'
import type { IconKey } from './map'

/** One glyph per kind of thing, drawn where the thing stands outside its own list. A kind without one does not compile. */
export const ENTITY_ICON: Readonly<Record<Kind, IconKey>> = {
  creator: 'userRound', client: 'building2', merchant: 'store', merchant_lead: 'store', deal: 'handshake', proposal: 'fileText', share_link: 'share2', campaign: 'megaphone', booking: 'calendarClock',
  app_campaign: 'smartphone', participant: 'userRound', agent_thread: 'messagesSquare', review_item: 'imagePlay', enrolment: 'fileSignature', casting: 'clapperboard', list: 'listChecks', client_list: 'listChecks', invoice: 'receiptText',
  payable: 'banknote', payout_run: 'banknote', withdrawal: 'banknote', receipt_claim: 'banknote', contract: 'signature', log_entry: 'clipboardList', brief: 'notebookPen', conversation: 'messagesSquare', decision: 'badgeCheck',
  calendar_item: 'calendarDays', person: 'circleUserRound', account: 'circleUserRound', broadcast: 'radio', report: 'chartColumn',
}
/** What one of them is called, in a tooltip, a search group and the type line of a peek. */
export const ENTITY_LABEL: Readonly<Record<Kind, string>> = {
  creator: 'Creator', client: 'Client', merchant: 'Merchant', merchant_lead: 'Merchant lead', deal: 'Deal', proposal: 'Proposal', share_link: 'Shared link', campaign: 'Campaign', booking: 'Booking',
  app_campaign: 'App campaign', participant: 'Participant', agent_thread: 'Agent conversation', review_item: 'Content piece', enrolment: 'Enrolment', casting: 'Casting', list: 'List', client_list: 'Client list', invoice: 'Invoice',
  payable: 'Creator payment', payout_run: 'Payout run', withdrawal: 'Withdrawal', receipt_claim: 'Receipt claim', contract: 'Contract', log_entry: 'Log entry', brief: 'Brief', conversation: 'Conversation', decision: 'Decision',
  calendar_item: 'Calendar item', person: 'Person', account: 'Account', broadcast: 'Broadcast', report: 'Report',
}
