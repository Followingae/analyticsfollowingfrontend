import assert from 'node:assert/strict'
import test from 'node:test'

process.env.NEXT_PUBLIC_API_BASE_URL = 'https://api.example.com'
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://store.example.com'
const { lettersOf, setOf } = await import('@/platform/primitives/store-image/store-image.pure')
const HOST = 'cdn.following.ae'

test('a person has two letters, an organisation one, a plain picture none', () => {
  assert.equal(lettersOf('Sara Haddad', 'person'), 'SH')
  assert.equal(lettersOf('sara', 'person'), 'S')
  assert.equal(lettersOf('Omar bin Khalil', 'person'), 'OK')
  assert.equal(lettersOf('Brand Co', 'organisation'), 'B')
  assert.equal(lettersOf('Summer Launch', 'organisation'), 'S')
  assert.equal(lettersOf('Sara Haddad', 'plain'), '')
})
test('an Arabic name gives its first letter alone, whoever it is', () => {
  const name = 'نورة سعيد'
  assert.equal(lettersOf(name, 'person'), 'ن')
  assert.equal(lettersOf(name, 'organisation'), 'ن')
})
test('without a name there is nothing to draw', () => {
  assert.equal(lettersOf(null, 'person'), '')
  assert.equal(lettersOf(undefined, 'organisation'), '')
  assert.equal(lettersOf('', 'person'), '')
  assert.equal(lettersOf('   ', 'person'), '')
  assert.equal(lettersOf('@', 'person'), '')
})
test('the other widths are ours only, narrowest first, each width once', () => {
  assert.equal(setOf([{ src: `https://${HOST}/a-1080.webp`, width: 1080 }, { src: `https://${HOST}/a-540.webp`, width: 540 }]), `https://${HOST}/a-540.webp 540w, https://${HOST}/a-1080.webp 1080w`)
  assert.equal(setOf([{ src: `https://${HOST}/a.webp`, width: 540 }, { src: 'https://example.com/a.webp', width: 1080 }]), `https://${HOST}/a.webp 540w`)
  assert.equal(setOf([{ src: `https://${HOST}/a.webp`, width: 540 }, { src: `https://${HOST}/b.webp`, width: 540 }]), `https://${HOST}/a.webp 540w`)
  assert.equal(setOf([{ src: '/platform/icon.png', width: 192 }]), '/platform/icon.png 192w')
})
test('nothing of ours, or nothing at all, is no set', () => {
  assert.equal(setOf(undefined), undefined)
  assert.equal(setOf([]), undefined)
  assert.equal(setOf([{ src: 'https://example.com/a.webp', width: 540 }]), undefined)
  assert.equal(setOf([{ src: `http://${HOST}/a.webp`, width: 540 }]), undefined)
})
test('a width that is no count of pixels and an address that would break the list are left out', () => {
  assert.equal(setOf([{ src: `https://${HOST}/a.webp`, width: 0 }, { src: `https://${HOST}/b.webp`, width: -5 }, { src: `https://${HOST}/c.webp`, width: 1.5 }, { src: `https://${HOST}/d.webp`, width: Number.NaN }]), undefined)
  assert.equal(setOf([{ src: 'data:image/svg+xml,%3Csvg%3E', width: 540 }, { src: `https://${HOST}/a b.webp`, width: 720 }, { src: `https://${HOST}/ok.webp`, width: 1080 }]), `https://${HOST}/ok.webp 1080w`)
})
