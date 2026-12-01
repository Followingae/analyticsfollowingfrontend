/** Where the app stands on this device. browser: the browser itself can install it. steps: an iPhone, where a person does it by hand. installed and
 *  unsupported: nothing is drawn. */
export type InstallState = 'browser' | 'steps' | 'installed' | 'unsupported'
/** Puts the app on the home screen: a card at the foot of Today, never a pop-up, with what it brings in one line, Add and Not now. Where the browser can
 *  it is asked by Add and by nothing else. On an iPhone Add opens three steps, each with one line and a drawing of the real control, and "I've done
 *  it". Everything works without it. The team's alone: a client is never asked. */
export interface InstallPromptProps {
  state: InstallState
  /** browser: asks the browser. Answers whether the person agreed. */
  onInstall: () => Promise<boolean>
  onNotNow: () => void
  /** steps: the sheet with the three steps is open. */
  steps?: boolean
  onSteps?: (open: boolean) => void
  /** steps: the person says it is done. */
  onDone?: () => void
}
