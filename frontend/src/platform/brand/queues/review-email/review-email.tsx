import type { ReviewEmailProps } from './review-email.types'

/* Not built yet: the subject and the headline alone. Its wave replaces this file and gives it the server's markup. */
export function ReviewEmail({ email, children }: ReviewEmailProps) {
  const line = `${email.count} ${email.count === 1 ? 'piece' : 'pieces'} ready for your review`
  return <>{children({ subject: email.campaign === null ? line : `${line}, ${email.campaign}`, html: `<p>${line}</p>` })}</>
}
