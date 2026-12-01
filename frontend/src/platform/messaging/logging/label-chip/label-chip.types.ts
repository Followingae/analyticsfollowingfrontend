/** One of the team's shared labels, as it stands on an entry. urgent: it interrupts quiet hours. retired: it stays where it is and is put on nothing new. */
export interface LogLabel { id: string; name: string; urgent: boolean; retired: boolean }
/** A label as a small chip: the word with its hash. Labels are words and no paint: none has a colour. One that interrupts quiet hours carries a
 *  small dot before the hash. A retired one stands quiet and says since when. */
export interface LabelChipProps {
  label: LogLabel
  /** What it means, for its tooltip. The same words stand in the picker and in the manager. */
  meaning?: string | null
  /** inline: in a row. header: over a group. */
  form?: 'inline' | 'header'
  /** Given: a press filters the list by it, with Alt held it is added to the filter. */
  onPress?: (add: boolean) => void
  /** Given: it carries a way to take it out. */
  onRemove?: () => void
  /** A retired one: since when. */
  retiredAt?: string | null
}
/** The labels of an entry on one line: so many, then "+1". None: not drawn. */
export interface LabelChipsProps { labels: readonly LogLabel[]; show?: number; onPress?: (label: LogLabel, add: boolean) => void }
