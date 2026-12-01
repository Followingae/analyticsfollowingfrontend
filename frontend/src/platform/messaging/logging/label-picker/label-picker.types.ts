import type { Allowed } from '@/platform/access/viewer'
import type { ReadDef } from '@/platform/data/query'
import type { LogLabel } from '@/platform/messaging/logging/label-chip'
import type { LabelList } from '@/platform/messaging/logging/label-manager'

/** The labels of an entry, chosen from the shared list in the order leadership gave it: a checkbox, the chip and what it means. Three at most:
 *  then the others say so and cannot be ticked. A word that is not on the list is not a label: whoever may add one is offered to, everybody else
 *  reads who can. Retired ones are not offered. Nothing ever picks a label for a person. On a phone it is a sheet from the bottom. */
export interface LabelPickerProps {
  /** Its accessible name: "Labels". */
  label: string
  value: readonly LogLabel[]
  labels: ReadDef<LabelList>
  onChange: (labels: readonly LogLabel[]) => void
  /** field: in a form. chip: on an entry, where a change is saved at once. */
  form?: 'field' | 'chip'
  /** Given, for whoever may: adds the word that was typed to the shared list. */
  onAdd?: (name: string) => void
  /** Given, for whoever may: where the list is managed. */
  manageHref?: string | null
  row?: Allowed | null
  working?: string | false
  error?: string | null
}
