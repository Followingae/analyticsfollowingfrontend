import { defineStates } from '../define'

/** a shared link; "expires in" is the late overlay */
export const shareLink = defineStates({
  entity: 'share_link',
  order: ['active', 'expired', 'revoked'],
  states: {
    active: { label: 'Active', tone: 'good', icon: 'link', owner: ['client'], next: 'extendLink', moves: { revoked: 'revokeLink' } },
    expired: { label: 'Expired', tone: 'neutral', icon: 'hourglass', owner: ['account'], next: 'extendLink', moves: { active: 'extendLink' }, end: true },
    revoked: { label: 'Revoked', tone: 'neutral', icon: 'undo2', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { active: 'active', expired: 'expired', revoked: 'revoked' },
})
