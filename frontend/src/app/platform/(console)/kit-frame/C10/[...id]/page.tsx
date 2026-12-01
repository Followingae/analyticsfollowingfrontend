'use client'
import dynamic from 'next/dynamic'
import { notFound } from 'next/navigation'

/** Written by gen.mjs. The Kit's frame of one owner: one route each, so a file that does not compile takes one frame down and not the Kit.
 *  It answers only in a build that asked for the Kit. Never edited by hand. */
const Kit = process.env.NEXT_PUBLIC_PLATFORM_KIT === '1'
  ? dynamic(async () => {
    const [{ KitRoute }, { STORIES }] = await Promise.all([import('@/platform/kit/stage/route'), import('@/platform/generated/frames/C10')])
    return function Frame() { return <KitRoute stories={STORIES} /> }
  }, { ssr: false })
  : null
export default function Page() {
  if (Kit === null) notFound()
  return <Kit />
}
