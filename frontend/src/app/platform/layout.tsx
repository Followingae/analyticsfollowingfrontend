import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

export const metadata: Metadata = { title: { default: 'Following', template: '%s | Following' }, robots: { index: false, follow: false } }
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 5, viewportFit: 'cover' }
/** Nothing under this folder exists unless the app was built with the master value: every page answers 404, cookie or not. */
export default function PlatformLayout({ children }: { children: ReactNode }) {
  if (process.env.NEXT_PUBLIC_PLATFORM !== '1') notFound()
  return children
}
