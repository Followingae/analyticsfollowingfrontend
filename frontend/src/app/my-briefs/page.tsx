import { redirect } from 'next/navigation'

/** /my-briefs is now /briefs: one page for a brand's briefs (board, AI drafting, the form). */
export default async function MyBriefsPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const q = await searchParams
  redirect(q.new === '1' ? '/briefs?new=1' : '/briefs')
}
