import type { ComponentType } from 'react'
import type { Viewer } from '@/platform/access/viewer'
import type { PeekData } from '@/platform/data/ports'
import type { IconKey } from '@/platform/icons/map'
import type { EntityRef, Kind } from '@/platform/lib/entity'

/** What a *.sheet.tsx exports by default. id: from the address (?open=kind:id) or null. Its props come from ports.sheet(name, props) and are all optional, because a link has none. */
export interface SheetModule<P extends object = object> { title: string; width: 's' | 'm' | 'l' | 'wide'; Body: ComponentType<Partial<P> & { id: string | null; close: () => void }> }
/** What a *.peek.tsx exports by default: what the kind shows in the peek beyond mark, name, chip and four facts. */
export interface PeekModule { Body: ComponentType<{ data: PeekData; close: () => void }> }
/** What a *.commands.ts exports by default: what the command bar offers at a record, or anywhere when at is null. Plain data; run goes through ports or an act given to it. */
export interface Command { id: string; label: string; icon: IconKey; words?: readonly string[]; keys?: string; run: () => void }
export type CommandModule = (at: EntityRef | null, viewer: Viewer, go: { to: (href: string) => void; sheet: (name: string, props?: Readonly<Record<string, unknown>>) => void }) => readonly Command[]
type Lazy<T> = () => Promise<{ default: T }>
/** The generated maps, as FpRoot takes them. The file name is the key: booking.sheet.tsx answers ?open=booking:id, add-to-list.sheet.tsx opens by its name only. */
export interface Modules { sheets: Readonly<Record<string, Lazy<SheetModule>>>; peeks: Readonly<Partial<Record<Kind, Lazy<PeekModule>>>>; commands: Readonly<Record<string, Lazy<CommandModule>>> }
/** Brand and public roots have none: nothing of the team can be opened there. */
export const NO_MODULES: Modules = { sheets: {}, peeks: {}, commands: {} }
