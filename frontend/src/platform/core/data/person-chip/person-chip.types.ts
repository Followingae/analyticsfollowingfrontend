import type { EntityRef } from '@/platform/lib/entity'
import type { Owner } from '@/platform/state/define'

/** Who holds something: a person, or the role that owns the step where nobody was named. Roles, never titles of ours. */
export interface PersonChipProps {
  /** null: nobody yet. */
  person: EntityRef | null
  /** The role that holds it where no person is named: its words come from the owner labels. */
  owner?: Owner
  /** plain: a face and a name. sentence: "Talent has it", "Waiting on the client". avatar: the face alone, the name in its tooltip. */
  form?: 'plain' | 'sentence' | 'avatar'
  /** sentence: how the sentence reads. */
  mode?: 'owner' | 'waiting'
  /** Away until then, and who covers. */
  away?: { until: string; cover: EntityRef | null } | null
  onDuty?: boolean
  /** Given: the chip opens the people who may hold this step, whoever is on duty first. Left out: it cannot be given to anybody here. */
  onAssign?: (personId: string) => void
  /** The pressed label while a new owner is saved. */
  working?: string | false
}
