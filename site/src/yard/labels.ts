import type { Point } from './terrain'
import type { Rect } from './types'

function clear(a: Rect, b: Rect, gap: number) {
  return a.x + a.width + gap <= b.x || b.x + b.width + gap <= a.x ||
    a.y + a.height + gap <= b.y || b.y + b.height + gap <= a.y
}

function comesBefore(a: Rect, b: Rect, gap: number) {
  return clear(a, b, gap) && (Math.abs(a.y - b.y) < 16 ? a.x < b.x : a.y < b.y)
}

export function stopText(text: string, language: string) {
  const label = document.createElement('span')
  let groups: string[] = text.match(/\S+|\s+/gu) ?? []
  if (/^(ja|zh)(-|$)/u.test(language) && 'Segmenter' in Intl) {
    // Japanese and Chinese can wrap between words without adding visible spaces.
    groups = []
    for (const { segment, isWordLike } of new Intl.Segmenter(language, { granularity: 'word' }).segment(text)) {
      const previous = groups.at(-1)
      if (!isWordLike && /\S/u.test(segment) && previous && /\S/u.test(previous)) groups[groups.length - 1] += segment
      else groups.push(segment)
    }
  }
  for (const group of groups) {
    if (/\S/u.test(group)) {
      const word = document.createElement('span')
      word.textContent = group
      label.append(word)
    } else label.append(group)
  }
  return label
}

function longestLine(label: HTMLElement) {
  const lines = new Map<number, { left: number; right: number }>()
  for (const word of label.children) {
    const { left, right, top } = word.getBoundingClientRect()
    const line = lines.get(top)
    if (line) {
      line.left = Math.min(line.left, left)
      line.right = Math.max(line.right, right)
    }
    else lines.set(top, { left, right })
  }
  return Math.max(0, ...[...lines.values()].map(({ left, right }) => right - left))
}

export function placeSigns(
  signs: HTMLElement[], marks: Point[], obstacles: Rect[], width: number, height: number,
  inside: (rect: Rect) => boolean,
) {
  const edge = 15
  const gap = 8
  const sizes = [
    [166, 0, ''], [158, 13, ''], [124, 13, ''], [105, 12, ''], [88, 11, ''],
    [145, 11, '4px 7px'], [100, 11, '4px 7px'], [145, 10, '3px 6px'],
  ] as const

  for (const [maximum, font, padding] of sizes) {
    const choices = signs.map((sign, index) => {
      sign.style.maxInlineSize = `${Math.min(maximum, width * .52)}px`
      sign.style.fontSize = font ? `${font}px` : ''
      sign.style.padding = padding
      sign.style.inlineSize = ''
      const label = sign.querySelector('span')!
      const naturalWidth = sign.getBoundingClientRect().width
      const longest = longestLine(label)
      if (longest) {
        // Keep the rendered counter, the gap and the padding in the width.
        const extra = naturalWidth - label.getBoundingClientRect().width
        sign.style.inlineSize = `${Math.ceil(extra + longest)}px`
      }
      const { width: w, height: h } = sign.getBoundingClientRect()
      const mark = marks[index]!
      const options: Rect[] = []
      const add = (left: number, top: number) => {
        const x = Math.round(Math.max(edge, Math.min(width - edge - w, left)))
        const y = Math.round(Math.max(edge, Math.min(height - edge - h, top)))
        if (x < edge || y < edge || x + w > width - edge + 1 || y + h > height - edge + 1) return
        const rect = { x, y, width: w, height: h }
        if (inside(rect) && obstacles.every(other => clear(rect, other, gap))) options.push(rect)
      }
      for (const dx of [-24, 0, 24]) {
        add(mark.x - w / 2 + dx, mark.y - h - 12)
        add(mark.x - w / 2 + dx, mark.y + 12)
        add(mark.x - w - 12, mark.y - h / 2 + dx)
        add(mark.x + 12, mark.y - h / 2 + dx)
      }
      for (let y = edge; y <= height - edge - h + 1; y += 8) {
        for (let x = edge; x <= width - edge - w + 1; x += 10) add(x, y)
        add(width - edge - w, y)
      }
      const rank = (r: Rect) => (r.x + w / 2 - mark.x) ** 2 + (r.y + h / 2 - mark.y) ** 2
      return options.sort((a, b) => rank(a) - rank(b))
    })
    const order = choices.map((_, i) => i).sort((a, b) => choices[a]!.length - choices[b]!.length)
    const placed: Rect[] = []
    const fit = (depth: number): boolean => {
      if (depth === order.length) return true
      const i = order[depth]!
      for (const candidate of choices[i]!) {
        if (placed.some((other, j) => !(i < j ? comesBefore(candidate, other, gap) : comesBefore(other, candidate, gap)))) continue
        placed[i] = candidate
        if (fit(depth + 1)) return true
        delete placed[i]
      }
      return false
    }
    if (!fit(0)) continue
    for (const [i, rect] of placed.entries()) {
      const sign = signs[i]!
      sign.style.left = `${rect.x}px`
      sign.style.top = `${rect.y}px`
    }
    return
  }
  // A fit can become impossible under an arbitrarily large user font override.
  // Keep the ordered list accessible below the drawing in that case.
  for (const [i, sign] of signs.entries()) {
    sign.classList.add('sr')
    sign.style.top = `${height + i}px`
  }
}
