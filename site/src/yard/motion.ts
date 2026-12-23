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
const bends = [0, 2, 5, -2, 1, 0]
const day = ['#293628', '#69833f', '#97b754', '#e0e99e']
const night = ['#fff', '#060506', '#17121a', '#fff']

function bitmap(bend: number) {
  const ink = new Map<string, { x: number; y: number; color: number }>()
  const border = new Map<string, { x: number; y: number; color: number }>()
  for (const [row, line] of tuft.entries()) {
    const lean = Math.round(bend * (1 - row / (tuft.length - 1)) ** 1.6)
    for (const [col, mark] of [...line].entries()) {
      if (mark === '.') continue
      const x = col - 6 + lean
      const y = row - tuft.length
      ink.set(`${x},${y}`, { x, y, color: '=*+'.indexOf(mark) + 1 })
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]] as const) {
        border.set(`${x + dx},${y + dy}`, { x: x + dx, y: y + dy, color: 0 })
      }
    }
  }
  for (const key of ink.keys()) border.delete(key)
  return [...border.values(), ...ink.values()]
}

const right = bends.map(bitmap)
const left = bends.map(bend => bitmap(-bend))

export function drawTuft(ctx: CanvasRenderingContext2D, x: number, y: number, dark: boolean, stage = 0, west = false) {
  const colors = dark ? night : day
  for (const pixel of (west ? left : right)[stage]!) {
    ctx.fillStyle = colors[pixel.color]!
    ctx.fillRect(Math.round(x) + pixel.x, Math.round(y) + pixel.y, 1, 1)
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
      if (Math.hypot((along + 6) / 22, across / 15) > 1 || seed < .15) continue
      const stage = Math.min(5, Math.max(0, Math.floor((16 - along) / 7)))
      drawTuft(ctx, x, y, dark, stage, Math.abs(dx) > .25 ? dx > 0 : across < 0)
    }
  }

  for (let i = 0; i < 5; i++) {
    const past = trail[end - direction * (i * 3 + 1)]
    if (!past) break
    const drift = (random(i, 13) - .5) * 54
    const lift = Math.sin((i + 1) / 6 * Math.PI) * (10 + random(i, 15) * 8)
    const x = Math.round(past.x + dy * drift)
    const y = Math.round(past.y - dx * drift - lift)
    ctx.fillStyle = dark ? '#fff' : '#352823'
    ctx.fillRect(x - 1, y, 4, 2)
    ctx.fillRect(x, y - 1, 2, 4)
    ctx.fillStyle = dark ? '#211c24' : i % 3 ? '#bd907b' : '#c9db83'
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
