import type { ReactNode } from 'react'
import type { Allowed } from '@/platform/access/viewer'
import type { Column, DataTableProps, RowBase } from '@/platform/core/lists/data-table'
import type { FilterDef, ListState, Preset, ViewDef } from '@/platform/core/lists/list-state'
import type { Many, Press, Presses } from '@/platform/data/act'
import type { List, Read } from '@/platform/data/query'
import type { IconKey } from '@/platform/icons/map'
import type { EntityRef } from '@/platform/lib/entity'
import type { StateMap } from '@/platform/state/define'
import type { VerbId } from '@/platform/state/verb'

/* What a screen gives a template. Regions, widths, sticking, skeletons, failed and clear drawing, phone layout and keys are the template's. */
/** An action is declared, never drawn: the template asks offers() and leaves the place empty when nothing is granted. press: what it shows while it runs or after it failed. */
export interface PageAction { verb: VerbId; run: () => void; row?: Allowed; /** Replaces the verb's own label: "New deal". */ label?: string; press?: Press | null }
export interface PageHead { title: string; line?: string; count?: number | null; primary?: PageAction; secondary?: PageAction; more?: readonly PageAction[]; /** A key of ports.why: the (i) and its Guide section. */ why?: string }
/** A count, never money on Home and the wall: format has no money there. */
export interface Tile { id: string; label: string; value: number | null; unknown: string; format?: 'count' | 'percent' | 'duration'; change?: { by: number; since: string; goodWhen: 'up' | 'down' }; series?: readonly number[]; href?: string; press?: () => void; on?: boolean }
export interface MoneyTile extends Omit<Tile, 'value' | 'format'> { cents: number | null; side: 'cost' | 'sell' | 'margin' | 'payout' | 'own' }
/** id is the address segment where tabs are in the path: every one of them is an address of the area file. */
export interface TabDef { id: string; label: string; count?: number | null; /** false: not theirs, so not drawn. */ shown: boolean; body: () => ReactNode; /** No rail beside it. */ full?: true }
export interface Fact { label: string; value: ReactNode }
/** The one calm line of a queue. The template draws it, and only after a read that succeeded, unfiltered, on a view marked queue. */
export interface Clear { line: string; next?: string }
export interface GroupDef<R> { id: string; label: string; face?: ReactNode; rows: readonly R[]; batch?: PageAction }
/** What a press on one row needs: which verb, on which row, with the reason where the verb has one. Several rows are onBulk, and never a loop. */
interface RowActs<R> { onVerb: (verb: VerbId, row: R, note: string | null) => void; presses?: Presses }
interface Listed { screen: string; state: ListState; views?: readonly ViewDef[]; presets?: readonly Preset[]; filters: readonly FilterDef[]; search?: { label: string } }

export interface HomeProps {
  /** The h1. greeting draws it. */ title: string; greeting: ReactNode; primary?: PageAction; catchUp?: ReactNode; live?: ReactNode
  waiting: Read<readonly { id: string; node: ReactNode }[]>; clear: Clear
  /** At most four. A door each. */ tiles: Read<readonly Tile[]>
  work: Read<readonly { id: string; label: string; node: ReactNode }[]>; watch?: Read<ReactNode>; agenda?: Read<readonly AgendaItem[]>
  doors?: readonly { href: string; label: string; icon: IconKey; count?: number | null }[]
}
export interface AgendaItem { ref: EntityRef; starts: string; ends: string | null; icon: IconKey; people?: readonly EntityRef[] }
export interface IndexProps<R extends RowBase> extends PageHead, Listed {
  views: readonly ViewDef[]; strip?: readonly (Tile | MoneyTile)[]; /** Beside the tiles: one compact thing that belongs to them all, such as the soonest due. */ beside?: ReactNode; chart?: ReactNode; /** Between the views and the rows: what is expected and is no row yet. */ ahead?: ReactNode; /** Above everything: the header of the record this list belongs to. */ cover?: ReactNode
  list: List<R>
  table: Omit<DataTableProps<R>, 'list' | 'sorts' | 'onSorts' | 'columnsState' | 'onColumns' | 'filtered' | 'onClearFilters' | 'onOpen' | 'selection'> & { bulk?: { verbs: readonly VerbId[]; summary?: (rows: readonly R[]) => ReactNode }; /** Tiles only, no table and no switch between them. */ tilesOnly?: true }
  /** What ?id= opens. Left out: the row opens its own page. */ sheet?: (id: string, row: R | undefined) => ReactNode
  clear?: Clear
}
export interface RecordProps<S extends string> {
  entity: EntityRef; read: Read<unknown>; mark: ReactNode; map: StateMap<S>; state: string | null; late?: boolean; row?: Allowed
  facts: readonly Fact[]; /** Left out: the map's own next action. null: none now. */ next?: PageAction | null; secondary?: PageAction; more?: readonly PageAction[]; stages?: ReactNode; cover?: ReactNode
  /** A move of the map chosen from the chip's menu (to), or the map's next action (to is null). The menu lists targets, so two of one verb can be told apart. */
  onVerb: (verb: VerbId, to: S | null) => void; press?: Press | null
  /** A header of its own (CreatorHero, CampaignHeader). The template then draws no mark, facts or title except the hidden h1, and hands over the chip and the actions it made. */
  hero?: (p: { compact: boolean; chip: ReactNode; next: ReactNode; more: ReactNode }) => ReactNode
  tabs: readonly TabDef[]; /** Tabs in the path (campaigns) or in ?tab= (everything else). */ tabsIn: 'path' | 'query'
  rail?: { facts?: readonly Fact[]; people?: ReactNode; thread?: ReactNode }; back: { label: string; href: string }
}
export interface LaneBoard<R extends RowBase, S extends string> {
  map: StateMap<S>; lanes: readonly { state: NoInfer<S>; read: Read<readonly R[]>; total?: ReactNode }[]
  stateOf: (row: R) => NoInfer<S>; name: (row: R) => string; card: (row: R, p: { dragging: boolean; focused: boolean }) => ReactNode; href: (row: R) => string; onOpen: (row: R) => void
  /** Called only for a move the map has and the server grants, with the verb that makes it, so a drag onto Paid asks like the button does. The card stays until the answer. */
  onMove: (row: R, to: NoInfer<S>, verb: VerbId) => void; presses?: Presses
  swim?: { by: (row: R) => string; label: (key: string) => ReactNode }; sheet?: (id: string) => ReactNode; columns?: never
}
/** Columns that are not states: each is its own form or list (ScoutOutreach). No drag, no lanes. */
export interface ColumnBoard { columns: readonly { id: string; label: string; count?: number | null; body: ReactNode }[]; map?: never }
export type BoardProps<R extends RowBase, S extends string> = PageHead & Listed & { above?: ReactNode } & (LaneBoard<R, S> | ColumnBoard)
export interface DecideProps<R extends RowBase> extends PageHead, Listed, RowActs<R> {
  groups: Read<readonly GroupDef<R>[]>; item: (row: R, p: { selected: boolean }) => ReactNode; card: (row: R) => ReactNode; media?: (row: R) => ReactNode
  /** In order: yes, back, no. A verb the server does not grant is not drawn and its key does nothing. */ verbs: (row: R) => readonly VerbId[]; href: (row: R) => string
  /** The field under the card, for a verb with a reason. The template owns it, focuses it and hands its text to onVerb. null: this verb goes at once. Left out: the verb's own why. */
  note?: (row: R, verb: VerbId) => { label: string; required: boolean } | null
  /** Rows a person may choose with x, for the actions of a bar. Left out: one at a time. */ bulk?: { verbs: readonly VerbId[]; may: (row: R) => boolean; onBulk: (verb: VerbId, what: Many) => void }
  /** Kinds a thumb may approve by swiping. */ swipe?: (row: R) => boolean; checkedAt: string | null; clear: Clear
}
export interface ChaseProps<R extends RowBase> extends PageHead, Listed, RowActs<R> {
  blockers: readonly Tile[]; groups: Read<readonly GroupDef<R>[]>
  row: (row: R, p: { focused: boolean }) => ReactNode; /** Exactly one per row, or none when it waits on somebody else. */ next: (row: R) => VerbId | null; menu?: readonly VerbId[]; href: (row: R) => string; sheet?: (id: string) => ReactNode; clear: Clear
}
/** title: the h1, for screen readers only. */
export interface InboxProps { title: string; mode: 'conversation' | 'triage'; rail: ReactNode; list?: ReactNode; conversation: ReactNode; context?: ReactNode; pane: 'rail' | 'list' | 'conversation' | 'context'; onPane: (p: InboxProps['pane']) => void; clear: Clear }
export interface CalendarEvent extends Allowed { ref: EntityRef; title: string; starts: string; ends: string | null; allDay: boolean; tone: 'neutral' | 'info' | 'good' | 'warn' | 'bad'; icon: IconKey; people?: readonly EntityRef[]; movable: boolean; clashes: boolean }
export interface CalendarProps { title: string; view: 'day' | 'week' | 'month' | 'agenda'; day: string; events: Read<readonly CalendarEvent[]>; state: ListState; filters: readonly FilterDef[]; peek: (e: CalendarEvent) => ReactNode; create?: PageAction; onMove?: (e: CalendarEvent, starts: string) => void; onView: (view: CalendarProps['view'], day: string) => void; embedded?: true }
export interface CreateProps { title: string; steps: readonly { id: string; label: string; value?: string; bad?: boolean; body: () => ReactNode }[]; at: string; onStep: (id: string) => void; summary?: ReactNode; savedAt: string | null; dirty: number; create: PageAction; leave: string; /** The same form edits: every step open as a section. */ editing?: true }
export interface WorkspaceProps<S extends string> { head: Pick<RecordProps<S>, 'entity' | 'mark' | 'map' | 'state' | 'row' | 'next' | 'secondary' | 'more' | 'onVerb' | 'press' | 'back' | 'read'>; stages: readonly { id: string; label: string; href: string; on: boolean }[]; picker: ReactNode; canvas: ReactNode; totals: ReactNode; savedAt: string | null }
/** A room takes the window: no shell, its own bar, one thing at a time. The brand's Reviewer and the brief. */
export interface RoomProps { title: string; close: { label: string; href: string; /** Asked before leaving. */ dirty?: boolean }; bar: { left?: ReactNode; centre?: ReactNode; right?: ReactNode }; stage: ReactNode; /** A column of 400, a drawer under 80rem, a bottom sheet on a phone. */ side?: ReactNode; sideLabel?: string; foot?: ReactNode; /** Replaces the whole of it under 48rem. */ phone?: ReactNode }
export interface ReportProps extends PageHead { period?: { value: string; options: readonly { value: string; label: string }[]; compare: boolean; set: (value: string, compare: boolean) => void }; strip: readonly (Tile | MoneyTile)[]; main: Read<ReactNode>; side?: Read<ReactNode>; table?: ReactNode; /** Office screens: no chrome, NoMoney around everything, and MoneyTile is refused. */ wall?: boolean }
export interface SettingsProps extends PageHead { sections: readonly { id: string; label: string; affects?: string; body: () => ReactNode }[]; at: string; onSection: (id: string) => void; affects?: { who: ReactNode; what: ReactNode; last: { by: string; at: string } | null }; history?: ReactNode; form: { dirty: number; errors: number; saving: boolean; save: () => void; discard: () => void } | null }
export interface DocumentProps { title: string; contents: readonly { id: string; label: string; href: string; depth: 1 | 2; on: boolean }[]; body: ReactNode; onThisPage: readonly { id: string; label: string }[]; search?: ReactNode }
export type AnyColumn = Column<RowBase>
