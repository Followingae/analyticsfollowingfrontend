/** The steps of a create flow. A step that is done can be gone back to without losing what came after it. One that was not reached yet cannot
 *  be pressed. The step that is open is ink with its number, the ones behind it good, one with something wrong in it bad. */
export interface StepperProps {
  /** For a screen reader: "Steps of the new campaign". */
  label: string
  steps: readonly { id: string; label: string; /** What was chosen in it, under its label: "Brand Co". */ value?: string; /** Something in it is wrong. */ bad?: boolean }[]
  /** The id of the step that is open. */
  at: string
  /** The id of the furthest step that was reached. Left out: the one that is open. */
  reached?: string
  onStep: (id: string) => void
  /** row: in the top bar. column: beside the form, with the values. count: "Step 2 of 4" and a bar, on a phone. */
  form?: 'row' | 'column' | 'count'
}
