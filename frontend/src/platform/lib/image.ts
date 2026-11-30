/* Pictures and files are drawn from our own places only. Every other address is somebody else's and is never put into an element. */
const CDN = 'cdn.following.ae', FILES = '/api/platform/v1/files/', HERE = 'https://here.invalid'
const read = (v: string, base?: string): URL | null => { try { return new URL(v, base) } catch { return null } }
const API = read(process.env.NEXT_PUBLIC_API_BASE_URL ?? '')?.origin ?? null, STORE = read(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '')?.origin ?? null
/** A signed address of the private bucket. Without its signature nothing is behind it. */
const signed = (u: URL): boolean => /^[0-9a-f]{32}\.r2\.cloudflarestorage\.com$/.test(u.hostname) && u.searchParams.has('X-Amz-Signature')
/** The address when the picture or file is ours: our image store, our storage, the private file route, a file of this site, or bytes this page already holds. Anything else is null, and the initials are drawn. */
export function ours(url: string | null | undefined): string | null {
  if (!url) return null
  if (/^data:image\/(?:avif|gif|jpeg|png|svg\+xml|webp)[;,]/i.test(url) || url.startsWith('blob:')) return url
  const u = read(url, HERE)
  if (u === null) return null
  if (u.origin === HERE) return url.startsWith('/') && (!u.pathname.startsWith('/api/') || u.pathname.startsWith(FILES)) ? url : null
  if (u.origin === API && u.pathname.startsWith(FILES)) return url
  if (u.protocol !== 'https:' || u.username !== '' || u.port !== '') return null
  return u.hostname === CDN || signed(u) || (u.origin === STORE && u.pathname.startsWith('/storage/v1/')) ? url : null
}
