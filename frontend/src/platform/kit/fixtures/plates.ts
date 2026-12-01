/* Six drawn plates that stand where a photograph would in a story: a table, a street, a plate of food, a product, a room, a shore.
   No face, no address of anybody's store. Each is bytes the page already holds, so the picture rules accept it and no request is made. */
type Shape = string
const svg = (w: number, h: number, ground: string, shapes: readonly Shape[]): string =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${ground}"/>${shapes.join('')}</svg>`)}`
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 0): Shape => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const disc = (x: number, y: number, r: number, fill: string): Shape => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const path = (d: string, fill: string): Shape => `<path d="${d}" fill="${fill}"/>`

/** A cafe table seen from above: a round top, a cup, a plate, a folded paper. */
const table = svg(1080, 1350, '#d9cfc1', [disc(540, 700, 430, '#efe7da'), disc(400, 560, 120, '#ffffff'), disc(400, 560, 82, '#6b4a34'), disc(690, 800, 170, '#ffffff'), disc(690, 800, 110, '#e3b46a'), rect(300, 880, 190, 250, '#b8c4b0', 8)])
/** A street at dusk: a sky, three buildings, a road, two lit windows. */
const street = svg(1080, 1350, '#2f3a52', [rect(0, 0, 1080, 620, '#e9a777'), disc(760, 420, 120, '#f6d9a8'), rect(60, 380, 300, 700, '#394766'), rect(390, 250, 280, 830, '#2a3550'), rect(700, 470, 330, 610, '#445478'), rect(130, 520, 70, 90, '#f6d9a8'), rect(480, 420, 70, 90, '#f6d9a8'), rect(0, 1080, 1080, 270, '#1e2536')])
/** A plate of food from above: a board, a plate, three portions. */
const food = svg(1080, 1080, '#7a5a43', [rect(110, 110, 860, 860, '#a47c5c', 48), disc(540, 540, 340, '#f5efe6'), disc(450, 470, 110, '#c8553d'), disc(640, 520, 90, '#7fa650'), disc(520, 660, 80, '#e8c15a')])
/** A product on a plinth: a bottle with a label and its shadow. */
const product = svg(1080, 1350, '#e7e2ea', [rect(0, 900, 1080, 450, '#cfc8d6'), disc(540, 930, 260, '#b9b1c2'), rect(430, 420, 220, 500, '#3d3550', 36), rect(490, 300, 100, 140, '#3d3550', 12), rect(460, 560, 160, 190, '#f2eef5', 8)])
/** A room: a wall, a floor, a sofa, a lamp, a frame on the wall. */
const room = svg(1920, 1080, '#e5ddd2', [rect(0, 760, 1920, 320, '#b89f86'), rect(520, 520, 880, 300, '#5f7a76', 40), rect(480, 640, 960, 200, '#6d8a85', 40), rect(1540, 300, 20, 520, '#3b3b3b'), disc(1550, 280, 90, '#f3d48a'), rect(760, 180, 400, 260, '#ffffff', 4), rect(790, 210, 340, 200, '#c8553d', 2)])
/** A shore: a sky, a sun, the sea, sand, one parasol. */
const shore = svg(1080, 1920, '#9fd0e6', [disc(780, 420, 130, '#fbe6a2'), rect(0, 900, 1080, 380, '#3f8fb0'), path('M0 1240 Q270 1180 540 1240 T1080 1240 V1920 H0 Z', '#ecd9b0'), path('M300 1500 L560 1360 L820 1500 Z', '#d9534f'), rect(552, 1360, 16, 330, '#5b4636')])

/** In the order they are named above. A story takes the one that fits its ratio: 0, 1 and 3 are 4 by 5, 2 is square, 4 is 16 by 9, 5 is 9 by 16. */
export const PLATES: readonly [string, string, string, string, string, string] = [table, street, food, product, room, shore]
/** What a plate shows, for the alt text of a story. */
export const PLATE_NAMES: readonly [string, string, string, string, string, string] = ['A cafe table from above', 'A street at dusk', 'A plate of food', 'A bottle on a plinth', 'A room with a sofa', 'A shore with a parasol']
