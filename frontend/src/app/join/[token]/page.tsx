import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import RatesPage from './RatesPage'

/** /join/{token}: where "Send my rates" in the creator email lands. The token says who they are,
 *  so the page is kept out of search and its preview says nothing about them. */
export const metadata: Metadata = {
  title: 'Send your rates | Following',
  description: 'Paid shoots, collabs and UGC in the UAE.',
  robots: { index: false, follow: false, nocache: true },
}
export const viewport: Viewport = { themeColor: '#3c6489', width: 'device-width', initialScale: 1, viewportFit: 'cover' }
export const dynamic = 'force-dynamic'

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'] })

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <div className={jakarta.className}><RatesPage token={token} /></div>
}
