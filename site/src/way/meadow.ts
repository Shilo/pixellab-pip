import { drawHouse, drawMeadow } from '../yard/scenery'
import { blades, cleanTerrain, distance, random, terrain } from '../yard/terrain'
import type { Point } from '../yard/terrain'
import type { Scene } from './scenes'

interface Meadow {
  width: number
  height: number
  scenes: Scene[]
  trail: Point[]
  /** Where the yard's trail comes out. */
  exit: number
  phone: boolean
  dark: boolean
}

export function paintMeadow(ctx: CanvasRenderingContext2D, image: CanvasImageSource, { width, height, scenes, trail, exit, phone, dark }: Meadow) {
  const rough = (n: number) => Math.round(Math.sin(n / 27) * 4 + random(n, 27) * 4)
  const bands = phone ? scenes.map(s => [s.top, s.top + s.height] as const) : [[0, height] as const]
  const right = (y: number) => (phone ? width : width - 9 - rough(y) - Math.round(Math.sin(y / 71) * 4))
  ctx.save()
  ctx.beginPath()
  // Torn edges: at both ends of each band, and on wide screens along the text.
  for (const [top, bottom] of bands)
    for (let x = 0; x < width; x++) {
      const from = phone ? top + 11 + rough(x) : top
      ctx.rect(x, from, 1, bottom - 11 - rough(x + 19) - from)
    }
  ctx.clip()
  if (!phone) {
    ctx.beginPath()
    for (let y = 0; y < height; y++) ctx.rect(0, y, right(y), 1)
    ctx.clip()
  }
  const lines = [trail, ...scenes.flatMap(s => s.paths)]
  const worn = (x: number, y: number) =>
    lines.some(line => line.some(p => (p.x - x) ** 2 + (p.y - y) ** 2 < 169)) ||
    scenes.some(s => s.pockets.some(p => ((x - p.x) / p.rx) ** 2 + ((y - p.y) / p.ry) ** 2 < 1))
  const grass = cleanTerrain(width, height, (x, y) => !worn(x, y))
  // The first row of corners is the last row of the yard.
  terrain(ctx, image, width, height, (x, y) => (!phone && y === 0 ? Math.abs(x - exit) > 13 : grass(x, y)))
  prints(ctx, trail, dark)
  const tile = (n: number) => Math.floor(n / 16) * 16
  const busy = (x: number, y: number) =>
    [0, 16].some(dx => [0, 16].some(dy => !grass(tile(x) + dx, tile(y) + dy))) ||
    lines.some(line => line.some(p => (p.x - x) ** 2 + (p.y - y) ** 2 < 484)) ||
    scenes.some(s => s.keep.some(k => x > k.x - 12 && x < k.x + k.width + 12 && y > k.y - 8 && y < k.y + k.height + 16))
  drawMeadow(ctx, width, 0, height, dark, busy)
  const home = scenes.at(-1)!
  drawHouse(ctx, home.pip, false, dark)
  ctx.restore()

  const colors = dark ? ['#fff', '#a6a29e'] : ['#b7cc6b', '#8da551', '#c5d77e']
  const color = (r: number) => (ctx.fillStyle = colors[Math.floor(r * colors.length)]!)
  for (const [top, bottom] of bands)
    for (let x = 0; x < width; x += 2) {
      const r = random(x, 27 + top)
      color(r)
      if (phone) blades(ctx, x, top + 13 + rough(x), 3 + Math.floor(r * 8), (r - 0.5) * 6)
      if (phone || x < right(bottom)) blades(ctx, x, bottom - 10 - rough(x + 19), 3 + Math.floor(r * 7), (r - 0.5) * 5)
    }
  if (!phone)
    for (let y = 2; y < height - 14; y += 2) {
      const r = random(y, 91)
      color(r)
      const length = 2 + Math.floor(r * 6)
      for (let i = 0; i < length; i++) ctx.fillRect(right(y) + i - 1, Math.round(y - (i * i) / 7), 1, 1)
    }
}

/** Paw prints, left and right of the middle of the trail. */
function prints(ctx: CanvasRenderingContext2D, trail: Point[], dark: boolean) {
  ctx.fillStyle = dark ? '#5d5560' : '#d3b482'
  for (let i = 6, side = 1; i < trail.length - 6; i += 7, side = -side) {
    const p = trail[i]!
    const next = trail[i + 4]!
    const long = distance(p, next) || 1
    const x = Math.round(p.x + ((next.y - p.y) / long) * 4 * side)
    const y = Math.round(p.y - ((next.x - p.x) / long) * 4 * side)
    ctx.fillRect(x - 1, y, 3, 2)
    ctx.fillRect(x - 2, y - 2, 1, 1)
    ctx.fillRect(x, y - 3, 1, 1)
    ctx.fillRect(x + 2, y - 2, 1, 1)
  }
}
