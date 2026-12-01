/** "9 of 12" as a small bar and a fraction. Zero is a fact and is drawn. An unknown maximum is not. Over the maximum it turns to the bad tone. */
export interface MiniBarProps {
  value: number
  /** null: not known, nothing is drawn. */
  max: number | null
  /** 64 in a row, 96 in a tile, fluid in a panel. */
  width?: 64 | 96 | 'fluid'
  /** A target on the track, drawn as a 2px ink line. */
  mark?: number
  /** The fraction beside it: "9/12". */
  fraction?: boolean
  /** One pill per unit, for a maximum of twelve or fewer. */
  units?: boolean
  /** What is counted: "booked" reads "9 of 12 booked". */
  label: string
}
