import { Stub } from '@/platform/core/feedback/stub'
import type { AppShellProps } from './app-shell.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function AppShell({ children }: AppShellProps) {
  return <Stub name="AppShell" size="page" parts={['sidebar', 'top bar', 'banner', 'page', 'phone bar']}>{children}</Stub>
}
