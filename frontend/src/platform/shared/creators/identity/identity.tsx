import { Stub } from '@/platform/core/feedback/stub'
import type { IdentityProps } from './identity.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Identity(_props: IdentityProps) {
  return <Stub name="Identity" size="row-2" parts={['name', 'handle', 'after', 'accounts']} />
}
