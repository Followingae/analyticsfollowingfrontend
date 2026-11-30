import assert from 'node:assert/strict'
import test from 'node:test'
import { allowed, keyOf, KeyRegistry, matches, SCOPES, SEQUENCE_MS, single, type Binding, type Press, type Scope } from '@/platform/lib/keys.pure'

const press = (key: string, o: Partial<Press> = {}): Press => ({ key, code: /^[a-z]$/i.test(key) ? `Key${key.toUpperCase()}` : key, ctrl: false, shift: false, alt: false, meta: false, repeat: false, typing: false, ...o })
const bind = (keys: string, log: string[], name: string = keys): Binding => ({ keys, label: name, run: () => { log.push(name) } })
const plain = (keys: readonly string[]): Binding[] => keys.map((k) => ({ keys: k, label: k, run: () => undefined }))
const none: string[] = []

test('the letter that was meant, on any layout', () => {
  const vectors = [
    ['j', 'KeyJ', 'j'], ['J', 'KeyJ', 'j'], ['\u062a', 'KeyJ', 'j'], ['\u0645', 'KeyL', 'l'], ['\u0638', 'Slash', '/'], ['\u061f', 'Slash', '?'], ['?', 'Slash', '?'], ['\u062c', 'BracketLeft', '['], ['\u0632', 'Period', '.'],
    ['\u0661', 'Digit1', '1'], ['\u00e9', 'Digit2', '2'], [' ', 'Space', 'Space'], ['Enter', 'Enter', 'Enter'], ['F2', 'F2', 'F2'], ['ArrowUp', 'ArrowUp', 'ArrowUp'], ['Escape', 'Escape', 'Escape'], ['q', 'KeyA', 'q'],
  ] as const
  for (const [key, code, is] of vectors) assert.equal(keyOf(key, code), is)
})
test('never with a modifier it did not ask for; Shift of a sign is not asked about', () => {
  const yes: [string, Press][] = [['x', press('x')], ['Shift+x', press('X', { shift: true })], ['Ctrl+k', press('k', { ctrl: true })], ['Ctrl+K', press('k', { ctrl: true })], ['?', press('?', { shift: true, code: 'Slash' })], ['/', press('/', { code: 'Slash' })], ['Alt+ArrowUp', press('ArrowUp', { alt: true })]]
  const no: [string, Press][] = [['x', press('X', { shift: true })], ['k', press('k', { ctrl: true })], ['Ctrl+k', press('k', { ctrl: true, shift: true })], ['Ctrl+k', press('k', { meta: true })], ['Alt+ArrowUp', press('ArrowUp')], ['ArrowUp', press('ArrowUp', { shift: true })], ['g t', press('g')]]
  for (const [k, p] of yes) assert.ok(matches(k, p), k)
  for (const [k, p] of no) assert.ok(!matches(k, p), k)
})
test('while typing, on repeat, and with single keys switched off', () => {
  const ok = (keys: string, o: Partial<Press>, on = true) => allowed({ keys }, press('x', o), on)
  for (const k of ['Ctrl+k', 'Ctrl+Enter', 'Escape', 'Ctrl+s']) assert.ok(ok(k, { typing: true }), k)
  for (const k of ['j', 'Enter', 'Space', 'Ctrl+z', 'Ctrl+a', '?', 'g t']) assert.ok(!ok(k, { typing: true }), k)
  for (const k of ['j', 'k', 'ArrowDown', 'PageUp', 'Home']) assert.ok(ok(k, { repeat: true }), k)
  for (const k of ['a', 'Enter', 'x', 'Ctrl+k', 'Shift+ArrowLeft']) assert.ok(!ok(k, { repeat: true }), k)
  for (const k of ['ArrowDown', 'Enter', 'Escape', 'Home', 'End', 'PageDown', 'Ctrl+k', 'Ctrl+z', 'Alt+ArrowUp', 'Shift+ArrowLeft']) assert.ok(!single(k) && ok(k, {}, false), k)
  for (const k of ['j', 'Shift+x', '?', '/', '.', '1', 'g t', '[']) assert.ok(single(k) && !ok(k, {}, false), k)
})
test('the nearest scope wins, whatever was bound first', () => {
  for (const order of [[...SCOPES], [...SCOPES].reverse()]) {
    const r = new KeyRegistry(), log: string[] = [], off = new Map<Scope, () => void>(order.map((s) => [s, r.add(s, [bind('e', log, s)])] as const))
    for (const s of SCOPES) { assert.ok(r.press(press('e'))); assert.equal(log.pop(), s); off.get(s)?.() }
    assert.equal(r.press(press('e')), false)
  }
})
test('an open overlay silences everything under it except Ctrl+K and Ctrl+Z, also one without a key', () => {
  const r = new KeyRegistry(), log: string[] = []
  r.add('list', [bind('j', log), bind('Enter', log)])
  r.add('global', [bind('Ctrl+k', log), bind('Ctrl+z', log), bind('q', log), bind('g t', log)])
  const closeSheet = r.add('overlay', [bind('j', log, 'sheet j'), bind('Escape', log, 'sheet')]), closeDialog = r.add('overlay', [])
  for (const k of ['j', 'Escape', 'q', 'g']) assert.equal(r.press(press(k)), false)
  for (const k of ['k', 'z']) assert.ok(r.press(press(k, { ctrl: true })))
  assert.deepEqual(log.splice(0), ['Ctrl+k', 'Ctrl+z'])
  closeDialog()
  assert.ok(r.press(press('j')))
  assert.equal(r.press(press('Enter')), false)
  closeSheet()
  assert.ok(r.press(press('j')))
  assert.deepEqual(log, ['sheet j', 'j'])
})
test('two keys one after the other', () => {
  const r = new KeyRegistry(), log: string[] = none.slice()
  r.add('global', [bind('g t', log), bind('g d', log)])
  r.add('list', [bind('j', log), bind('t', log)])
  assert.ok(r.press(press('g'), true, 0))
  assert.equal(r.press(press('Shift', { shift: true }), true, 10), false)
  assert.ok(r.press(press('t'), true, 500))
  assert.ok(r.press(press('g'), true, 1_000))
  assert.ok(r.press(press('t'), true, 1_000 + SEQUENCE_MS + 1))
  assert.ok(r.press(press('g'), true, 5_000))
  assert.ok(r.press(press('j'), true, 5_100))
  assert.equal(r.press(press('d'), true, 5_200), false)
  assert.equal(r.press(press('g'), false, 6_000), false)
  assert.deepEqual(log, ['g t', 't', 'j'])
})
test('two meanings of one key in one scope throw, two scopes and two overlays do not', () => {
  const r = new KeyRegistry(true), off = r.add('list', plain(['Ctrl+K']))
  assert.throws(() => r.add('list', plain(['Ctrl+k'])), /two meanings/)
  r.add('page', plain(['Ctrl+k']))
  off()
  r.add('list', plain(['Ctrl+k']))
  for (let i = 0; i < 2; i++) r.add('overlay', plain(['Escape']))
  assert.throws(() => r.add('row', plain(['e', 'e'])), /two meanings/)
  assert.doesNotThrow(() => new KeyRegistry(false).add('row', plain(['e', 'e'])))
})
test('run answering false leaves the press to the browser; the list is the same until something is bound or taken away', () => {
  const r = new KeyRegistry()
  let heard = 0
  r.subscribe(() => { heard++ })
  assert.deepEqual(r.list(), [])
  const off = r.add('global', [{ keys: '?', label: 'Keys', run: () => false }])
  r.add('row', plain(['e']))
  assert.equal(r.press(press('?', { code: 'Slash', shift: true })), false)
  assert.deepEqual(r.list().map((l) => `${l.scope} ${l.keys}`), ['row e', 'global ?'])
  assert.equal(r.list(), r.list())
  off()
  assert.equal(r.list().length, 1)
  assert.equal(heard, 3)
})

/* What every template binds, as the table of keys says it. A key may stand once in each scope of a template. */
const LIST = ['j', 'k', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown', 'Enter', 'Space', 'x', 'Shift+x', 'Ctrl+a', '.', 'e', 'o', 'h', 'f'], LOG = [...LIST, 's', 'd', ...'12345678'], TURN = ['ArrowLeft', 'ArrowRight']
const GLOBAL = ['Ctrl+k', '/', '?', 'q', '[', 'Ctrl+z', 'Escape', ...[...'tdqlicsborpkmnu'].map((c) => `g ${c}`)]
const TEMPLATES: Readonly<Record<string, Readonly<Partial<Record<Scope, readonly string[]>>>>> = {
  home: { list: LOG }, index: { list: LIST }, creators: { list: [...LIST, 'l', 'p'] }, payments: { list: [...LIST, 'r'] }, log: { list: LOG },
  record: { record: [...'123456789', 'c', 'j', 'k', 'Escape'] }, sheet: { overlay: ['j', 'k', 'Escape'] },
  board: { list: ['ArrowUp', 'ArrowDown', ...TURN, 'Enter', 'm', 'Shift+ArrowLeft', 'Shift+ArrowRight'] }, decide: { list: ['j', 'k', 'ArrowUp', 'ArrowDown', 'Enter', 'a', 's', 'r', 'u'] },
  chase: { list: [...LIST, 'n'] }, contentChase: { list: [...LIST, 'n', 'r', 'v'] }, inbox: { page: ['Alt+ArrowUp', 'Alt+ArrowDown', 'e', 'h', 'q', ']'] },
  calendar: { page: ['d', 'w', 'm', 'a', 't', ...TURN, 'j', 'k'] }, create: { page: ['Ctrl+Enter', 'Ctrl+s'] }, settings: { page: ['Ctrl+Enter', 'Ctrl+s'] }, workspace: { list: ['j', 'k', 'a', 'x', 'Delete'] },
  report: { page: [...TURN, 'p'] }, kit: { page: ['s', 't', 'd', 'r', 'v'] }, room: { page: ['a', 'c', 'j', 'k', 'Space', ...TURN, 'p', 'v', 'i', 'Escape'] },
}
test('no key has two meanings in the scope of a template, and none of the browser is taken', () => {
  for (const [name, scopes] of Object.entries(TEMPLATES)) {
    const r = new KeyRegistry(true)
    r.add('global', plain(GLOBAL))
    for (const s of SCOPES) assert.doesNotThrow(() => r.add(s, plain(scopes[s] ?? [])), name)
  }
  for (const k of [...GLOBAL, ...Object.values(TEMPLATES).flatMap((t) => Object.values(t).flat())]) assert.ok(!/^(?:Ctrl\+[fptwn]|F5|Alt\+ArrowLeft|Alt\+Shift)/i.test(k), k)
})
