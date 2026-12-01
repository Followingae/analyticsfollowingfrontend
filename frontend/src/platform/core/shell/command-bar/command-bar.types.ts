import type { Ports } from '@/platform/data/ports'
import type { IconKey } from '@/platform/icons/map'
import type { EntityRef } from '@/platform/lib/entity'
import type { Command } from '@/platform/shell/modules'

/** Ctrl+K: go anywhere, find any record a person may open, do anything a role may do. Its frame is mounted with the shell so it opens at once and
 *  its body is loaded on first use. Typing is urgent, the list is deferred, the server is asked 150 ms after the last key and the search before it
 *  is dropped. ">" narrows to actions, "@" to people, "#" to records. Tab on a record lists what can be done with it. An action that asks first
 *  goes through the confirm. Places still work without a connection. */
export interface CommandBarProps {
  open: boolean
  onClose: () => void
  /** The record the page is about: what can be done with it is listed first. */
  at: EntityRef | null
  /** ports.search. */
  find: Ports['search']
  /** The person's last eight, newest first. */
  recent: readonly EntityRef[]
  /** What can be done, as the collected commands of the kinds say it. One the server would refuse is not among them. */
  commands: readonly Command[]
  /** Every screen the person may open, with its old names as search words. */
  places: readonly { id: string; label: string; href: string; icon: IconKey; words?: readonly string[] }[]
  /** A place or a record was chosen. newTab: Ctrl was held. */
  onGo: (href: string, newTab: boolean) => void
}
