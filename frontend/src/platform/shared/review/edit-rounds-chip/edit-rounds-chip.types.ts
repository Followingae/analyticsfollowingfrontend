/** How many edits are left on a piece: one small dot per round allowed, filled for the ones left, then a phrase. With none left it reads
 *  "Edits used". A change the team wrote down for the client counts as a round like any other. allowed null: not known, nothing is drawn. */
export interface EditRoundsChipProps {
  allowed: number | null
  used: number
  /** Rounds the team gave back, said in a caption. */
  givenBack?: number
  /** chip: dots and a phrase. caption: words alone, beside the decision: "Uses 1 of 2 edits". */
  form?: 'chip' | 'caption'
}
