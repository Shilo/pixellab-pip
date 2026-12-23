import type { Point } from './terrain'
import { trace } from './terrain'
import type { ErrandId } from './types'

const snap = (n: number) => Math.round((n - 8) / 16) * 16 + 8

function gridTrace(vertices: Point[]) {
  return trace(vertices.map(({ x, y }) => ({ x: snap(x), y: snap(y) })))
}

export function makeTrail(
  id: ErrandId, home: Point, find: Point, width: number, top: number, bottom: number, phone: boolean,
) {
  const start = snap(phone ? 8 : home.x)
  const base = snap(home.y + (phone ? 24 : 31))
  const end = snap(find.x - 20)
  const high = snap(Math.max(top + 20, home.y - 36))
  const low = snap(Math.min(bottom - 15, base + 45))
  const at = (x: number, y: number) => ({ x, y })
  const elbow = (x: number, y: number, toX: number, toY: number) => [at(x, y), at(toX, y), at(toX, toY)]

  if (phone) {
    const mid = snap(home.x + 28)
    if (id === 'pip') {
      const lane = snap(width - 32)
      const skirt = snap(bottom - 39)
      return gridTrace([
        at(home.x, base), at(mid, base), at(mid, skirt), at(lane, skirt),
        at(lane, 43), at(mid, 43), at(mid, base), at(home.x, base),
      ])
    }
    if (id === 'fox') {
      const skirt = snap(bottom - 24)
      const lane = snap(width - 29)
      return gridTrace([
        at(home.x, base), at(start, base), at(start, skirt),
        at(lane, skirt), at(lane, find.y + 52), at(end, find.y + 52),
      ])
    }
    if (id === 'tileset') return gridTrace([at(home.x, base), at(end, base)])
    const row = id === 'chest' ? find.y + 22 : id === 'aura' ? find.y + 26 : find.y
    return gridTrace([...elbow(home.x, base, mid, row), at(end, row)])
  }

  if (id === 'pip') {
    const outer = snap(width * .68)
    return gridTrace([at(start, base), at(outer, base), at(outer, high), at(start, high), at(start, base)])
  }
  if (id === 'tileset') return gridTrace([at(start, base), at(end, base)])
  if (id === 'chest') {
    const a = snap(start + (end - start) * .29)
    const b = snap(start + (end - start) * .60)
    const row = snap((low + high) / 2)
    return gridTrace([at(start, base), at(start, high), at(a, high), at(a, row), at(b, row), at(b, low), at(end, low)])
  }
  if (id === 'aura') {
    const a = snap(start + (end - start) * .22)
    const b = snap(start + (end - start) * .56)
    const c = snap(start + (end - start) * .83)
    const row = snap(Math.max(high + 50, base))
    return gridTrace([
      ...elbow(start, base, a, high), at(b, high), at(b, row),
      at(c, row), at(c, base), at(end, base),
    ])
  }
  if (id === 'swordsman') {
    return gridTrace([...elbow(start, base, snap((start + end) / 2), find.y), at(find.x, find.y)])
  }
  const left = snap(Math.max(54, start - 42))
  const join = snap(Math.max(start + 48, find.x - 96))
  return gridTrace([
    at(start, base), at(left, base), at(left, high),
    at(join, high), at(join, find.y), at(end, find.y),
  ])
}

export function arms(find: Point) {
  const { x, y } = find
  return [
    gridTrace([{ x: x - 52, y }, { x: x + 52, y }]),
    gridTrace([{ x, y: y - 50 }, { x, y: y + 49 }]),
  ]
}

// The rectangle includes the invisible cell edges to keep visible art a tile
// away from the turf. The corners borrow a short chamfer from the autotile.
export function clearingContains(x: number, y: number, at: Point, rx: number, ry: number) {
  const dx = Math.abs(x - at.x)
  const dy = Math.abs(y - at.y)
  const chamfer = Math.min(25, rx / 2, ry / 2)
  return dx <= rx && dy <= ry && dx + dy <= rx + ry - chamfer
}
