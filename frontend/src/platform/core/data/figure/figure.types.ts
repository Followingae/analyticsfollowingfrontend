/** The figure steps: xl the one hero of a screen, l a tile, m inside panels and sheets, s in rows and cells. */
export type FigureSize = 'xl' | 'l' | 'm' | 's'
/** count: in full under 10,000, then 12.5K, 128K, 1.68M. exact: always in full. percent: a share from 0 to 100, one decimal under 10.
 *  engagement: always one decimal. duration: seconds, said as 3d, 5h, 12m. The rules are lib/format.pure's and no screen can vary them. */
export type FigureFormat = 'count' | 'exact' | 'percent' | 'engagement' | 'duration'
/** A change is never shown without what it is measured against. Up is not good by itself: goodWhen decides the tone. */
export interface FigureChange {
  /** In percent: 12 reads "+12%". */
  by: number
  /** "since October". */
  since: string
  goodWhen: 'up' | 'down'
}
export interface FigureProps {
  /** null: not known. Never 0 for a measurement that failed. */
  value: number | null
  /** What is not known, in words: "Followers not measured". In a cell it is the name of the Dash that is drawn. In a tile nothing is drawn. */
  unknown: string
  format?: FigureFormat
  size?: FigureSize
  /** A word after the number at the baseline: "posts". Percent signs and K and M come with the format. */
  unit?: string
  change?: FigureChange
  /** cell: a table cell or a fact, where an unknown value is a Dash. tile: a tile, a strip or a card, where it is not drawn. */
  where?: 'cell' | 'tile'
  /** Over a photograph: the photo ink with its shadow. */
  onPhoto?: boolean
  /** The digits roll when the value changes. Steps xl, l and m only: a table never rolls. */
  roll?: boolean
}
export interface FigureSkeletonProps { size?: FigureSize }
