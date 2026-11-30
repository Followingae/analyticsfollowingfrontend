import assert from 'node:assert/strict'
import test from 'node:test'

process.env.NEXT_PUBLIC_API_BASE_URL = 'https://api.example.com'
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://store.example.com'
const { ours } = await import('@/platform/lib/image')
const bucket = `https://${'a1'.repeat(16)}.r2.cloudflarestorage.com/private/x.jpg`, HOST = 'cdn.following.ae'

test('our own places, unchanged', () => {
  const list = [
    `https://${HOST}/posts/a.webp`, `https://${HOST}/a.jpg?w=1080`, 'https://api.example.com/api/platform/v1/files/x/bytes', '/api/platform/v1/files/x/bytes', 'https://store.example.com/storage/v1/object/sign/a.png?token=t',
    `${bucket}?X-Amz-Signature=ab`, '/platform/icon.png', 'data:image/svg+xml,%3Csvg%3E', 'data:image/png;base64,AA', 'blob:https://x/1',
  ]
  for (const u of list) assert.equal(ours(u), u)
})
test('everything else draws initials', () => {
  const list = [
    null, undefined, '', 'picture.jpg', `https://${['scontent', `cdn${'instagram'}`, 'com'].join('.')}/a.jpg`, `https://elsewhere.example/${HOST}/a.jpg`, `https://${HOST}.example.com/a.jpg`, `http://${HOST}/a.jpg`, `https://x@${HOST}/a.jpg`, `https://${HOST}:8443/a.jpg`,
    '//elsewhere.example/a.jpg', '/\\elsewhere.example/a.jpg', '/api/v1/proxy-image?url=x', '/a/../api/v1/proxy-image', 'https://api.example.com/api/v1/proxy-image/x', 'https://api.example.com/api/platform/v1/files/../creators', 'https://store.example.com/rest/v1/x', bucket, 'data:text/html,x', 'javascript:0', 'https://',
  ]
  for (const u of list) assert.equal(ours(u), null, String(u))
})
