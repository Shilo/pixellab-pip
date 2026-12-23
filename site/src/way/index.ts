// Pip's trail goes on under the yard: one meadow with a small scene for each command, down to his door.
import aurasMoving from '../../../docs/showcase/visual-effects/fantasy-aura-effects.gif?url'
import aurasStill from '../../../docs/showcase/visual-effects/fantasy-aura-effects.png?url'
import items from '../../../docs/showcase/item-icons/fantasy-rpg-inventory-bgremoved-8x8-32px.png?url'
import pipMoving from '../../../docs/showcase/pip/pip.gif?url'
import pipStill from '../../../docs/showcase/pip/pip.png?url'
import night from '../../../docs/showcase/tilesets/one-bit-black-green-topdown-tileset.png?url'
import { onTheme, theme } from '../ui/theme'
import day from '../yard/ground-day.png?url'
import { loadImage } from '../yard/images'
import { drawPuff, drawRustle, trailProgress } from '../yard/motion'
import { distance } from '../yard/terrain'
import type { Point } from '../yard/terrain'
import type { Yard } from '../yard/types'
import { paintMeadow } from './meadow'
import { layScenes, path, stops } from './scenes'
import type { Scene, Stop } from './scenes'
import './way.css'

export const sceneHtml = (stop: Stop) => `<div class="scene" data-scene="${stop}" aria-hidden="true"></div>`
export const wayHtml = (inside: string) =>
  `<div class="way" id="way"><canvas class="way-ground" aria-hidden="true"></canvas><div class="way-life" aria-hidden="true"></div>${inside}</div>`

const narrow = matchMedia('(width < 900px)')
const calm = matchMedia('(prefers-reduced-motion: reduce)')

/** CSS pixels from the left where the meadow goes on under the yard. Phones have bands of it instead. */
export const meadowWidth = () => (narrow.matches ? 0 : document.querySelector<HTMLElement>('.scene')!.offsetWidth)

const running = 1000
const settling = 260
const actor = 112

let life: HTMLElement
let arrive: (stop: Stop, at?: 'now') => void

/** The five coins of the example: spent when the visitor says yes. */
export function spendCoins(spent: boolean) {
  life.classList.toggle('is-spent', spent)
}

let quiet = 0
/** Pixel sound waves beside Pip for as long as he barks. */
export function showBark(milliseconds: number) {
  arrive('speak', 'now')
  life.classList.remove('is-barking')
  void life.offsetWidth
  life.classList.add('is-barking')
  clearTimeout(quiet)
  quiet = window.setTimeout(() => life.classList.remove('is-barking'), milliseconds)
}

/** One cell of a sheet as an element, in whole multiples of its size. */
function piece(kind: string, sheet: number, cell: number, column: number, row: number) {
  const el = document.createElement('span')
  el.className = kind
  el.style.cssText = `--sheet:${sheet};--cell:${cell};--column:${column};--row:${row}`
  life.append(el)
  return el
}

const waves = () => {
  const arcs = [6, 11, 16].map((r, i) => {
    let d = ''
    for (let y = -r; y <= r; y++) {
      const x = Math.round(Math.sqrt(r * r - y * y))
      if (Math.abs(y) <= r * 0.72) d += `M${x} ${y + 18}h2v1h-2z`
    }
    return `<path d="${d}" style="--i:${i}"/>`
  })
  return `<svg class="waves" viewBox="0 0 20 36" shape-rendering="crispEdges">${arcs.join('')}</svg>`
}

export function startWay(yard: Yard) {
  const root = document.getElementById('way')!
  const ground = root.querySelector<HTMLCanvasElement>('.way-ground')!
  const ctx = ground.getContext('2d')!
  life = root.querySelector<HTMLElement>('.way-life')!
  life.style.setProperty('--items', `url("${items}")`)
  life.style.setProperty('--auras', `url("${aurasMoving}")`)
  life.style.setProperty('--auras-still', `url("${aurasStill}")`)
  life.innerHTML = waves()
  const sound = life.firstElementChild as SVGElement
  const coins = Array.from({ length: 5 }, (_, i) => {
    const coin = piece('thing coin', 8, 32, 0, 5)
    coin.style.setProperty('--i', String(i))
    return coin
  })
  const kept = [piece('thing', 8, 32, 7, 6), piece('thing', 8, 32, 4, 7), piece('thing', 8, 32, 1, 7)]
  const auras = [[3, 0], [2, 2], [1, 0], [0, 1]].map(([column, row]) => piece('thing aura', 4, 64, column!, row!))
  const pip = Object.assign(new Image(34, 54), { className: 'way-pip', src: pipStill, alt: '', hidden: true })
  let pants = false
  const stage = Object.assign(document.createElement('canvas'), { className: 'way-actor', width: actor, height: actor, hidden: true })
  const act = stage.getContext('2d')!
  life.append(pip, stage)

  const grounds: Record<string, HTMLImageElement> = {}
  for (const [name, url] of Object.entries({ light: day, dark: night })) void loadImage(url).then(image => ((grounds[name] = image), paint()), () => {})

  let scale = 3
  let scenes: Scene[] = []
  let trail: Point[] = []
  let width = 0
  let height = 0
  // Nobody has called him yet.
  let at: Stop | undefined
  let frame = 0

  const put = (el: HTMLElement | SVGElement, x: number, y: number) => {
    el.style.left = `${x * scale}px`
    el.style.top = `${y * scale}px`
  }
  const spot = () => {
    // Phones have his door in the scene before.
    const { pip: p } = scenes[at ? stops.indexOf(at) : 0] ?? scenes.at(-1)!
    put(pip, p.x - 17, p.y - 27)
  }

  function refresh() {
    const exit = yard.exit()
    scale = exit.scale
    const box = root.getBoundingClientRect()
    const phone = narrow.matches
    width = Math.ceil((phone ? box.width : meadowWidth()) / scale)
    height = Math.ceil(box.height / scale)
    scenes = layScenes(
      [...root.querySelectorAll<HTMLElement>('.scene')].filter(el => el.offsetHeight).map(el => {
        const r = el.getBoundingClientRect()
        return { top: Math.round((r.top - box.top) / scale), height: Math.round(r.height / scale) }
      }),
      width,
      phone,
    )
    trail = path(exit.x, scenes, height, phone)
    life.style.setProperty('--s', `${scale}px`)
    const [stay, leave, drop, speak] = scenes as [Scene, Scene, Scene, Scene]
    coins.forEach((el, i) => put(el, stay.things[i]!.x, stay.things[i]!.y))
    kept.forEach((el, i) => put(el, leave.things[i]!.x, leave.things[i]!.y))
    auras.forEach((el, i) => {
      el.hidden = !drop.things[i]
      if (drop.things[i]) put(el, drop.things[i].x, drop.things[i].y)
    })
    put(sound, speak.pip.x + 17, speak.pip.y - 32)
    if (!frame) spot()
    paint()
  }

  function paint() {
    const image = grounds[theme()]
    if (!image || !height) return
    ground.width = width
    ground.height = height
    ground.style.width = `${width * scale}px`
    ground.style.height = `${height * scale}px`
    paintMeadow(ctx, image, { width, height, scenes, trail, exit: yard.exit().x, phone: narrow.matches, dark: theme() === 'dark' })
  }

  const sit = () => {
    cancelAnimationFrame(frame)
    frame = 0
    stage.hidden = true
    pip.hidden = false
    spot()
  }

  arrive = (stop, now) => {
    if (stop === at && (!now || !frame)) return
    const down = !at || stops.indexOf(stop) > stops.indexOf(at)
    at = stop
    if (now || calm.matches) return sit()
    cancelAnimationFrame(frame)
    // He comes along the trail, but only from as far away as the visitor can see.
    const scene = scenes[stops.indexOf(stop)]!
    const to = trail.reduce((best, p, i) => (distance(p, scene.pip) < distance(trail[best]!, scene.pip) ? i : best), 0)
    const far = narrow.matches ? 34 : 130
    const line = trail.slice(Math.max(0, down ? to - far : to), Math.min(trail.length, down ? to + 1 : to + far))
    if (!down) line.reverse()
    pip.hidden = true
    let start = 0
    let last = 0
    const step = (time: number) => {
      start ||= time
      frame = requestAnimationFrame(step)
      if (time - last < 30) return
      last = time
      const past = time - start
      const end = Math.round(trailProgress(past, running) * (line.length - 1))
      const head = past < running ? line[end]! : scene.pip
      act.clearRect(0, 0, actor, actor)
      act.save()
      act.translate(actor / 2 - Math.round(head.x), actor / 2 - Math.round(head.y))
      if (past < running) drawRustle(act, line, end, theme() === 'dark', false)
      else drawPuff(act, scene.pip, Math.min(1, (past - running) / settling), theme() === 'dark')
      act.restore()
      stage.hidden = false
      put(stage, Math.round(head.x) - actor / 2, Math.round(head.y) - actor / 2)
      if (past > running + settling * 0.3 && pip.hidden) {
        pip.hidden = false
        spot()
      }
      if (past > running + settling) sit()
    }
    frame = requestAnimationFrame(step)
  }

  // The scene in the middle of the screen calls him.
  const near = new Set<Stop>()
  const calls = new IntersectionObserver(
    entries => {
      for (const e of entries) near[e.isIntersecting ? 'add' : 'delete']((e.target as HTMLElement).dataset.scene as Stop)
      const stop = stops.filter(s => near.has(s)).pop()
      if (stop) arrive(stop)
    },
    { rootMargin: '-32% 0px -40%' },
  )
  root.querySelectorAll('.scene').forEach(el => calls.observe(el))

  // Off the screen, nothing moves.
  const moves = new IntersectionObserver(entries => {
    for (const e of entries) {
      const on = e.isIntersecting && !calm.matches
      if (e.target !== pip) e.target.classList.toggle('is-moving', on)
      else if (pants !== on) pip.src = (pants = on) ? pipMoving : pipStill
    }
  })
  const lookAgain = () => {
    moves.disconnect()
    for (const el of [pip, ...auras]) moves.observe(el)
  }
  lookAgain()
  calm.addEventListener('change', () => {
    if (calm.matches) sit()
    lookAgain()
  })

  new ResizeObserver(refresh).observe(root)
  onTheme(paint)
  refresh()
}
