import type { Verb } from './verb'

/** The verbs a client, a merchant or a public page may have. Their bundles carry these and no others. */
export const BRAND_VERBS = {
  open: { label: 'Open', working: 'Opening', done: 'Opened', icon: 'arrowUpRight', ask: 'none', group: 'open', act: null, key: 'Enter' },
  copyLink: { label: 'Copy link', working: 'Copying', done: 'Copied', icon: 'link', ask: 'none', group: 'share', act: null },
  chooseCreators: { label: 'Choose creators', working: 'Opening', done: 'Opened', icon: 'users', ask: 'none', group: 'open', act: null },
  markRead: { label: 'Mark as read', working: 'Saving', done: 'Read', icon: 'check', ask: 'none', group: 'edit', act: null, undo: true },
  markAllRead: { label: 'Mark all as read', working: 'Saving', done: 'Read', icon: 'checkCheck', ask: 'none', group: 'edit', act: null, undo: true },
  savePrefs: { label: 'Save', working: 'Saving', done: 'Saved', icon: 'check', ask: 'none', group: 'edit', act: null },
  reportFlaw: { label: "Something's off", working: 'Sending', done: 'Sent', icon: 'flag', ask: 'none', group: 'share', act: 'flaw.report' },
  attachFile: { label: 'Attach a file', working: 'Uploading', done: 'Attached', icon: 'paperclip', ask: 'none', group: 'edit', act: 'file.attach' },
  approveApplicant: { label: 'Approve', working: 'Approving', done: 'Approved', icon: 'circleCheck', ask: 'routine', group: 'state', act: 'participant.decide', asked: 'Submit the applicant', key: 'a' },
  declineApplicant: { label: 'Decline warmly', working: 'Saving', done: 'Declined', icon: 'circleMinus', ask: 'routine', group: 'state', act: 'participant.decide', asked: 'Submit the decline', key: 'r' },
  reportNoShow: { label: 'Report a no-show', working: 'Sending', done: 'Reported', icon: 'userX', ask: 'routine', group: 'share', act: 'visit.report_noshow' },
  approvePiece: { label: 'Approve', working: 'Sending', done: 'Approved', icon: 'circleCheck', ask: 'none', group: 'state', act: 'review.answer', key: 'a', undo: true },
  approvePieces: { label: 'Approve these', working: 'Sending', done: 'Approved', icon: 'checkCheck', ask: 'routine', group: 'state', act: 'review.answer', undo: true },
  requestChanges: { label: 'Request changes', working: 'Sending', done: 'Changes asked', icon: 'pencilLine', ask: 'none', group: 'state', act: 'review.answer', key: 'c', undo: true },
  confirmProof: { label: 'Looks right', working: 'Sending', done: 'Confirmed', icon: 'badgeCheck', ask: 'none', group: 'state', act: 'review.answer', key: 'a', undo: true },
  talkToUs: { label: 'Talk to us', working: 'Sending', done: 'Sent', icon: 'messageCircle', ask: 'none', group: 'state', act: 'review.talk' },
  flagProblem: { label: 'Flag a problem', working: 'Sending', done: 'Flagged', icon: 'flag', ask: 'none', group: 'danger', act: 'review.talk', key: 'c' },
  continueBrief: { label: 'Continue', working: 'Opening', done: 'Opened', icon: 'filePen', ask: 'none', group: 'open', act: 'brief.write' },
  saveBrief: { label: 'Save', working: 'Saving', done: 'Saved', icon: 'check', ask: 'none', group: 'edit', act: 'brief.write' },
  sendBrief: { label: 'Send brief to Following', working: 'Sending', done: 'Sent', icon: 'send', ask: 'routine', group: 'share', act: 'brief.write' },
  withdrawBrief: { label: 'Withdraw', working: 'Withdrawing', done: 'Withdrawn', icon: 'undo2', ask: 'destructive', group: 'danger', act: 'brief.write' },
} as const satisfies Record<string, Verb>
