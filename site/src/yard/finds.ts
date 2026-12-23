import { errandById } from './errands'
import { frameAt } from './images'
import { random, terrain } from './terrain'
import type { loadGif } from './images'
import type { Point } from './terrain'
import type { ErrandId, Rect } from './types'

type Frames = Awaited<ReturnType<typeof loadGif>>
type FindSize = 'phone' | 'compact' | 'wide'

// Each number refers to one native cell in the recorded inventory sheet.
const treasures = [18, 31, 32, 33, 19, 40, 41, 43, 44, 58, 59, 62]
const pocketTreasures = [18, 31, 32, 40, 43, 62]

export function showFind(
  ctx: CanvasRenderingContext2D, id: ErrandId, at: Point, size: FindSize,
  time: number, image?: CanvasImageSource, frames?: Frames, box?: (rect: Rect) => void,
) {
  if (id === 'aura' || id === 'pip') image = (frames && frameAt(frames, time)) ?? image
  const { x, y } = at
  const source = image
  const wide = size === 'wide'
  const phone = size === 'phone'
  const tile = (sx: number, sy: number, w: number, h: number, dx: number, dy: number, scale = 1) => {
    const rect = { x: Math.round(dx), y: Math.round(dy), width: w * scale, height: h * scale }
    box?.(rect)
    if (source) ctx.drawImage(source, sx, sy, w, h, rect.x, rect.y, rect.width, rect.height)
  }

  switch (id) {
    case 'aura': {
      // Fire, arcane, holy and lightning from the same recorded run.
      const neighbours = wide
        ? [[1, -86, -34], [10, -86, 34], [9, 86, -34], [4, 86, 34]]
        : phone ? [[1, 0, 62]] : [[1, -51, 24], [10, 47, 25], [4, 22, -45]]
      for (const [cell, dx, dy] of neighbours as [number, number, number][]) {
        tile(cell % 4 * 64, Math.floor(cell / 4) * 64, 64, 64, x + dx - 32, y + dy - 32)
      }
      const scale = wide ? 2 : 1
      tile(192, 0, 64, 64, x - 32 * scale, y - 35 * scale, scale)
      break
    }
    case 'chest': {
      const selected = wide ? treasures : pocketTreasures
      const columns = wide ? 4 : 3
      for (const [i, cell] of selected.entries()) {
        const dx = (wide ? x + 49 : phone ? x : x + 34) + (i % columns - (columns - 1) / 2) * 32 - 16
        const dy = (wide ? y - 48 : phone ? y + 1 : y - 32) + Math.floor(i / columns) * 32
        tile(cell % 8 * 32, Math.floor(cell / 8) * 32, 32, 32, dx, dy)
      }
      tile(128, 224, 32, 32, x - (phone ? 32 : 77), y - (phone ? 67 : 31), 2)
      break
    }
    case 'swordsman': {
      const poses = [1, 0, 1, 2]
      const column = poses[Math.floor(time / 250) % poses.length]!
      const spread = wide ? 42 : 32
      const positions = [[0, 35], [-spread, 0], [spread, 0], [0, -37]]
      for (const [row, point] of positions.entries()) {
        const [dx, dy] = point as [number, number]
        tile(column * 48, row * 48, 48, 48, x + dx - 24, y + dy - 24)
      }
      break
    }
    case 'fox': {
      const count = wide ? 24 : 10
      for (let i = 0; i < count; i++) {
        const cell = i + 1
        const dx = (phone ? x : x + 36) + (i % 5 - 2) * 18 - 8
        const dy = (wide ? y - 45 : phone ? y + 3 : y - 18) + Math.floor(i / 5) * 18
        tile(cell % 5 * 16, Math.floor(cell / 5) * 16, 16, 16, dx, dy)
      }
      tile(0, 0, 16, 16, x - (phone ? 24 : 68), y - (phone ? 54 : 29), 3)
      break
    }
    case 'tileset': {
      const meadow = wide ? 96 : 64
      const left = x - (wide ? 84 : phone ? meadow / 2 : 77)
      const top = y - (phone ? 48 : 32)
      box?.({ x: left, y: top, width: meadow, height: 64 })
      if (source) terrain(ctx, source, meadow, 64, (gx, gy) => {
        const across = gx / 16
        return gy < 16 || gy > 48 || (across + gy / 16) % 5 === 0 || random(gx, gy) > .83
      }, left, top)
      tile(0, 0, 64, 64, x + (wide ? 18 : phone ? -32 : 4), y + (phone ? 23 : -32))
      break
    }
    case 'pip': {
      const scale = phone ? 1 : 2
      const width = errandById.pip.file.width
      const height = errandById.pip.file.height
      tile(0, 0, width, height, x - width * scale / 2, y - height * scale / 2, scale)
      break
    }
  }
}
