/* fp/element, fp/style, fp/motion, fp/portal, fp/one-primary, fp/queue-clear: what a component may draw by itself. */
import { excused, schema, where } from './where.mjs'

const OWNED = { table: 'core/lists/data-table', button: 'core/actions/button', input: 'core/forms/input', select: 'core/forms/select', textarea: 'core/forms/textarea', img: 'core/media/picture', video: 'core/media/video', audio: 'core/media/video', dialog: 'core/overlays/dialog', form: 'core/forms/form', iframe: 'core/media/document', canvas: 'core/charts', a: 'core/links/app-link', svg: 'the Glyph of icons, or core/charts' }
const nameOf = (n) => (n.type === 'JSXIdentifier' ? n.name : n.type === 'JSXMemberExpression' ? `${nameOf(n.object)}.${n.property.name}` : '')

export const element = {
  meta: { type: 'problem', schema, messages: { no: '<{{tag}}> is drawn by one owner: use {{owner}}.' } },
  create(context) {
    const w = where(context.filename)
    if (w.layer === null || w.kit || ['primitives', 'release', 'generated'].includes(w.top) || excused(context, w)) return {}
    return {
      JSXOpeningElement(node) {
        const tag = nameOf(node.name)
        if (!Object.hasOwn(OWNED, tag)) return
        if (tag === 'svg' && (w.top === 'icons' || w.p.startsWith('core/charts/'))) return
        if (w.top === 'core') {
          if ((tag === 'video' || tag === 'iframe' || tag === 'audio') && w.p.startsWith('core/media/')) return
          if (!['video', 'iframe', 'audio', 'svg', 'img'].includes(tag)) return
        }
        context.report({ node, messageId: 'no', data: { tag, owner: tag === 'img' ? 'primitives/store-image through core/media/picture' : OWNED[tag] } })
      },
    }
  },
}

const rows = (el) => {
  const kids = el.children.filter((c) => c.type !== 'JSXText' || c.value.trim() !== '')
  const many = kids.filter((c) => c.type === 'JSXElement' || c.type === 'JSXFragment').length > 1
  const mapped = kids.some((c) => c.type === 'JSXExpressionContainer' && c.expression.type === 'CallExpression' && c.expression.callee.type === 'MemberExpression' && ['map', 'flatMap'].includes(c.expression.callee.property.name))
  return many || mapped
}
const bare = (n) => { while (n && ['TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression'].includes(n.type)) n = n.expression; return n }
/** The object a style is given: written in place, or by a helper of the same file whose body is that object. */
function given(v, scope) {
  v = bare(v)
  const name = v?.type === 'CallExpression' && v.callee.type === 'Identifier' ? v.callee.name : v?.type === 'Identifier' ? v.name : null
  if (name === null) return v
  for (let s = scope; s; s = s.upper) {
    const init = bare(s.set.get(name)?.defs[0]?.node.init)
    if (init) return init.type === 'ArrowFunctionExpression' ? bare(init.body) : init
  }
  return v
}
const PAINTED = ['core', 'shared', 'domain', 'messaging', 'brand', 'templates', 'screens', 'brand-screens', 'public-screens']
export const style = {
  meta: { type: 'problem', schema, messages: { props: 'A component above the primitives has no {{name}} prop: a parent places it with Stack, Grid or a div with token classes and never repaints it.', screen: 'A screen has no style: place things with Stack, Grid and token classes.', value: 'style sets custom properties only ("--name": value), on a leaf. {{what}}', rows: 'A custom property that changes is set on an empty leaf, never on a parent of rows.' } },
  create(context) {
    const w = where(context.filename)
    if (w.layer === null || w.top === 'generated' || excused(context, w)) return {}
    // className and style are props of primitives only (and of the scope, the roots and the slots, which stand around a tree and are no part of it).
    const painted = PAINTED.includes(w.layer) && !w.stories && !w.test && !w.kit
    const prop = (node) => { const name = node.key?.type === 'Identifier' ? node.key.name : node.key?.type === 'Literal' ? node.key.value : null; if (painted && !node.computed && (name === 'className' || name === 'style')) context.report({ node, messageId: 'props', data: { name } }) }
    return {
      TSPropertySignature: prop,
      JSXAttribute(node) {
        if (node.name.name !== 'style') return
        if (['screens', 'brand-screens', 'public-screens', 'app'].includes(w.layer) && !w.stories) return context.report({ node, messageId: 'screen' })
        const v = given(node.value?.type === 'JSXExpressionContainer' ? node.value.expression : null, context.sourceCode.getScope(node))
        if (v?.type !== 'ObjectExpression') return context.report({ node, messageId: 'value', data: { what: 'Write the object here, so it can be read.' } })
        for (const p of v.properties) {
          const key = p.type === 'Property' && !p.computed ? (p.key.type === 'Literal' ? String(p.key.value) : p.key.name) : null
          if (key === null || !key.startsWith('--')) return context.report({ node: p, messageId: 'value', data: { what: `"${key ?? 'a spread'}" is not one.` } })
        }
        const el = node.parent.parent
        if (el.type === 'JSXElement' && rows(el)) context.report({ node, messageId: 'rows' })
      },
    }
  },
}

const MOVES = new Set(['initial', 'animate', 'exit', 'transition', 'whileHover', 'whileTap', 'whileFocus', 'whileInView', 'whileDrag', 'variants', 'layoutTransition'])
const LOW = new Set(['foundations', 'lib', 'icons', 'state', 'bridge', 'data', 'access', 'primitives', 'generated'])
export const motion = {
  meta: { type: 'problem', schema, messages: { number: 'A typed number in a motion prop: use DUR, EASE, STAGGER and TRAVEL of lib/motion/tokens (0 and 1 are allowed).', animate: 'animate comes from lib/motion only: CSS first, then presence.' } },
  create(context) {
    const w = where(context.filename)
    if (w.layer === null || LOW.has(w.top) || excused(context, w)) return {}
    const inMove = (n) => { for (let p = n.parent; p; p = p.parent) { if (p.type === 'JSXAttribute') return MOVES.has(p.name.name); if (p.type === 'JSXElement') return false } return false }
    return {
      Literal(node) { if (typeof node.value === 'number' && node.value !== 0 && node.value !== 1 && inMove(node)) context.report({ node, messageId: 'number' }) },
      ImportSpecifier(node) { if (node.imported.name === 'animate' && !String(node.parent.source.value).startsWith('@/platform/lib/motion')) context.report({ node, messageId: 'animate' }) },
      CallExpression(node) { if (node.callee.type === 'MemberExpression' && !node.callee.computed && node.callee.property.name === 'animate') context.report({ node, messageId: 'animate' }) },
    }
  },
}

export const portal = {
  meta: { type: 'problem', schema, messages: { no: 'A Portal passes container={usePortalTarget()}, so an overlay opens inside the scope and takes its tokens.' } },
  create(context) {
    const w = where(context.filename)
    if (w.top !== 'primitives' || excused(context, w)) return {}
    const targets = new Set()
    const isCall = (n) => n?.type === 'CallExpression' && n.callee.type === 'Identifier' && n.callee.name === 'usePortalTarget'
    return {
      VariableDeclarator(node) { if (isCall(node.init) && node.id.type === 'Identifier') targets.add(node.id.name) },
      JSXOpeningElement(node) {
        if (!/(?:^|\.)Portal$/.test(nameOf(node.name))) return
        const given = node.attributes.find((a) => a.type === 'JSXAttribute' && a.name.name === 'container')
        const v = given?.value?.type === 'JSXExpressionContainer' ? given.value.expression : null
        if (!(isCall(v) || (v?.type === 'Identifier' && targets.has(v.name)))) context.report({ node, messageId: 'no' })
      },
    }
  },
}

export const onePrimary = {
  meta: { type: 'problem', schema, messages: { no: 'A second primary in one screen file. One view has one primary action: make this one secondary, or move it into the menu.' } },
  create(context) {
    const w = where(context.filename)
    if (!['screens', 'brand-screens', 'public-screens'].includes(w.layer) || w.stories || w.test || excused(context, w)) return {}
    let seen = 0
    const hit = (node) => { if (++seen > 1) context.report({ node, messageId: 'no' }) }
    return {
      JSXAttribute(node) { if ((node.name.name === 'kind' && node.value?.type === 'Literal' && node.value.value === 'primary') || node.name.name === 'primary') hit(node) },
      Property(node) { if (!node.computed && node.key.type === 'Identifier' && node.key.name === 'primary' && node.parent.type === 'ObjectExpression') hit(node) },
    }
  },
}

const CLEAR = ['core/lists/queue-clear/', 'templates/home/', 'templates/index-list/', 'templates/decide-queue/', 'templates/chase-list/', 'templates/inbox/', 'messaging/log/today-log-block/', 'messaging/log/overdue-by-owner/', 'messaging/log/log-filters/', 'shared/alerts/notification-center/', 'brand/queues/review-empty-caught-up/']
export const queueClear = {
  meta: { type: 'problem', schema, messages: { no: 'QueueClear is drawn by the Home, Index, Decide, Chase and Inbox templates and the five named components, and by nobody else. A list with nothing in it draws nothing, or NoMatches when filters are on.' } },
  create(context) {
    const w = where(context.filename)
    if (w.layer === null || w.top === 'generated' || CLEAR.some((c) => w.p.startsWith(c)) || excused(context, w)) return {}
    return {
      ImportSpecifier(node) { if (node.imported.name === 'QueueClear' && node.importKind !== 'type' && node.parent.importKind !== 'type') context.report({ node, messageId: 'no' }) },
      JSXOpeningElement(node) { if (nameOf(node.name) === 'QueueClear') context.report({ node, messageId: 'no' }) },
    }
  },
}
