interface Frame {
  image: HTMLCanvasElement
  duration: number
}

export function loadImage(url: string): Promise<HTMLImageElement> {
  const image = new Image()
  image.src = url
  return image.decode().then(() => image)
}

export function frameAt(frames: Frame[], time: number): HTMLCanvasElement | undefined {
  const duration = frames.reduce((total, frame) => total + frame.duration, 0)
  let elapsed = Math.max(0, time) % duration
  for (const frame of frames) {
    if (elapsed < frame.duration) return frame.image
    elapsed -= frame.duration
  }
  return frames[0]?.image
}

// GIF LZW codes start at minimum + 1 bits and grow to 12 bits.
// Prefix links store the dictionary without allocating an array per entry.
function indices(bytes: Uint8Array, minimum: number, count: number) {
  const clear = 1 << minimum
  const end = clear + 1
  const prefix = new Uint16Array(4096)
  const suffix = new Uint8Array(4096)
  const stack = new Uint8Array(4097)
  const result = new Uint8Array(count)
  let size = minimum + 1
  let next = end + 1
  let previous = -1
  let offset = 0
  let written = 0
  let first = 0

  while (offset + size <= bytes.length * 8 && written < count) {
    const at = offset >> 3
    const word = (bytes[at] ?? 0) | ((bytes[at + 1] ?? 0) << 8) | ((bytes[at + 2] ?? 0) << 16)
    const code = (word >> (offset & 7)) & ((1 << size) - 1)
    offset += size
    if (code === end) break
    if (code === clear) {
      size = minimum + 1
      next = end + 1
      previous = -1
      continue
    }
    if (code > next || (code === next && previous < 0)) throw new Error('Invalid GIF code')
    let entry = code
    let depth = 0
    if (entry === next) {
      stack[depth++] = first
      entry = previous
    }
    while (entry >= clear) {
      stack[depth++] = suffix[entry]!
      entry = prefix[entry]!
    }
    first = entry
    stack[depth++] = first
    while (depth && written < count) result[written++] = stack[--depth]!
    if (previous >= 0 && next < 4096) {
      prefix[next] = previous
      suffix[next++] = first
      if (next === 1 << size && size < 12) size++
    }
    previous = code
  }
  if (written !== count) throw new Error('Incomplete GIF frame')
  return result
}

export async function loadGif(url: string): Promise<Frame[]> {
  const response = await fetch(url)
  if (!response.ok) throw new Error('GIF unavailable')
  const data = new Uint8Array(await response.arrayBuffer())
  let at = 6
  const byte = () => {
    const value = data[at++]
    if (value === undefined) throw new Error('Incomplete GIF file')
    return value
  }
  const word = () => byte() | (byte() << 8)
  const palette = (flags: number) => {
    if (!(flags & 128)) return undefined
    const length = 3 * (2 << (flags & 7))
    const colors = data.subarray(at, at + length)
    at += length
    return colors
  }
  const blocks = () => {
    const pieces: Uint8Array[] = []
    let size = byte()
    let length = 0
    while (size) {
      pieces.push(data.subarray(at, at + size))
      at += size
      length += size
      size = byte()
    }
    const bytes = new Uint8Array(length)
    let offset = 0
    for (const piece of pieces) {
      bytes.set(piece, offset)
      offset += piece.length
    }
    return bytes
  }

  const width = word()
  const height = word()
  const flags = byte()
  at += 2
  const globalColors = palette(flags)
  const screen = new ImageData(width, height)
  const frames: Frame[] = []
  let duration = 100
  let transparent = -1
  let disposal = 0

  while (at < data.length) {
    const block = byte()
    if (block === 0x3b) break
    if (block === 0x21) {
      if (byte() !== 0xf9) {
        blocks()
        continue
      }
      byte()
      const control = byte()
      disposal = (control >> 2) & 7
      duration = Math.max(20, word() * 10)
      const index = byte()
      transparent = control & 1 ? index : -1
      byte()
      continue
    }
    if (block !== 0x2c) throw new Error('Invalid GIF block')
    const x = word()
    const y = word()
    const cropWidth = word()
    const cropHeight = word()
    const frameFlags = byte()
    const colors = palette(frameFlags) ?? globalColors
    if (!colors) throw new Error('Missing GIF palette')
    const minimum = byte()
    const pixels = indices(blocks(), minimum, cropWidth * cropHeight)
    const saved = disposal === 3 ? screen.data.slice() : undefined
    const rows: number[] = []
    for (const [first, step] of frameFlags & 64 ? [[0, 8], [4, 8], [2, 4], [1, 2]] as const : [[0, 1]] as const) {
      for (let row = first; row < cropHeight; row += step) rows.push(row)
    }
    for (const [row, outputRow] of rows.entries()) {
      for (let col = 0; col < cropWidth; col++) {
        const color = pixels[row * cropWidth + col]!
        if (color === transparent) continue
        const pixel = ((y + outputRow) * width + x + col) * 4
        screen.data[pixel] = colors[color * 3]!
        screen.data[pixel + 1] = colors[color * 3 + 1]!
        screen.data[pixel + 2] = colors[color * 3 + 2]!
        screen.data[pixel + 3] = 255
      }
    }
    const image = document.createElement('canvas')
    image.width = width
    image.height = height
    image.getContext('2d')!.putImageData(screen, 0, 0)
    frames.push({ image, duration })
    if (saved) screen.data.set(saved)
    if (disposal === 2) {
      for (let row = y; row < y + cropHeight; row++) {
        screen.data.fill(0, (row * width + x) * 4, (row * width + x + cropWidth) * 4)
      }
    }
    disposal = 0
    transparent = -1
  }
  return frames
}
