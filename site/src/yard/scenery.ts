import { drawTuft } from './motion'
import { random } from './terrain'
import type { Point } from './terrain'

export function housePosition(home: Point, phone: boolean): Point {
  return phone
    ? { x: home.x + 1, y: home.y + 128 }
    : { x: Math.max(3, home.x - 108), y: home.y - 12 }
}

export function drawHouse(ctx: CanvasRenderingContext2D, home: Point, phone: boolean, dark: boolean) {
  const { x, y } = housePosition(home, phone)
  const paint = (color: string, dx: number, dy: number, w: number, h: number) => {
    ctx.fillStyle = color
    ctx.fillRect(x + dx, y + dy, w, h)
  }
  const ink = dark ? '#fff' : '#461632'
  const board = dark ? '#000' : '#c28c50'
  const roof = dark ? '#000' : '#742c56'
  const light = dark ? '#fff' : '#e4d2b5'
  const doorway = dark ? '#fff' : '#34242b'
  paint(ink, 4, 16, 36, 23)
  paint(board, 5, 18, 34, 19)
  for (const offset of [20, 25, 31, 36]) paint(light, 6, offset, 32, 1)
  for (let row = 0; row < 18; row++) {
    const width = Math.min(44, 8 + row * 2)
    const left = (44 - width) / 2
    paint(ink, left, row, width, 1)
    if (row > 1 && row < 16) paint(roof, left + 2, row, width - 4, 1)
  }
  paint(light, 8, 14, 28, 1)
  paint(ink, 14, 24, 16, 14)
  paint(ink, 16, 22, 12, 2)
  paint(doorway, 16, 25, 12, 13)
  if (dark) paint('#000', 17, 25, 10, 13)
  paint(light, 4, 39, 36, 1)
}

export function drawMeadow(
  ctx: CanvasRenderingContext2D, width: number, top: number, bottom: number, dark: boolean,
  clear: (x: number, y: number) => boolean,
) {
  const flowers = ['#e4d2b5', '#e1a155', '#3f9abe']
  for (let row = top + 15; row < bottom - 8; row += 33) {
    for (let col = 9; col < width - 9; col += 36) {
      const seed = random(col, row)
      const x = col + Math.round(seed * 18) - 9
      const y = row + Math.round(random(row, col) * 16) - 8
      if (clear(x, y) || seed < .45) continue
      if (seed > .84) {
        drawTuft(ctx, x, y, dark)
      } else {
        ctx.fillStyle = dark ? '#fff' : '#65803f'
        ctx.fillRect(x, y - 6, 1, 6)
        ctx.fillRect(x - 2, y - 3, 2, 1)
        ctx.fillRect(x + 1, y - 4, 2, 1)
        ctx.fillStyle = dark ? '#fff' : flowers[Math.floor(seed * 9) % flowers.length]!
        ctx.fillRect(x - 2, y - 8, 5, 1)
        ctx.fillRect(x - 1, y - 9, 3, 3)
        ctx.fillStyle = flowers[Math.floor(seed * 15) % flowers.length]!
        ctx.fillRect(x, y - 8, 1, 1)
      }
    }
  }
}
