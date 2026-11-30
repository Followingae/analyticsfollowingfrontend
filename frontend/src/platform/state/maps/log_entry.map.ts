import { defineStates } from '../define'

/** new table; work_requests.status for the entries carried over. Notes and Decisions carry no status */
export const logEntry = defineStates({
  entity: 'log_entry',
  order: ['open', 'in_progress', 'waiting_on_client', 'done', 'wont_do'],
  states: {
    open: { label: 'Open', tone: 'info', icon: 'circleDot', owner: ['entry_owner'], next: 'start', moves: { in_progress: 'start', waiting_on_client: 'waitOnClient', done: 'markDone', wont_do: 'wontDo' } },
    in_progress: { label: 'In progress', tone: 'info', icon: 'loader', owner: ['entry_owner'], next: 'markDone', moves: { open: 'reopen', waiting_on_client: 'waitOnClient', done: 'markDone', wont_do: 'wontDo' } },
    waiting_on_client: { label: 'Waiting on client', tone: 'neutral', icon: 'hourglass', owner: ['client', 'entry_owner'], next: 'markDone', moves: { open: 'reopen', in_progress: 'start', done: 'markDone', wont_do: 'wontDo' } },
    done: { label: 'Done', tone: 'good', icon: 'circleCheck', owner: ['account'], next: 'tellClient', moves: { open: 'reopen' }, end: true },
    wont_do: { label: "Won't do", tone: 'neutral', icon: 'circleSlash', owner: ['nobody'], next: null, moves: { open: 'reopen' }, end: true },
  },
  from: { open: 'open', in_progress: 'in_progress', waiting_on_client: 'waiting_on_client', done: 'done', wont_do: 'wont_do', doing: 'in_progress', dropped: 'wont_do' },
})
