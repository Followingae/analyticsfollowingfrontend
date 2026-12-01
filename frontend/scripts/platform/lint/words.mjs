/* fp/calls, fp/text, fp/money-text, fp/brand-safe, fp/stories: what new code may call, say and name. */
import { BRAND_SAFE, excused, inLayer, schema, where } from './where.mjs'

const GLOBALS = { fetch: 'data/http (call, page, file)', localStorage: 'bridge/store', sessionStorage: 'bridge/store', indexedDB: 'bridge/store', confirm: 'an action with its confirm (data/act)', alert: 'a receipt or an error on the row', prompt: 'a form' }
const HOSTS = new Set(['window', 'globalThis', 'self'])
const NOW = 'useNow() of lib/now in a component (the helpers of lib/time.pure take it as their now), and a time given by the caller anywhere else'
export const calls = {
  meta: { type: 'problem', schema, messages: { no: '{{what}} is not called here: use {{use}}.' } },
  create(context) {
    const w = where(context.filename)
    if (w.layer === null || ['api', 'api/brand', 'api/public', 'bridge', 'switches'].includes(w.layer) || w.top === 'generated' || w.test || excused(context, w)) return {}
    const tell = (node, what, use) => context.report({ node, messageId: 'no', data: { what, use } })
    // Who may read the device's clock: lib/now, which gives it to everybody, and the layers that time a request, a retry or a wait and draw nothing.
    const clockFree = (w.layer === 'lib' && w.name === 'now') || w.layer === 'data' || w.top === 'shell'
    const scopeOf = (node) => context.sourceCode.getScope(node)
    const free = (node) => { for (let s = scopeOf(node); s; s = s.upper) { const v = s.set.get(node.name); if (v) return v.defs.length === 0 } return true }
    return {
      Identifier(node) {
        const p = node.parent
        if (!Object.hasOwn(GLOBALS, node.name)) return
        if (p.type === 'MemberExpression' && p.property === node && !p.computed) { if (p.object.type === 'Identifier' && HOSTS.has(p.object.name)) tell(node, node.name, GLOBALS[node.name]); return }
        if ((p.type === 'Property' && p.key === node && !p.computed) || p.type === 'TSPropertySignature' || p.type === 'JSXAttribute' || p.type === 'TSTypeReference' || p.type === 'TSQualifiedName') return
        if (['confirm', 'alert', 'prompt'].includes(node.name) && !(p.type === 'CallExpression' && p.callee === node)) return
        if (free(node)) tell(node, node.name, GLOBALS[node.name])
      },
      MemberExpression(node) {
        if (node.computed || node.property.type !== 'Identifier') return
        if (/^toLocale/.test(node.property.name)) tell(node, node.property.name, 'lib/format.pure and lib/time.pure, which do not read the device')
        if (node.object.type === 'Identifier' && node.object.name === 'console') tell(node, 'console', 'ports.report for what went wrong, nothing for the rest')
      },
      JSXAttribute(node) { if (node.name.name === 'dangerouslySetInnerHTML') tell(node, 'dangerouslySetInnerHTML', 'UserText for what a person typed, core/media/document for the HTML of an email') },
      // The time now has one source, lib/now: a story then stands still at the Kit's clock, and every "3 days" on a page turns over in the same minute.
      CallExpression(node) {
        const c = node.callee
        if (clockFree || c.type !== 'MemberExpression' || c.computed || c.object.type !== 'Identifier' || c.object.name !== 'Date' || c.property.name !== 'now' || !free(c.object)) return
        tell(node, 'Date.now()', NOW)
      },
      NewExpression(node) { if (!clockFree && node.callee.type === 'Identifier' && node.callee.name === 'Date' && node.arguments.length === 0 && free(node.callee)) tell(node, 'new Date() without a time', NOW) },
      ImportDeclaration(node) {
        if (node.source.value !== 'next/navigation' || node.importKind === 'type') return
        if (w.layer === 'lib' && w.name === 'address') return
        if (w.top === 'shell' || w.layer === 'app') return
        tell(node, 'next/navigation', 'useAddress of lib/address for the open page and ports.go for another one')
      },
    }
  },
}

const LETTERS = `${'A'}ED`
const BAD = [
  [new RegExp(String.fromCharCode(0x2014)), 'an em dash', 'write a comma, a colon or a full stop'],
  [new RegExp(String.fromCharCode(0x2013)), 'an en dash', 'write "to" in a range and U+2212 for a minus'],
  [/\p{Extended_Pictographic}/u, 'a picture character', 'draw a Glyph by its key'],
  [new RegExp(['cdn' + 'instagram', 'fb' + 'cdn[.]net', 'insta' + 'gram[.]com'].join('|'), 'i'), 'an Instagram host', 'pictures come from our own store through lib/image, and a profile address from the server'],
]
const CURRENCY = [new RegExp(`\\b${LETTERS}\\b`), 'the letters of the currency', 'draw Money, which writes the sign']
const CLOCK = [/\b\d{1,2}(?::\d{2})?\s?(?:am|pm|AM|PM)\b/, 'a twelve-hour time', 'write 24-hour UAE time through lib/time.pure']
const LETTERS_OK = (w) => w.p.startsWith('core/data/money/money-text') || w.rel === 'src/platform/lib/format.pure.ts' || w.rel === 'tests/platform/unit/format.test.mts'
const CLOCK_OK = (w) => w.p.startsWith('lib/due.pure') || w.p.startsWith('core/forms/time-picker/') || w.rel === 'tests/platform/unit/due.test.mts'
export const text = {
  meta: { type: 'problem', schema, messages: { no: 'Line {{line}} holds {{what}}: {{fix}}.' } },
  create(context) {
    const w = where(context.filename)
    if (!w.ours || excused(context, w)) return {}
    const rules = [...BAD, ...(LETTERS_OK(w) ? [] : [CURRENCY]), ...(CLOCK_OK(w) ? [] : [CLOCK])]
    return {
      Program(node) {
        context.sourceCode.lines.forEach((l, i) => {
          for (const [re, what, fix] of rules) {
            const m = re.exec(l)
            if (m) context.report({ node, loc: { start: { line: i + 1, column: m.index }, end: { line: i + 1, column: m.index + m[0].length } }, messageId: 'no', data: { line: String(i + 1), what, fix } })
          }
        })
      },
    }
  },
}

const MONEY_OK = (w) => w.rel === 'src/platform/lib/format.pure.ts' || w.p.startsWith('core/data/money/') || (/(?:^|[/.-])(?:exports?|invoices?|payments?|payouts?)(?:[/.-]|$)/.test(w.p) && !/^(?:shared|messaging)\/alerts\//.test(w.p))
export const moneyText = {
  meta: { type: 'problem', schema, messages: { text: 'moneyText writes an amount in letters, for a file of an export and the body of an invoice or payment email only. On a screen draw Money; no amount reaches a bell, a lock screen or a subject line.', own: '"own" is what a client owes or budgets. In {{layer}} an amount has a side: cost, sell, margin or payout.' } },
  create(context) {
    const w = where(context.filename)
    if (w.layer === null || w.top === 'generated' || w.test || excused(context, w)) return {}
    const team = ['screens', 'domain', 'messaging'].includes(w.layer)
    const isOwn = (v) => v?.type === 'Literal' && v.value === 'own'
    return {
      Identifier(node) { if (node.name === 'moneyText' && !MONEY_OK(w) && node.parent.type !== 'Property') context.report({ node, messageId: 'text' }) },
      JSXAttribute(node) { if (team && (node.name.name === 'kind' || node.name.name === 'side') && isOwn(node.value)) context.report({ node, messageId: 'own', data: { layer: w.layer } }) },
      Property(node) { if (team && !node.computed && node.key.type === 'Identifier' && (node.key.name === 'kind' || node.key.name === 'side') && isOwn(node.value)) context.report({ node, messageId: 'own', data: { layer: w.layer } }) },
    }
  },
}

const SECRET = /^(?:cost|margin|markup|payout|sell_price|agreed_rate|internal_notes?|cost_.+|margin_.+|.+_cost_aed_cents)$/
export const brandSafe = {
  meta: { type: 'problem', schema, messages: { name: '"{{name}}" is a name of the team\'s money or notes. Nothing a client\'s page is made of may read, name or carry it.', kind: 'Money in brand-safe code is kind="own" and nothing else.' } },
  create(context) {
    const w = where(context.filename)
    if (!inLayer(w, BRAND_SAFE) || w.test || excused(context, w)) return {}
    const name = (node, n) => { if (typeof n === 'string' && SECRET.test(n)) context.report({ node, messageId: 'name', data: { name: n } }) }
    const key = (k) => (k.type === 'Identifier' ? k.name : k.type === 'Literal' ? String(k.value) : null)
    return {
      Property(node) { if (!node.computed) name(node.key, key(node.key)) },
      TSPropertySignature(node) { if (!node.computed) name(node.key, key(node.key)) },
      MemberExpression(node) { name(node.property, node.computed ? (node.property.type === 'Literal' ? String(node.property.value) : null) : node.property.name) },
      VariableDeclarator(node) { if (node.id.type === 'Identifier') name(node.id, node.id.name) },
      'FunctionDeclaration, FunctionExpression, ArrowFunctionExpression'(node) { for (const p of node.params) if (p.type === 'Identifier') name(p, p.name) },
      JSXAttribute(node) {
        const el = node.parent.name
        if (node.name.name === 'kind' && el.type === 'JSXIdentifier' && /^Money/.test(el.name) && !(node.value?.type === 'Literal' && node.value.value === 'own')) context.report({ node, messageId: 'kind' })
        else name(node.name, String(node.name.name))
      },
    }
  },
}

const TIMERS = new Set(['setTimeout', 'setInterval', 'requestAnimationFrame', 'requestIdleCallback', 'queueMicrotask'])
const NET = /\b(?:https?|wss?):\/\/(?!(?:[\w-]+\.)*example\.(?:com|org|net)\b)[\w.-]+/
export const stories = {
  meta: { type: 'problem', schema, messages: { no: 'A story has {{what}}. It is drawn the same every time: time comes from kit/fixtures/clock, answers from its `answers`.' } },
  create(context) {
    const w = where(context.filename)
    if (!w.stories || w.p.startsWith('kit/probe/') || excused(context, w)) return {}
    const tell = (node, what) => context.report({ node, messageId: 'no', data: { what } })
    const member = (n, o, p) => n.type === 'MemberExpression' && !n.computed && n.object.type === 'Identifier' && n.object.name === o && n.property.name === p
    return {
      CallExpression(node) {
        const c = node.callee
        if (c.type === 'Identifier' && TIMERS.has(c.name)) tell(node, 'a timer')
        else if (c.type === 'MemberExpression' && !c.computed && TIMERS.has(c.property.name)) tell(node, 'a timer')
        else if (member(c, 'Date', 'now') || member(c, 'performance', 'now')) tell(node, 'the device\'s clock')
        else if (member(c, 'Math', 'random') || member(c, 'crypto', 'randomUUID') || member(c, 'crypto', 'getRandomValues')) tell(node, 'randomness')
      },
      NewExpression(node) { if (node.callee.type === 'Identifier' && node.callee.name === 'Date' && node.arguments.length === 0) tell(node, 'the device\'s clock') },
      Literal(node) { if (typeof node.value === 'string' && NET.test(node.value)) tell(node, 'a network address') },
      TemplateElement(node) { if (NET.test(node.value.raw)) tell(node, 'a network address') },
    }
  },
}
