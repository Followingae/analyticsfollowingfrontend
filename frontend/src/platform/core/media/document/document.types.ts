/** The only frame: a private file of ours (a PDF, a brief) or the HTML of an email, drawn apart from our page. Nothing in it runs. */
export type DocumentProps = {
  /** What it is, for a screen reader: "Agreement of Sara Haddad". */
  title: string
  /** page: a sheet of paper. wide: a short notice. fill: as high as its box. */
  form?: 'page' | 'wide' | 'fill'
} & (
  /** A five-minute address of ours. Never kept. */
  | { src: string | null; html?: never }
  /** An email's own HTML, as the server made it. */
  | { html: string | null; src?: never })
