/**
 * Dev fixture imagery, behind fixturesOn() only: real food posts tagging the demo brand and the
 * real brand logos, all on our CDN. Never stock scenery, never cartoon faces.
 */
const SHORTCODES = [
  'DgxfLCXtyLr', 'Dgu2-WZIMvU', 'DgtDmoKIylg', 'DgrlIVcsMAw', 'DgnkAsWsW1Y', 'DglCONKR4Hg', 'Dgkw3gKuHmw', 'DghcjxmIbQb', 'DgeGpf_KYnM', 'Dgc0ELqtMUU',
  'DgcQjlrsTjv', 'DgcPUGSMKUB', 'DgaPRUWIAOe', 'DgZmBKaMAOe', 'DgVoo4EEa7G', 'DgVFoNJoh5y', 'DgU02S-tKcO', 'DgSbs3ER6po', 'DgSKPDctNF1', 'DgPfelxNWMt',
  'DgP-omqsr1p', 'DgNYWKYheE5', 'DgLAc4Pts3g', 'DgKU4h-AWnK', 'DgJ2jdSMnjd', 'DgIk0x0uz5h', 'DgIB22ZiLi3', 'DgFfPiQxUOG', 'DYzUtrIKe8E', 'C-5OTt4MSpC',
]
export const FOOD = SHORTCODES.map((s) => `https://cdn.following.ae/ss/mentions/${s}.webp`)

/** The same seed always gives the same food image. */
export function foodPic(seed: string | number): string {
  const s = String(seed); let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return FOOD[h % FOOD.length]
}

const p = (id: string) => `https://cdn.following.ae/profiles/${id}/avatar-512.webp`
export const LOGO: Record<string, string> = {
  pizzahutuae: p('3948bb24-5399-4a8a-97a3-a13db881c3d9'), dominosuae: p('8331ca19-5244-4fef-b300-927674ffc3d6'),
  papajohnsuae: p('3948fcd2-cfab-4ac0-8d25-1bc81f29d616'), mcdonaldsuae: p('d5de4861-b022-49d7-bfad-7fd08114e10d'),
  shakeshackme: p('65dc07ab-91df-4954-be14-b4bd6816905b'),
}
