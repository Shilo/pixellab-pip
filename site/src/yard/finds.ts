import { errandById } from './errands'
import { frameAt } from './images'
import { random, terrain } from './terrain'
import type { loadGif } from './images'
import type { Point } from './terrain'
import type { ErrandId, Theme } from './types'

type Frames = Awaited<ReturnType<typeof loadGif>>

export function showFind(
  ctx: CanvasRenderingContext2D, id: ErrandId, at: Point, phone: boolean,
  theme: Theme, time: number, image?: CanvasImageSource, frames?: Frames,
) {
  if (id === 'aura') image = frames && frameAt(frames, time) || image
  if (id === 'pip') image = frames && frameAt(frames, time) || image
  if (!image) return
  const { x, y } = at
  const size = id === 'pip' ? 27 : phone ? 44 : 74
  ctx.fillStyle = theme === 'dark' ? '#201521' : '#b89775'
  for (let row = -12; row <= 12; row++) {
    const reach = Math.round(size * Math.sqrt(1 - (row / 13) ** 2))
    ctx.fillRect(x - reach, y + 36 + row, reach * 2, 1)
  }
  const source = image
  const tile = (sx: number, sy: number, w: number, h: number, dx: number, dy: number, scale = 1) => {
    ctx.drawImage(source, sx, sy, w, h, Math.round(dx), Math.round(dy), w * scale, h * scale)
  }

  switch (id) {
    case 'aura': {
      const preview = phone ? 18 : 17
      // Ice is slot four. The other fifteen source cells orbit it in sheet order.
      for (let i = 0; i < 15; i++) {
        const cell = i < 3 ? i : i + 1
        const angle = Math.PI * 2 * i / 15 - Math.PI / 2
        const dx = Math.round(x + (phone ? Math.cos(angle) * 51 : i < 8 ? -76 : 76) - preview / 2)
        const dy = Math.round(y + (phone ? Math.sin(angle) * 42 : (i % 8 - 3.5) * 16) - preview / 2)
        ctx.drawImage(source, cell % 4 * 64, Math.floor(cell / 4) * 64, 64, 64, dx, dy, preview, preview)
      }
      const scale = phone ? 1 : 2
      tile(192, 0, 64, 64, x - 32 * scale, y - 35 * scale, scale)
      break
    }
    case 'chest': {
      const step = 11
      for (let i = 0; i < 64; i++) {
        if (i === 60) continue
        const col = i % 8
        const row = Math.floor(i / 8)
        // The full grid is laid out behind the enlarged chest.
        const dx = (phone ? x : x + 40) + (col - 3.5) * step - step / 2
        const dy = (phone ? y - 11 : y - 44) + row * step
        ctx.drawImage(source, col * 32, row * 32, 32, 32, Math.round(dx), Math.round(dy), step, step)
      }
      tile(128, 224, 32, 32, x - (phone ? 32 : 73), y - (phone ? 70 : 35), 2)
      break
    }
    case 'swordsman': {
      const order = [1, 0, 1, 2]
      const column = order[Math.floor(time / 250) % order.length]!
      const step = phone ? 22 : 41
      for (let row = 0; row < 4; row++) {
        const dx = x + (row - 1.5) * step
        const dy = y + (row % 2 ? 11 : -14)
        tile(column * 48, row * 48, 48, 48, dx - 24, dy - 24)
      }
      break
    }
    case 'fox': {
      const step = phone ? 14 : 17
      for (let i = 1; i < 25; i++) {
        const col = i % 5
        const row = Math.floor(i / 5)
        const dx = (phone ? x : x + 43) + (col - 2) * step - 8
        tile(col * 16, row * 16, 16, 16, dx, (phone ? y - 12 : y - 43) + row * step)
      }
      tile(0, 0, 16, 16, x - (phone ? 24 : 68), y - (phone ? 63 : 29), 3)
      break
    }
    case 'tileset': {
      const meadow = phone ? 64 : 96
      terrain(ctx, source, meadow, 64, (gx, gy) => {
        const across = gx / 16
        return gy < 16 || gy > 48 || (across + gy / 16) % 5 === 0 || random(gx, gy) > .83
      }, x - (phone ? meadow / 2 : 84), y - (phone ? 48 : 32))
      tile(0, 0, 64, 64, x + (phone ? -32 : 18), y + (phone ? 23 : -32))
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
