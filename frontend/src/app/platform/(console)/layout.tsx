import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { ConsoleRoot } from '@/platform/shell/console-root'

/** The team's pages can be put on a home screen. No page of a client or of the public links this. */
export const metadata: Metadata = {
  manifest: '/platform/manifest.webmanifest',
  icons: { apple: '/platform/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Following', statusBarStyle: 'default' },
}
export default function ConsoleLayout({ children }: { children: ReactNode }) { return <ConsoleRoot>{children}</ConsoleRoot> }
