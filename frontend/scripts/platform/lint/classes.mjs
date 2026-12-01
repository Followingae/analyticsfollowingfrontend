/* fp/colour, fp/size, fp/sides: what a class may say. Values live in the tokens; a component names them and types none. */
import { ABOVE_CORE, classesAt, excused, inLayer, schema, split, texts, where } from './where.mjs'

const PAINT = '(?:bg|text|border(?:-[xytbse])?|ring|ring-offset|outline|fill|stroke|from|via|to|decoration|divide|shadow|accent|caret|placeholder)'
const PALETTE = new RegExp(`^${PAINT}-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\\d{2,3}(?:/\\d+)?$`)
const PLAIN = new RegExp(`^${PAINT}-(?:black|white)(?:/\\d+)?$`)
const SHADCN = new RegExp(`^${PAINT}-(?:background|foreground|card|card-foreground|popover|popover-foreground|primary|primary-foreground|secondary|secondary-foreground|muted|muted-foreground|accent|accent-foreground|destructive|destructive-foreground|input|sidebar(?:-[a-z-]+)?|chart-\\d)(?:/\\d+)?$`)
const TYPED = new RegExp(`^${PAINT}-(?:\\[(?:#|rgb|hsl|oklch|oklab|color|var\\(--(?!fp-))|\\(--(?!fp-)(?:tone|color|chart|primary|background|foreground|muted|accent|border|ring))`)
const LIME = /^(?:text|border(?:-[xytbse])?|ring|ring-offset|outline|stroke|decoration|divide)-lime(?:$|\/|-(?!edge$))/
const RAW = [[/#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})(?![\w-])/i, 'a hex colour'], [/\b(?:rgba?|hsla?|oklch|oklab|color-mix)\(/i, 'a typed colour']]

export const colour = {
  meta: { type: 'problem', schema, messages: { no: '{{what}}: {{fix}}' } },
  create(context) {
    const w = where(context.filename)
    if (w.layer === null || w.layer === 'foundations' || w.top === 'generated' || excused(context, w)) return {}
    const tell = (node, what, fix) => context.report({ node, messageId: 'no', data: { what, fix } })
    return texts((value, node) => {
      for (const [re, name] of RAW) if (re.test(value)) tell(node, `"${value.slice(0, 40)}" holds ${name}`, 'use a colour role (bg-surface, text-ink-2, border-line) or a tone through its component.')
      for (const t of classesAt(value, node)) {
        const { variants, utility } = split(t)
        if (variants.includes('dark')) tell(node, `"${t}" writes dark:`, 'the tokens change with the theme; write the role once.')
        if (PALETTE.test(utility)) tell(node, `"${t}" is a palette class`, 'use a colour role or a tone.')
        else if (PLAIN.test(utility)) tell(node, `"${t}" is black or white`, 'use text-ink, text-ink-inverse, bg-surface, text-on-photo or bg-plate.')
        else if (SHADCN.test(utility)) tell(node, `"${t}" is a name of the old theme`, 'use bg-surface, bg-fill, text-ink, text-ink-3, border-line, bg-lime with text-on-lime.')
        else if (TYPED.test(utility)) tell(node, `"${t}" types a colour`, 'use a colour role; a value the tokens do not have is asked for in the hand-off.')
        else if (LIME.test(utility)) tell(node, `"${t}" draws lime as text or a line`, 'lime is a surface: bg-lime with text-on-lime, and lime-edge on a light ground.')
      }
    })
  },
}

const STOCK = [
  [/^text-(?:xs|sm|base|lg|[2-9]?xl)$/, 'a stock type size', 'use text-display, title, heading, body, reading, small, label or caption.'],
  [/^(?:leading|tracking)-/, 'a typed line height or spacing of letters', 'the type steps carry both.'],
  [/^font-(?:bold|extrabold|black)$/, 'bolder than the scale', 'use font-medium or font-semibold.'],
  [/^rounded(?:-[a-z]{1,2})?(?:-(?:none|xs|sm|md|lg|xl|2xl|3xl|4xl))?$/, 'a stock radius', 'use rounded-control, rounded-card, rounded-sheet or rounded-full.'],
  [/^shadow(?:-(?:2xs|xs|sm|md|lg|xl|2xl|inner))?$/, 'a stock shadow', 'use shadow-e1 or shadow-e2.'],
  [/^(?:duration|delay)-\d+$/, 'a typed duration', 'use dur-fast, dur-base or dur-slow.'],
  [/^ease-(?:in|out|in-out|linear)$/, 'a stock ease', 'use ease-standard or ease-emphasis.'],
  [/^animate-(?:spin|ping|pulse|bounce)$/, 'a stock animation', 'the spinner, the skeleton and the live dot are components.'],
]
const SPACE = /^(?:p[xytbse]?|m[xytbse]?|gap(?:-[xy])?|space-[xy]|scroll-[pm][xytbse]?)-(.+)$/
const SPACE_OK = /^(?:s[1-8]|inset-(?:page|panel|row)|cell)$/
const BOX = /^(?:w|h|size|min-w|min-h|max-w|max-h)-(.+)$/
const BOX_OK = /^(?:w-full|h-full|min-w-0|min-h-0|max-w-full|w-fit|w-px|h-px|size-full|min-h-dvh|h-dvh|(?:w|max-w)-\(--fp-w-[a-z0-9-]+\)|h-\(--fp-h-[a-z0-9-]+\)|h-(?:row|row-2|row-s|row-head|control|control-sm|control-lg|field|field-sm|chip)|size-face-row|(?:w|h|size|min-w|min-h|max-w|max-h)-\(--(?!fp-)[a-z][a-z0-9-]*\))$/
const PLACE = [
  [/^grid-cols-(.+)$/, /^(?:[1-9]|1[0-2])$/], [/^col-span-(.+)$/, /^(?:[1-9]|1[0-2]|full)$/], [/^row-span-(.+)$/, /^[1-6]$/], [/^auto-(?:cols|rows)-(.+)$/, /^fr$/],
  [/^flex-(.+)$/, /^(?:col|wrap|1)$/], [/^grow-(.+)$/, /^$/], [/^shrink-?(.*)$/, /^0$/], [/^basis-(.+)$/, /^0$/],
  [/^aspect-(.+)$/, /^(?:square|video|\[3\/4\]|\[4\/5\]|\[9\/16\])$/],
  [/^(?:inset|inset-x|inset-y|top|bottom|start|end)-(.+)$/, /^0$/], [/^line-clamp-(.+)$/, /^[1-4]$/], [/^order-(.+)$/, /^(?:first|last)$/],
  [/^(?:grid-rows|col-start|col-end|row-start|row-end|columns|float|clear|z|translate-[xy]|scale|rotate)-(.+)$/, /^\b$/],
]
const VIEWPORT = /^(?:sm|md|lg|xl|2xl|wide|max-(?:sm|md|lg|xl|2xl))$/
const FIXED_OK = (w) => w.p.startsWith('core/overlays/') || w.p.startsWith('core/shell/') || w.p.startsWith('templates/room/')

export const size = {
  meta: { type: 'problem', schema, messages: { no: '"{{token}}" is {{what}}: {{fix}}' } },
  create(context) {
    const w = where(context.filename)
    if (!inLayer(w, ABOVE_CORE) || excused(context, w)) return {}
    const tell = (node, token, what, fix) => context.report({ node, messageId: 'no', data: { token, what, fix } })
    return texts((value, node) => {
      for (const t of classesAt(value, node)) {
        const { variants, utility } = split(t)
        if (variants.some((v) => VIEWPORT.test(v)) && w.layer !== 'templates') { tell(node, t, 'a viewport variant', 'lay out by the container (@md:), viewport variants belong to the shell, overlays and templates.'); continue }
        const stock = STOCK.find(([re]) => re.test(utility))
        if (stock) { tell(node, t, stock[1], stock[2]); continue }
        if (utility === 'fixed' && !FIXED_OK(w)) { tell(node, t, 'fixed outside the shell and overlays', 'a floating bar is a component of core.'); continue }
        const space = SPACE.exec(utility)
        if (space) { const margin = /^(?:scroll-)?m/.test(utility); if (margin || !SPACE_OK.test(space[1])) tell(node, t, margin ? 'a margin' : 'a typed space', 'use Stack or Grid with gap-s1 to gap-s8, p-s1 to p-s8, p-inset-panel, px-inset-page or px-cell.'); continue }
        if (BOX.test(utility)) { if (!BOX_OK.test(utility)) tell(node, t, 'a typed measure', 'use w-full, w-fit, min-w-0, a measure of the tokens (w-(--fp-w-sheet)) or a density class (h-row, h-control).'); continue }
        const place = PLACE.find(([re]) => re.test(utility))
        if (place) { const m = place[0].exec(utility); if (!place[1].test(m?.[1] ?? '')) tell(node, t, 'a placing class outside the list', 'use the grid and flex classes of the contract, or core/page/place for a place in fractions.'); continue }
        if (/\[[^\]]*\]$/.test(utility)) tell(node, t, 'an arbitrary value', 'use a token; a value the tokens do not have is asked for in the hand-off.')
      }
    })
  },
}

const SIDE = /^(?:p[lr]|m[lr]|left|right|(?:scroll-)?[pm][lr]|border-[lr]|rounded-[lr]|rounded-[tb][lr])(?:-|$)|^text-(?:left|right)$|^float-(?:left|right)$/
export const sides = {
  meta: { type: 'problem', schema, messages: { no: '"{{token}}" names a physical side: use the logical one (ps, pe, ms, me, start, end, text-start, text-end), so right to left is a switch later.' } },
  create(context) {
    const w = where(context.filename)
    if (!inLayer(w, ABOVE_CORE) || excused(context, w)) return {}
    return texts((value, node) => { for (const t of classesAt(value, node)) if (SIDE.test(split(t).utility)) context.report({ node, messageId: 'no', data: { token: t } }) })
  },
}
