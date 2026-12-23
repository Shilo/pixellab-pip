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
  const start = snap(home.x + (phone ? 47 : 0))
  const base = snap(home.y + (phone ? 24 : 31))
  const end = snap(find.x - 20)
  const high = snap(Math.max(top + 20, home.y - 36))
  const low = snap(Math.min(bottom - 15, base + 45))
  const at = (x: number, y: number) => ({ x, y })
  const elbow = (x: number, y: number, toX: number, toY: number) => [at(x, y), at(toX, y), at(toX, toY)]

  if (phone) {
    const lane = snap(Math.max(start + 32, width - 26))
    const skirt = snap(bottom - 23)
    const gate = snap(Math.min(skirt - 32, find.y + (id === 'swordsman' ? 37 : 63)))
    if (id === 'pip') return gridTrace([
      at(start, base), at(lane, base), at(lane, skirt), at(start, skirt), at(start, base),
    ])
    if (id === 'tileset') return gridTrace([at(start, base), at(start, gate)])
    const turn = id === 'chest' ? snap(base + 32) : skirt
    return gridTrace([at(start, base), at(start, turn), at(lane, turn), at(lane, gate)])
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
  return gridTrace([...elbow(start, base, snap((start + end) / 2), low), at(end, low)])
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
