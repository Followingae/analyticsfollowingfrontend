import type { StateMap } from './define'
import { agentThread } from './maps/agent_thread.map'
import { agreementPaper } from './maps/agreement_paper.map'
import { analytics } from './maps/analytics.map'
import { appCampaign } from './maps/app_campaign.map'
import { approval } from './maps/approval.map'
import { booking } from './maps/booking.map'
import { brief } from './maps/brief.map'
import { broadcast } from './maps/broadcast.map'
import { campaign } from './maps/campaign.map'
import { casting } from './maps/casting.map'
import { client } from './maps/client.map'
import { contractPayment } from './maps/contract_payment.map'
import { creator } from './maps/creator.map'
import { deal } from './maps/deal.map'
import { duplicate } from './maps/duplicate.map'
import { enrolment } from './maps/enrolment.map'
import { invoice } from './maps/invoice.map'
import { liveDay } from './maps/live_day.map'
import { logEntry } from './maps/log_entry.map'
import { merchant } from './maps/merchant.map'
import { merchantLead } from './maps/merchant_lead.map'
import { participant } from './maps/participant.map'
import { payable } from './maps/payable.map'
import { payoutRun } from './maps/payout_run.map'
import { proposal } from './maps/proposal.map'
import { quote } from './maps/quote.map'
import { receiptClaim } from './maps/receipt_claim.map'
import { reviewItem } from './maps/review_item.map'
import { seat } from './maps/seat.map'
import { shareLink } from './maps/share_link.map'
import { visit } from './maps/visit.map'
import { withdrawal } from './maps/withdrawal.map'

/** Every state map, for the three places that draw any kind of record: search, notifications and the timeline. Everyone else imports the one map it draws, so a page carries only its own. */
export const STATE_MAPS = {
  booking,
  proposal,
  campaign,
  app_campaign: appCampaign,
  participant,
  creator,
  analytics,
  duplicate,
  invoice,
  payable,
  payout_run: payoutRun,
  log_entry: logEntry,
  casting,
  seat,
  live_day: liveDay,
  review_item: reviewItem,
  visit,
  deal,
  brief,
  approval,
  merchant,
  merchant_lead: merchantLead,
  quote,
  enrolment,
  agent_thread: agentThread,
  withdrawal,
  receipt_claim: receiptClaim,
  share_link: shareLink,
  client,
  contract_payment: contractPayment,
  agreement_paper: agreementPaper,
  broadcast,
} as const satisfies Record<string, StateMap>
export type StateEntity = keyof typeof STATE_MAPS
/** The map a server's word names, or null. Never guesses: a word nobody knows draws nothing of its own. */
export function mapFor(entity: StateEntity): StateMap
export function mapFor(entity: string | null | undefined): StateMap | null
export function mapFor(entity: string | null | undefined): StateMap | null {
  return entity !== null && entity !== undefined && Object.hasOwn(STATE_MAPS, entity) ? STATE_MAPS[entity as StateEntity] : null
}
