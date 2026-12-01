/** An email as its reader gets it: who it is from, who it goes to, its subject and its own HTML. Nothing in it is run. */
export interface MailFrameProps {
  subject: string
  from: string
  to: readonly string[]
  /** The body as the server made it. Drawn in a frame of its own, so its styles and ours never meet. */
  html: string
  /** tall is a letter, wide a short notice. */
  form?: 'tall' | 'wide'
}
