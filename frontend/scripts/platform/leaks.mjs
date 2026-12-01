/* Looks at the raw answers of the sealed server, before any schema of ours drops a field: every address the api folders ask with GET and without a
   parameter, as each login that may never see a side. A key of cost, margin, markup, payout or an internal note in an answer to a client, of the
   sell side to talent, of the cost side to an account manager, is a leak. An address that needs an id is asked by the area's behaviour tests.
   FP_SERVER and FP_WORKBENCH name the sealed server; FP_BRAND, FP_MERCHANT and FP_VIEW_ONLY name a login each (an email), and are left out when unset.
   node scripts/platform/leaks.mjs            (from the folder that holds src) */
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import './ts-hooks.mjs'
import { started, text, walk } from './ours.mjs'

const CLIENT = /^(?:cost|margin|markup|payout|sell_price|agreed_rate|internal_notes?|cost_.+|margin_.+|markup_.+|payout_.+|.+_cost_aed_cents|.+_cost_cents|snapshot_cost.*)$/
const SIDES = {
  brand: CLIENT, merchant: CLIENT, view_only: CLIENT,
  talent: /^(?:sell|sell_.+|.+_sell_.+|.+_sell|margin|margin_.+|markup.*|payout|payout_.+|target_margin_pct)$/,
  account: /^(?:cost|cost_.+|.+_cost_.+|.+_cost|margin|margin_.+|markup.*|payout|payout_.+|target_margin_pct)$/,
}
/** Every key of an answer that names a side, with where it stands. A null says nothing, so it is no leak. */
export function leaked(value, side, at = '') {
  if (Array.isArray(value)) return value.slice(0, 50).flatMap((v, i) => leaked(v, side, `${at}[${i}]`))
  if (value === null || typeof value !== 'object') return []
  return Object.entries(value).flatMap(([k, v]) => [...(side.test(k) && v !== null ? [`${at}.${k}`] : []), ...leaked(v, side, `${at}.${k}`)])
}
/** The addresses a client file asks with GET: [path, the line mentions a sort]. One with a parameter in it is counted and not asked. */
export function asked(source, PATH) {
  const out = [], skipped = []
  for (const line of source.split('\n')) {
    for (const m of line.matchAll(/'GET',\s*(?:'(\/[^']*)'|PATH\.(\w+)|(`[^`]*`))/g)) {
      const at = m[1] ?? (m[2] ? PATH[m[2]] : null)
      if (typeof at === 'string' && !at.includes('{')) out.push([at, /\bsort\b/.test(line)]); else skipped.push(m[3] ?? m[2] ?? '')
    }
  }
  return { out, skipped }
}

export async function leaks({ root, server, workbench, logins }) {
  if (!server || !workbench) return { problems: ['FP_SERVER and FP_WORKBENCH are not set (source workbench/fe_env.sh).'], asked: 0, skipped: 0 }
  const { API_ROOT, PATH } = await import(pathToFileURL(path.join(root, 'src/platform/data/wire.pure.ts')).href)
  const problems = []
  let count = 0, left = 0
  const token = async (query) => { const r = await fetch(`${workbench}/workbench/token?${query}`); if (!r.ok) return null; return (await r.json()).access_token ?? null }
  const who = [
    ...Object.entries(logins).filter(([, email]) => email).map(([name, email]) => ({ name, query: `email=${encodeURIComponent(email)}`, files: /^src\/platform\/api\/brand\// })),
    { name: 'talent', query: 'staff_role=talent_manager', files: /^src\/platform\/api\/(?!brand\/|public\/)/ }, { name: 'account', query: 'staff_role=account_manager', files: /^src\/platform\/api\/(?!brand\/|public\/)/ },
  ]
  const clients = walk(root, ['src/platform/api'], (f) => f.endsWith('/client.ts'))
  for (const person of who) {
    const bearer = await token(person.query)
    if (bearer === null) { problems.push(`The sealed server gave no token for ${person.name} (${person.query.split('=')[0]}).`); continue }
    for (const file of clients.filter((f) => person.files.test(f))) {
      const prefix = /\/api\/brand\//.test(file) ? '/brand' : '', found = asked(text(path.join(root, file)), PATH)
      left += found.skipped.length
      for (const [at, sorts] of found.out) {
        const url = `${server}${API_ROOT}${prefix}${at}`
        const res = await fetch(url, { headers: { Authorization: `Bearer ${bearer}` } })
        count++
        const body = res.headers.get('content-type')?.includes('json') ? await res.json() : null
        for (const key of leaked(body, SIDES[person.name])) problems.push(`${person.name} asked GET ${prefix}${at} and was sent ${key}. Found in ${file}.`)
        if (!sorts || !res.ok) continue
        for (const side of ['cost', 'sell', 'margin'].filter((s) => SIDES[person.name].test(s))) {
          const tried = await fetch(`${url}?sort=${side}`, { headers: { Authorization: `Bearer ${bearer}` } })
          count++
          if (tried.ok) problems.push(`${person.name} sorted GET ${prefix}${at} by ${side} and was answered ${tried.status}. A sort of a side a person does not see is refused.`)
        }
      }
    }
  }
  return { problems, asked: count, skipped: left }
}

if (started(import.meta)) {
  const r = await leaks({ root: process.cwd(), server: process.env.FP_SERVER, workbench: process.env.FP_WORKBENCH, logins: { brand: process.env.FP_BRAND, merchant: process.env.FP_MERCHANT, view_only: process.env.FP_VIEW_ONLY } })
  for (const p of r.problems) console.log(p)
  console.log(r.problems.length ? `leaks: ${r.problems.length} to fix` : `leaks: ok (${r.asked} answers read, ${r.skipped} addresses with a parameter left to the behaviour tests)`)
  process.exit(r.problems.length ? 1 : 0)
}
