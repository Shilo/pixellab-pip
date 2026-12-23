export interface Point { x: number; y: number }

const order = [13, 10, 4, 12, 6, 8, 0, 1, 11, 3, 2, 5, 15, 14, 9, 7]

export function terrain(
  ctx: CanvasRenderingContext2D, image: CanvasImageSource,
  width: number, height: number, grass: (x: number, y: number) => boolean, x = 0, y = 0,
) {
  for (let row = 0; row < height; row += 16) {
    for (let col = 0; col < width; col += 16) {
      const mask = +grass(col, row) * 8 + +grass(col + 16, row) * 4 +
        +grass(col, row + 16) * 2 + +grass(col + 16, row + 16)
      const index = order.indexOf(mask)
      ctx.drawImage(image, (index % 4) * 16, Math.floor(index / 4) * 16, 16, 16, x + col, y + row, 16, 16)
    }
  }
}

export function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function random(x: number, y: number) {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return n - Math.floor(n)
}

export function cleanTerrain(width: number, height: number, isGrass: (x: number, y: number) => boolean) {
  const cols = Math.ceil(width / 16) + 1
  const rows = Math.ceil(height / 16) + 1
  const raw = Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => isGrass(col * 16, row * 16)))
  const clean = raw.map((line, row) => line.map((grass, col) => {
    if (!grass) return false
    const nearby = [raw[row]?.[col - 1], raw[row]?.[col + 1], raw[row - 1]?.[col], raw[row + 1]?.[col]]
    return nearby.filter(value => value === false).length < 3
  }))
  const seen = new Set<number>()
  for (let row = 1; row < rows - 1; row++) {
    for (let col = 1; col < cols - 1; col++) {
      const first = row * cols + col
      if (!clean[row]![col] || seen.has(first)) continue
      const island = [first]
      let reachesEdge = false
      seen.add(first)
      for (const pixel of island) {
        const x = pixel % cols
        const y = Math.floor(pixel / cols)
        if (x === 0 || y === 0 || x === cols - 1 || y === rows - 1) reachesEdge = true
        for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]] as const) {
          const neighbour = ny * cols + nx
          if (!clean[ny]?.[nx] || seen.has(neighbour)) continue
          island.push(neighbour)
          seen.add(neighbour)
        }
      }
      if (!reachesEdge && island.length <= 4) {
        for (const pixel of island) clean[Math.floor(pixel / cols)]![pixel % cols] = false
      }
    }
  }
  return (x: number, y: number) => clean[y / 16]?.[x / 16] ?? true
}

export function trace(vertices: Point[]): Point[] {
  const points: Point[] = []
  for (let i = 1; i < vertices.length; i++) {
    const a = vertices[i - 1]!
    const b = vertices[i]!
    const length = Math.max(1, Math.ceil(distance(a, b) / 2))
    for (let step = 0; step < length; step++) {
      const t = step / length
      points.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
    }
  }
  points.push(vertices.at(-1)!)
  return points
}

export function blades(ctx: CanvasRenderingContext2D, x: number, y: number, height: number, lean: number) {
  for (let i = 0; i < height; i++) {
    ctx.fillRect(Math.round(x + lean * (i / height) ** 2), Math.round(y - i), 1, 1)
  }
}
