import { distance, random } from './terrain'
import type { Point } from './terrain'

export const departure = 135
export const returning = 350
export const crossing = 1100
export const arrival = 265

export function trailProgress(time: number, duration = crossing) {
  const progress = Math.max(0, Math.min(1, time / duration))
  return progress * progress * (3 - 2 * progress)
}

const tuft = [
  '.....+.......',
  '.....++......',
  '..+..+*..+...',
  '..++.+*=.+...',
  '..+*.+*=++...',
  '...*++*=*=...',
  '.+.=*+**=*...',
  '.++=****=*=..',
  '..*=******=..',
  '..=*****=*+..',
  '...****=**...',
  '...=*****=...',
  '....=====....',
]
const smallTuft = [
  '...+.....',
  '...+*.+..',
  '.+.+*=+..',
  '.++**=*..',
  '..=****=.',
  '..=***=..',
  '...===...',
]
const tallTuft = [
  '.......+.....',
  '..+....*.....',
  '..+*...*=.+..',
  '...=*..*=.+*.',
  '...=**+*=+=..',
  '.+..***=**=..',
  '.++.=*****=..',
  '..+****=**=..',
  '..=*******=..',
  '...=*****=...',
  '....=====....',
]
const bends = [0, 2, 5, -2, 1, 0]
const day = ['#566e39', '#7f984b', '#9fb55a', '#c5d77e']
const night = ['#fff', '#060506', '#17121a', '#fff']

function bitmap(shape: string[], bend: number) {
  const ink = new Map<string, { x: number; y: number; color: number }>()
  const border = new Map<string, { x: number; y: number; color: number }>()
  for (const [row, line] of shape.entries()) {
    const lean = Math.round(bend * (1 - row / (shape.length - 1)) ** 1.6)
    for (const [col, mark] of [...line].entries()) {
      if (mark === '.') continue
      const x = col - Math.floor(line.length / 2) + lean
      const y = row - shape.length
      ink.set(`${x},${y}`, { x, y, color: '=*+'.indexOf(mark) + 1 })
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]] as const) {
        border.set(`${x + dx},${y + dy}`, { x: x + dx, y: y + dy, color: 0 })
      }
    }
  }
  for (const key of ink.keys()) border.delete(key)
  return [...border.values(), ...ink.values()]
}

const shapes = [smallTuft, tallTuft, tuft]
const right = shapes.map(shape => bends.map(bend => bitmap(shape, bend)))
const left = shapes.map(shape => bends.map(bend => bitmap(shape, -bend)))

export function drawTuft(
  ctx: CanvasRenderingContext2D, x: number, y: number, dark: boolean,
  stage = 0, west = false, variety = 1, emergence = 1,
) {
  const colors = dark ? night : day
  const buried = Math.round((1 - emergence) * shapes[variety]!.length)
  for (const pixel of (west ? left : right)[variety]![stage]!) {
    if (pixel.y + buried > 0) continue
    ctx.fillStyle = colors[pixel.color]!
    ctx.fillRect(Math.round(x) + pixel.x, Math.round(y) + pixel.y + buried, 1, 1)
  }
}

export function drawRustle(
  ctx: CanvasRenderingContext2D, trail: Point[], end: number, dark: boolean, reversed: boolean,
) {
  const head = trail[end]
  if (!head) return
  const before = trail[Math.max(0, end - 5)]!
  const after = trail[Math.min(trail.length - 1, end + 5)]!
  const length = Math.max(1, distance(before, after))
  const direction = reversed ? -1 : 1
  const dx = (after.x - before.x) / length * direction
  const dy = (after.y - before.y) / length * direction
  const rootX = Math.floor(head.x / 9) * 9
  const rootY = Math.floor(head.y / 9) * 9

  // A clump remains rooted through the lean, bow, whip, overshoot and settle.
  for (let row = -3; row <= 3; row++) {
    for (let col = -3; col <= 3; col++) {
      const gridX = rootX + col * 9
      const gridY = rootY + row * 9
      const seed = random(gridX, gridY)
      const x = gridX + Math.round(seed * 4) - 2
      const y = gridY + Math.round(random(gridY, gridX) * 4) - 2
      const px = x - head.x
      const py = y - head.y
      const along = px * dx + py * dy
      const across = px * dy - py * dx
      const span = along < 0 ? 11 : 18
      if (Math.hypot((along - 1) / 24, across / span) > 1 || seed < (along < -7 ? .52 : .12)) continue
      const stage = Math.min(5, Math.max(0, Math.floor((20 - along) / 8)))
      const variety = Math.abs(across) > 10 || seed < .21 ? 0 : seed > .56 ? 2 : 1
      const emergence = Math.max(.15, Math.min(1, (26 - along) / 17, (along + 29) / 16))
      drawTuft(ctx, x, y, dark, stage, Math.abs(dx) > .25 ? dx > 0 : across < 0, variety, emergence)
    }
  }

  for (let i = 0; i < 5; i++) {
    const past = trail[end - direction * (i * 3 + 1)]
    if (!past) break
    const drift = (random(i, 13) - .5) * 54
    const lift = Math.sin((i + 1) / 6 * Math.PI) * (10 + random(i, 15) * 8)
    const x = Math.round(past.x + dy * drift)
    const y = Math.round(past.y - dx * drift - lift)
    ctx.fillStyle = dark ? '#fff' : '#705042'
    ctx.fillRect(x - 1, y, 4, 2)
    ctx.fillRect(x, y - 1, 2, 4)
    ctx.fillStyle = dark ? '#211c24' : i % 3 ? '#e8d3ac' : '#b9cd6d'
    ctx.fillRect(x, y, 2, 2)
  }
}

export function drawPuff(ctx: CanvasRenderingContext2D, center: Point, amount: number, dark: boolean) {
  const radius = 4 + 21 * Math.sqrt(amount)
  for (let i = 0; i < 20; i++) {
    const angle = i * Math.PI / 10
    const seed = random(i, 19)
    const size = Math.floor((1 - amount) * (3 + seed * 4))
    if (size < 1 || seed < amount * .55) continue
    ctx.fillStyle = dark ? (i % 3 ? '#f4e8d7' : '#a695ac') : (i % 3 ? '#f7e6c6' : '#cfb294')
    const x = Math.round(center.x + Math.cos(angle) * radius * (.75 + seed * .45))
    const y = Math.round(center.y + Math.sin(angle) * radius * .72 - amount * 9)
    ctx.fillRect(x - size, y, size * 2, size)
    ctx.fillRect(x - size + 1, y - 1, Math.max(1, size * 2 - 2), 1)
  }
}
