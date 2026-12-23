import { blades, distance, random } from './terrain'
import type { Point } from './terrain'

export const departure = 135
export const returning = 350
export const crossing = 1100
export const arrival = 265

export function trailProgress(time: number, duration = crossing) {
  const progress = Math.max(0, Math.min(1, time / duration))
  return progress * progress * (3 - 2 * progress)
}

export function drawRustle(
  ctx: CanvasRenderingContext2D, trail: Point[], end: number, night: boolean, reversed: boolean,
) {
  const head = trail[end]
  if (!head) return
  const before = trail[Math.max(0, end - 4)]!
  const after = trail[Math.min(trail.length - 1, end + 4)]!
  const length = Math.max(1, distance(before, after))
  const direction = reversed ? -1 : 1
  const dx = (after.x - before.x) / length * direction
  const dy = (after.y - before.y) / length * direction
  const poses = [0, .66, 1, -.40, .16, 0]
  // Tufts are rooted to a world grid. Passing the front bends them over;
  // overshoot and rebound play out behind the front without moving the roots.
  const rootX = Math.floor(head.x / 5) * 5
  const rootY = Math.floor(head.y / 5) * 5
  for (let y = rootY - 28; y <= rootY + 28; y += 5) {
    for (let x = rootX - 28; x <= rootX + 28; x += 5) {
      const px = x - head.x
      const py = y - head.y
      const along = px * dx + py * dy
      const across = Math.abs(px * dy - py * dx)
      const seed = random(x, y)
      const breadth = 18 + seed * 3
      if (along > 14 || along < -27 || across > breadth || seed < .17) continue
      const phase = (14 - along) / 41 * (poses.length - 1)
      const stage = Math.floor(phase)
      const bend = (poses[stage] ?? 0) * (1 - phase + stage) + (poses[stage + 1] ?? 0) * (phase - stage)
      const strength = Math.max(0, 1 - (across / breadth) ** 2)
      const lean = (dx * 8 + (px < 0 ? -2 : 2)) * bend * strength
      const rise = 1 + Math.round(Math.abs(bend) * strength * (6 + seed * 8))
      const root = y + Math.round(dy * bend * strength * 3)
      ctx.fillStyle = night ? '#000' : '#273023'
      for (let edge = -1; edge <= 1; edge++) blades(ctx, x + edge, root, rise + 1, lean)
      ctx.fillStyle = night ? (seed > .35 ? '#fff' : '#c8bac8') : (seed > .5 ? '#c9dd82' : '#8cb346')
      blades(ctx, x, root, rise, lean)
      blades(ctx, x + 2, root, Math.max(1, rise - 3), lean + 2)
    }
  }
  for (let i = 0; i < 16; i++) {
    const past = trail[end - direction * i * 2]
    if (!past) break
    const drift = random(i, 13) - .5
    const rise = Math.sin(i / 16 * Math.PI) * (8 + random(i, 15) * 9)
    const x = Math.round(past.x + dy * drift * (17 + i))
    const y = Math.round(past.y - dx * drift * (17 + i) - rise)
    ctx.fillStyle = night ? '#000' : '#30211d'
    ctx.fillRect(x - 1, y - 1, 4, 3)
    ctx.fillStyle = night ? '#e7dde7' : (i % 3 ? '#bd907b' : '#c9db83')
    ctx.fillRect(x, y, 2, i % 3 ? 1 : 2)
  }
}

export function drawPuff(ctx: CanvasRenderingContext2D, center: Point, amount: number, night: boolean) {
  const radius = 4 + 21 * Math.sqrt(amount)
  for (let i = 0; i < 20; i++) {
    const angle = i * Math.PI / 10
    const seed = random(i, 19)
    const size = Math.floor((1 - amount) * (3 + seed * 4))
    if (size < 1 || seed < amount * .55) continue
    ctx.fillStyle = night ? (i % 3 ? '#f4e8d7' : '#a695ac') : (i % 3 ? '#f7e6c6' : '#cfb294')
    const x = Math.round(center.x + Math.cos(angle) * radius * (.75 + seed * .45))
    const y = Math.round(center.y + Math.sin(angle) * radius * .72 - amount * 9)
    ctx.fillRect(x - size, y, size * 2, size)
    ctx.fillRect(x - size + 1, y - 1, Math.max(1, size * 2 - 2), 1)
  }
}
