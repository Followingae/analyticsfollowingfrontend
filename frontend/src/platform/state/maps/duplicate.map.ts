import { defineStates } from '../define'

/** creator_suspects: two people who may be one */
export const duplicate = defineStates({
  entity: 'duplicate',
  order: ['open', 'joined', 'apart'],
  states: {
    open: { label: 'To decide', tone: 'info', icon: 'merge', owner: ['talent'], next: 'joinCreators', moves: { joined: 'joinCreators', apart: 'keepApart' } },
    joined: { label: 'Joined', tone: 'good', icon: 'merge', owner: ['nobody'], next: null, moves: { open: 'separateCreators' }, end: true },
    apart: { label: 'Two people', tone: 'neutral', icon: 'split', owner: ['nobody'], next: null, moves: {  }, end: true },
  },
  from: { open: 'open', joined: 'joined', apart: 'apart', merged: 'joined', different: 'apart' },
})
