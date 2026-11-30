import { execFileSync } from 'node:child_process'
import { expect, test } from '@playwright/test'
import { resolve } from '@/platform/state/define'
import { STATE_MAPS, mapFor, type StateEntity } from '@/platform/state/registry'

/** Where the sealed database keeps the values a map reads. prefix: the store's name before the value, where several stores feed one map. later: a table that a migration of the platform brings; it is read from the day it is there. */
interface Source { map: StateEntity; table: string; column: string; prefix?: string; later?: true }
const SOURCES: readonly Source[] = [
  { map: 'booking', table: 'campaign_creators', column: 'stage' },
  { map: 'proposal', table: 'campaign_proposals', column: 'status' },
  { map: 'campaign', table: 'campaigns', column: 'status' },
  { map: 'app_campaign', table: 'campaigns', column: 'status' },
  { map: 'participant', table: 'fa_campaign_participants', column: 'status' },
  { map: 'creator', table: 'influencer_database', column: 'status' },
  { map: 'analytics', table: 'influencer_database', column: 'analytics_status' },
  { map: 'duplicate', table: 'platform.creator_suspects', column: 'status', later: true },
  { map: 'invoice', table: 'campaign_invoices', column: 'status' },
  { map: 'payable', table: 'creator_payables', column: 'status' },
  { map: 'payable', table: 'payout_run_items', column: 'status' },
  { map: 'payout_run', table: 'payout_runs', column: 'status' },
  { map: 'log_entry', table: 'work_requests', column: 'status' },
  { map: 'casting', table: 'open_calls', column: 'status' },
  { map: 'seat', table: 'open_call_conversations', column: 'state' },
  { map: 'review_item', table: 'campaign_content_items', column: 'status', prefix: 'content:' },
  { map: 'review_item', table: 'fa_deliverables', column: 'content_status', prefix: 'app:' },
  { map: 'review_item', table: 'fa_deliverables', column: 'status', prefix: 'app:' },
  { map: 'review_item', table: 'ugc_videos', column: 'status', prefix: 'ugc:' },
  { map: 'deal', table: 'crm_deals', column: 'stage' },
  { map: 'brief', table: 'brand_briefs', column: 'status' },
  { map: 'approval', table: 'pending_actions', column: 'status' },
  { map: 'approval', table: 'platform.submissions', column: 'status', later: true },
  { map: 'merchant_lead', table: 'partner_leads', column: 'status' },
  { map: 'quote', table: 'merchant_quote_requests', column: 'status' },
  { map: 'enrolment', table: 'enrolment_links', column: 'status' },
  { map: 'agent_thread', table: 'fa_agent_threads', column: 'status' },
  { map: 'withdrawal', table: 'fa_withdrawals', column: 'status' },
  { map: 'receipt_claim', table: 'fa_receipt_scans', column: 'status' },
  { map: 'contract_payment', table: 'mor_creator_payments', column: 'status' },
  { map: 'contract_payment', table: 'mor_payment_batches', column: 'status' },
  { map: 'agreement_paper', table: 'mor_creator_payments', column: 'agreement_status' },
  { map: 'broadcast', table: 'whatsapp_broadcasts', column: 'status' },
]
/** Maps the server computes: no column holds their values. */
const COMPUTED: readonly StateEntity[] = ['live_day', 'visit', 'merchant', 'share_link', 'client']

/** The sealed database, in its own container, refusing every write. */
function ask(sql: string): string[] {
  const run = ['exec', '-e', 'PGOPTIONS=-c default_transaction_read_only=on', process.env.FP_DB ?? 'fp-db', 'psql', '-U', 'postgres', '-d', process.env.FP_DB_NAME ?? 'following', '-v', 'ON_ERROR_STOP=1', '-At', '-c', sql]
  return execFileSync('docker', run, { encoding: 'utf8' }).split(/\r?\n/).filter((l) => l !== '')
}
/** Names are ours and simple: nothing is ever put into a query that is not one. */
const plain = (name: string): string => { expect(name).toMatch(/^[a-z_]+(\.[a-z_]+)?$/); return name }
/** What the constraints and the default of the column allow, and what its rows hold. null: the table is not there yet. */
function valuesOf(s: Source): string[] | null {
  const table = plain(s.table), column = plain(s.column)
  if (ask(`SELECT coalesce(to_regclass('${table}')::text, '')`).length === 0) return null
  const at = `a.attrelid = '${table}'::regclass AND a.attname = '${column}' AND NOT a.attisdropped`
  expect(ask(`SELECT a.attname FROM pg_attribute a WHERE ${at}`), `${table} has no column ${column}`).toEqual([column])
  const checks = ask(`SELECT m[1] FROM pg_attribute a JOIN pg_constraint c ON c.conrelid = a.attrelid AND c.contype = 'c' AND c.conkey = ARRAY[a.attnum], regexp_matches(pg_get_constraintdef(c.oid), '''([^'']+)''', 'g') m WHERE ${at}`)
  const standard = ask(`SELECT m[1] FROM pg_attribute a JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum, regexp_matches(pg_get_expr(d.adbin, d.adrelid), '''([^'']+)''') m WHERE ${at}`)
  const rows = ask(`SELECT DISTINCT ${column}::text FROM ${table} WHERE ${column} IS NOT NULL`)
  return [...new Set([...checks, ...standard, ...rows])].sort()
}

test.describe('states against the sealed database', () => {
  for (const s of SOURCES) {
    test(`${s.map}: every value of ${s.table}.${s.column} has a state`, () => {
      const values = valuesOf(s)
      if (values === null) { expect(s.later, `${s.table} is gone`).toBe(true); return }
      expect(values.length, `nothing could be read of ${s.table}.${s.column}`).toBeGreaterThan(0)
      expect(values.filter((v) => resolve(mapFor(s.map), (s.prefix ?? '') + v)?.known !== true)).toEqual([])
    })
  }
  test('every map has its column, or is computed', () => {
    const read = new Set<string>([...SOURCES.map((s) => s.map), ...COMPUTED])
    expect(Object.keys(STATE_MAPS).filter((m) => !read.has(m))).toEqual([])
    expect(COMPUTED.filter((m) => SOURCES.some((s) => s.map === m))).toEqual([])
  })
})
test('no state moves to itself, and every move and value ends in a state of its map', () => {
  for (const map of Object.values(STATE_MAPS).map((m) => mapFor(m.entity))) {
    expect(map).not.toBeNull()
    if (map === null) continue
    for (const key of map.order) {
      const to = Object.keys(map.states[key]?.moves ?? {})
      expect(to.filter((t) => t === key), `${map.entity}.${key} moves to itself`).toEqual([])
      expect(to.filter((t) => !map.order.includes(t)), `${map.entity}.${key}`).toEqual([])
    }
    expect(Object.values(map.from).filter((t) => !map.order.includes(t)), map.entity).toEqual([])
  }
})
