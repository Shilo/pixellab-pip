import { trace } from '../yard/terrain'
import type { Point } from '../yard/terrain'

export const stops = ['stay', 'leave', 'drop', 'speak', 'come', 'home'] as const
export type Stop = (typeof stops)[number]

interface Box extends Point { width: number; height: number }
export interface Scene {
  top: number
  height: number
  /** The middle of Pip. */
  pip: Point
  /** Top left corners of the things that lie there. */
  things: Point[]
  /** Side trails and bare spots in the grass. */
  paths: Point[][]
  pockets: { x: number; y: number; rx: number; ry: number }[]
  /** Nothing grows here. */
  keep: Box[]
}

/** The middle of a tile: trails through it get the same width everywhere. */
const mid = (n: number) => Math.round((n - 8) / 16) * 16 + 8

const around = (points: Point[], size: number): Box => {
  const x = Math.min(...points.map(p => p.x))
  const y = Math.min(...points.map(p => p.y))
  return { x, y, width: Math.max(...points.map(p => p.x)) + size - x, height: Math.max(...points.map(p => p.y)) + size - y }
}

/** All numbers are native pixels. Wide: one meadow beside the text. Phone: a band of it above each command, the last one with the door. */
export function layScenes(boxes: { top: number; height: number }[], width: number, phone: boolean): Scene[] {
  const roomy = width >= 148
  return boxes.map(({ top, height }, i) => {
    const name = stops[i]!
    const y = mid(top + (phone ? height / 2 : 62))
    const left = mid(phone ? 36 : width * 0.26)
    const right = mid(phone ? Math.min(width * 0.7, 180) : Math.min(width * 0.72, width - 42))
    const scene: Scene = { top, height, pip: { x: left, y }, things: [], paths: [], pockets: [], keep: [] }
    const grow = (list: [number, number][], x: number, from: number) => (scene.things = list.map(([dx, dy]) => ({ x: Math.round(x + dx), y: Math.round(from + dy) })))
    if (name === 'stay') {
      const five: [number, number][] = roomy || phone ? [[0, 0], [26, 0], [52, 0], [13, 21], [39, 21]] : [[0, 0], [24, 0], [0, 20], [24, 20], [12, 40]]
      const box = around(grow(five, phone ? Math.min(width - 94, 128) : left + 22, y - 27), 32)
      scene.pockets = [{ x: box.x + box.width / 2, y: box.y + box.height / 2, rx: box.width / 2 + 12, ry: box.height / 2 + 14 }]
      scene.paths = [trace([{ x: left, y }, { x: box.x + box.width / 2, y }])]
    } else if (name === 'leave') {
      // The trail goes around the island of things that are not his.
      if (phone) {
        const from = Math.min(width - 102, 128)
        grow([[0, 0], [33, 0], [66, 0]], from, y - 16)
        scene.paths = [-40, 40].map(dy => trace([{ x: left, y }, { x: left + 16, y: y + dy }, { x: width + 16, y: y + dy }]))
      } else {
        const [a, b] = [mid(width * 0.12), mid(width * 0.8)]
        const center = (a + b) / 2
        const tall = roomy ? 112 : 144
        scene.pip = { x: mid(center), y }
        grow(roomy ? [[-34, 0], [2, 0], [-16, 31]] : [[-16, 0], [-16, 32], [-16, 64]], center, y + 40)
        scene.paths = [a, b].map(x => trace([scene.pip, { x, y: y + 16 }, { x, y: y + tall }, { x: scene.pip.x, y: y + tall + 32 }]))
      }
    } else if (name === 'drop') {
      const two = phone ? width >= 184 : width >= 150
      const list: [number, number][] = phone ? (two ? [[0, 0], [64, 0]] : [[0, 0]]) : two ? [[0, 0], [64, 0], [0, 64], [64, 64]] : [[0, 0], [0, 64]]
      const across = two ? 128 : 64
      if (!phone) scene.pip = { x: right, y }
      const box = around(grow(list, phone ? Math.min(width - across - 4, 104) : (width - 18 - across) / 2, phone ? y - 32 : y + 40), 64)
      scene.pockets = [{ x: box.x + box.width / 2, y: box.y + box.height / 2, rx: box.width / 2 + (phone ? 12 : 20), ry: box.height / 2 + 14 }]
      scene.paths = [trace([scene.pip, { x: box.x + box.width / 2, y: box.y + box.height / 2 }])]
    } else if (name === 'speak') {
      scene.pip = { x: phone ? mid(Math.min(width / 2, 104)) : left, y }
      scene.pockets = [{ x: scene.pip.x + 14, y, rx: 44, ry: 34 }]
    } else if (name === 'come' && !phone) {
      // As close to the text as he gets. The grass opens there.
      scene.pip = { x: mid(width - 42), y }
      scene.pockets = [{ x: scene.pip.x + 14, y, rx: 40, ry: 34 }]
    } else {
      scene.pip = { x: Math.max(72, right), y }
      const house = { x: Math.max(3, scene.pip.x - 108), y: y - 12, width: 44, height: 40 }
      scene.paths = [trace([scene.pip, { x: house.x + 22, y: y + 24 }])]
      scene.pockets = [{ x: scene.pip.x, y, rx: 30, ry: 30 }]
      scene.keep.push(house)
    }
    scene.keep.push({ x: scene.pip.x - 17, y: scene.pip.y - 27, width: 34, height: 54 })
    if (scene.things.length) scene.keep.push(around(scene.things, name === 'drop' ? 64 : 32))
    return scene
  })
}

/** The main trail: straight down, and slanted from one scene to the next. */
export function path(exit: number, scenes: Scene[], bottom: number, phone: boolean): Point[] {
  const points: Point[] = [{ x: exit, y: 0 }]
  let x = exit
  let y = 0
  const slant = (to: number, middle: number) => {
    const half = Math.abs(to - x) / 2
    points.push({ x, y: middle - half }, { x: to, y: middle + half })
    x = to
  }
  scenes.forEach((scene, i) => {
    if (phone) {
      // Each band has its own piece, in at the top and out at the bottom.
      points.push({ x: exit, y: scene.top }, { x: exit, y: scene.top + 10 }, scene.pip)
      if (i < scenes.length - 1) points.push({ x: exit, y: scene.top + scene.height - 10 }, { x: exit, y: scene.top + scene.height })
      return
    }
    // Long ways get a bend of their own.
    const gap = scene.pip.y - y
    if (gap > 170) {
      const aside = mid(x < scene.pip.x ? scene.pip.x + 16 : Math.max(24, scene.pip.x - 16))
      slant(aside, y + gap * 0.35)
      slant(scene.pip.x, y + gap * 0.72)
    } else slant(scene.pip.x, y + gap * 0.5)
    points.push(scene.pip)
    y = scene.pip.y
    x = scene.pip.x
    // Around the island on the left side.
    const [first] = stops[i] === 'leave' ? scene.paths : []
    if (first) {
      points.push(...first)
      y = first.at(-1)!.y
    }
  })
  return trace(points.filter(p => p.y <= bottom))
}
