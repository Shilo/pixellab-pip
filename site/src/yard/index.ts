// The palette-adjusted day ground is scenery. The tileset errand shows the source art.
import day from './ground-day.png?url'
import night from '../../../docs/showcase/tilesets/one-bit-black-green-topdown-tileset.png?url'
import auraStill from '../../../docs/showcase/visual-effects/fantasy-aura-effects.png?url'
import pipStill from '../../../docs/showcase/pip/pip.png?url'
import { errandById } from './errands'
import { showFind } from './finds'
import { frameAt, loadGif, loadImage } from './images'
import { placeSigns } from './labels'
import { arrival, crossing, departure, drawPuff, drawRustle, returning, trailProgress } from './motion'
import { drawHouse, drawMeadow, housePosition } from './scenery'
import { blades, cleanTerrain, distance, random, terrain, trace } from './terrain'
import { arms, clearingContains, makeTrail } from './trails'
import type { Point } from './terrain'
import type { ErrandId, Rect, Yard, YardOptions } from './types'
import './yard.css'

export { errands } from './errands'

// Keep each find's first row near the heading, regardless of its source size.
const phoneFindOffset: Record<ErrandId, number> = {
  aura: 56, chest: 81, swordsman: 76, fox: 72, tileset: 68, pip: 0,
}
const edgeRipple = (x: number) => Math.round(Math.sin(x / 27) * 4 + random(x, 27) * 4)

export function createYard(host: HTMLElement, options: YardOptions): Yard {
  const canvas = document.createElement('canvas')
  const stops = document.createElement('ol')
  const ctx = canvas.getContext('2d')!
  host.classList.add('pip-yard')
  canvas.className = 'yard-ground'
  canvas.setAttribute('aria-hidden', 'true')
  stops.className = 'yard-stops'
  host.append(canvas, stops)

  const images: Record<string, HTMLImageElement> = {}
  const gifs: Record<string, Awaited<ReturnType<typeof loadGif>>> = {}
  const sources: Record<string, string> = {
    light: day, dark: night, home: pipStill, aura: auraStill, pip: pipStill,
  }
  for (const id of ['chest', 'swordsman', 'fox', 'tileset'] as const) sources[id] = errandById[id].file.src
  for (const [name, url] of Object.entries(sources)) {
    void loadImage(url).then(image => { images[name] = image; paint(performance.now()) }).catch(() => {})
  }
  for (const id of ['aura', 'pip'] as const) {
    void loadGif(errandById[id].file.src).then(frames => { gifs[id] = frames; paint(performance.now()) }).catch(() => {})
  }

  let theme = options.theme
  let still = options.still
  let visible = true
  let destroyed = false
  let id: ErrandId = 'aura'
  let width = 0
  let height = 0
  let scale = 1
  let deviceScale = 1
  let phone = false
  let wide = false
  let home: Point = { x: 0, y: 0 }
  let find: Point = home
  let clearing = { point: home, rx: 0, ry: 0 }
  let pockets: (typeof clearing)[] = []
  let previousClearing: typeof pockets = []
  let groundTop = 0
  let groundBottom = 0
  let exitX = 40
  let meadowWidth = 0
  let exitTrail: Point[] = []
  let route: Point[] = []
  let sidePaths: Point[][] = []
  let holes: Point[] = []
  let previousRoute: Point[] = []
  let reverseRoute: Point[] = []
  let departedFrom: Point = home
  let thresholds: number[] = []
  let markers: Point[] = []
  let reached = 0
  let animation = 0
  let clock = 0
  let elapsed = 0
  let lastPaint = 0
  let running = false
  let runTime = 0
  let found = false
  let started = false

  const resize = new ResizeObserver(refresh)
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    schedule()
  })

  function refresh() {
    if (destroyed || host.clientWidth < 1) return
    const hostWidth = host.clientWidth
    phone = hostWidth < 900
    const ratio = window.devicePixelRatio || 1
    deviceScale = Math.max(1, Math.round((phone ? 2 : 3) * ratio))
    scale = deviceScale / ratio
    const target = phone ? 430 : 488
    width = Math.floor(hostWidth / scale)
    wide = !phone && width >= 425
    height = Math.floor(target / scale / 16) * 16
    const continuation = options.meadow()
    meadowWidth = continuation > 0 ? Math.ceil(continuation / scale) - 13 : 0
    exitX = phone ? 56 : 40
    host.style.setProperty('--yard-height', `${height * scale}px`)
    canvas.width = width * deviceScale
    canvas.height = height * deviceScale
    canvas.style.width = `${width * scale}px`
    canvas.style.height = `${height * scale}px`
    ctx.setTransform(deviceScale, 0, 0, deviceScale, 0, 0)
    ctx.imageSmoothingEnabled = false

    const start = 14
    const end = height - 16
    groundTop = start
    groundBottom = end
    const space = end - start
    home = {
      x: phone ? Math.round(width * .18) : Math.max(110, Math.round(width * .17)),
      y: start + (phone ? 35 : Math.round(space * .44)),
    }
    const findTop = id === 'aura' ? (wide ? 65 : 70) : id === 'swordsman' ? 61 : 52
    const findX = phone ? Math.min(width - 59, width * .64) : width - (wide ? 143 : 96)
    find = id === 'pip' ? home : {
      x: Math.round(findX),
      y: start + (phone ? phoneFindOffset[id] : Math.max(findTop, Math.round(space * .47))),
    }
    const bounds: Record<ErrandId, [number, number, number, number]> = wide ? {
      aura: [0, 0, 133, 77],
      chest: [18, 0, 112, 64],
      swordsman: [0, 0, 30, 28],
      fox: [10, 0, 94, 61],
      tileset: [0, 0, 99, 48],
      pip: [0, 0, 49, 68],
    } : {
      aura: [-14, 15, 66, 70],
      chest: [0, 0, phone ? 63 : 91, phone ? 81 : 49],
      swordsman: [0, 0, 26, 28],
      fox: [0, phone ? -9 : 0, phone ? 59 : 86, phone ? 61 : 45],
      tileset: [0, phone ? 20 : 0, phone ? 48 : 88, phone ? 85 : 52],
      pip: [0, 0, phone ? 30 : 49, phone ? 40 : 66],
    }
    const [dx, dy, rx, ry] = bounds[id]
    clearing = { point: { x: find.x + dx, y: find.y + dy }, rx, ry }
    const pocket = (px: number, py: number, prx: number, pry: number) => ({
      point: { x: find.x + px, y: find.y + py }, rx: prx, ry: pry,
    })
    pockets = phone && id === 'aura' ? [pocket(0, -5, 46, 45), pocket(0, 62, 46, 45)] :
      phone && id === 'chest' ? [pocket(0, -33, 46, 43), pocket(0, 29, 59, 46)] :
      !phone && id === 'swordsman' ? [pocket(0, 0, 78, 27), pocket(0, 0, 29, 77)] : [clearing]
    route = makeTrail(id, home, find, width, start, end, phone)
    const fork = { x: home.x, y: home.y + 28 }
    exitTrail = trace([fork, { x: exitX, y: fork.y }, { x: exitX, y: height }])
    thresholds = errandById[id].stops.map((_, i, steps) =>
      Math.round((route.length - 1) * (i + 1) / (steps.length + 1)))
    markers = thresholds.map(index => route[index]!)
    sidePaths = id === 'swordsman' ? arms(find) : []
    holes = id === 'fox' ? foxHoles() : []
    drawSigns()
    paint(performance.now())
  }

  function drawSigns() {
    const signs = markers.map((_, index) => {
      const stop = document.createElement('li')
      stop.className = 'yard-stop'
      stop.classList.toggle('is-reached', index < reached)
      stop.dataset.where = errandById[id].stops[index]!.where
      const label = document.createElement('span')
      label.textContent = options.stopLabel(id, index)
      stop.append(label)
      return stop
    })
    stops.classList.toggle('has-step-numbers', signs.length > 1)
    stops.replaceChildren(...signs)
    const { pip, house, find } = artRects()
    const upper = Array.from({ length: width }, (_, x) => (12 + edgeRipple(x)) * scale)
    const lower = Array.from({ length: width }, (_, x) => lawnBottom(x) * scale)
    const inside = (rect: Rect) => {
      for (let x = Math.floor((rect.x - 3) / scale); x < Math.ceil((rect.x + rect.width + 3) / scale); x++) {
        if (rect.y - 3 < (upper[x] ?? Infinity) || rect.y + rect.height + 3 > (lower[x] ?? 0)) return false
      }
      return true
    }
    placeSigns(signs, markers.map(p => ({ x: p.x * scale, y: p.y * scale })),
      [...pip, house, ...find], width * scale, height * scale, inside)
  }

  function lawnBottom(x: number) {
    const ragged = height - 14 - edgeRipple(x + 19)
    if (meadowWidth <= 0 || x >= meadowWidth + 10) return ragged
    const bend = Math.max(0, x - meadowWidth) / 10
    return height - Math.round((height - ragged) * bend ** 2)
  }

  function artRects() {
    const toCss = (r: Rect): Rect => ({
      x: r.x * scale, y: r.y * scale, width: r.width * scale, height: r.height * scale,
    })
    const at = arrivalPosition()
    const pip = [home, at]
      .filter((point, i) => !i || point.x !== home.x || point.y !== home.y)
      .map(point => toCss({ x: point.x - 17, y: point.y - 27, width: 34, height: 54 }))
    const house = toCss({ ...housePosition(home, phone), width: 44, height: 40 })
    const findRects: Rect[] = []
    showFind(ctx, id, find, phone ? 'phone' : wide ? 'wide' : 'compact', 0, undefined, undefined,
      rect => findRects.push(toCss(rect)))
    return { pip, house, find: findRects }
  }

  function arrivalPosition(): Point {
    if (id === 'pip') return find
    if (!phone) return {
      x: find.x - (wide ? id === 'aura' ? 145 : 109 : 78),
      y: Math.min(groundBottom - 52, find.y + (id === 'aura' && wide ? 62 : 36)),
    }
    return home
  }

  function foxHoles(): Point[] {
    const landing = arrivalPosition()
    const path = route.flatMap((point, i) => {
      const next = route[i + 1]
      if (!next || i % 4) return []
      const dx = Math.sign(next.x - point.x)
      const dy = Math.sign(next.y - point.y)
      return [-6, 6].flatMap(edge => {
        const spot = { x: point.x + dy * edge, y: point.y - dx * edge }
        const nearPip = [home, landing].some(p => Math.abs(spot.x - p.x) < 23 && Math.abs(spot.y - p.y) < 34)
        const nearSign = markers.some(p => Math.abs(spot.x - p.x) < 21 && spot.y >= p.y && spot.y < p.y + 22)
        const nearArt = Math.abs(spot.x - find.x) < (phone ? 48 : 88) && Math.abs(spot.y - find.y) < 60
        return nearPip || nearSign || nearArt || spot.x < 4 ? [] : [spot]
      })
    })
    const count = Math.min(25, path.length)
    return Array.from({ length: count }, (_, i) => path[Math.floor(i * path.length / count)]!)
  }

  function pipPosition(): Point {
    return found || id === 'pip' ? arrivalPosition() : home
  }

  function forwardTime() {
    return runTime - departure - (reverseRoute.length ? returning : 0)
  }

  function paint(now: number) {
    if (destroyed || width === 0) return
    lastPaint = now
    ctx.clearRect(0, 0, width, height)
    const dark = theme === 'dark'
    const ground = images[theme]
    const forward = forwardTime()
    const progress = running ? trailProgress(forward) : 1
    const trailEnd = Math.round(progress * (route.length - 1))
    const trail = route.slice(0, trailEnd + 1)
    const opened = Math.max(0, (progress - .82) / .18)
    const back = trailProgress(runTime - departure, reverseRoute.length ? returning : 300)
    const receding = previousRoute.slice(0, Math.ceil(previousRoute.length * (1 - back)))
    ctx.save()
    ctx.beginPath()
    for (let x = 0; x < width; x++) {
      const top = 12 + edgeRipple(x)
      const bottom = lawnBottom(x)
      ctx.rect(x, top, 1, bottom - top)
    }
    ctx.clip()
    ctx.fillStyle = dark ? '#000' : '#efdebb'
    ctx.fillRect(0, 0, width, height)

    const findRadius = running ? Math.max(0, (progress - .77) / .23) : 1
    const house = housePosition(home, phone)
    const near = (x: number, y: number, points: Point[], radius: number) =>
      points.some(point => (point.x - x) ** 2 + (point.y - y) ** 2 < radius ** 2)
    const isGrass = (x: number, y: number) => {
      const p = { x, y }
      const nearRoute = near(x, y, trail, id === 'fox' ? 9 : 13) ||
        near(x, y, exitTrail, 13) || (running && near(x, y, receding, 13))
      const nearArm = opened > 0 && sidePaths.some(arm => near(x, y, arm, 13 * opened))
      const nearFind = pockets.some(({ point, rx, ry }) => clearingContains(x, y, point, rx * findRadius, ry * findRadius))
      const oldFind = running && back < 1 && previousClearing.some(({ point, rx, ry }) =>
        clearingContains(x, y, point, rx * (1 - back), ry * (1 - back)))
      if (phone && x >= house.x && x <= house.x + 44 && y >= house.y && y <= house.y + 40) return true
      return !(nearRoute || nearArm || nearFind || oldFind || distance(p, home) < 23)
    }
    if (ground) {
      const grassMask = cleanTerrain(width, height, isGrass)
      terrain(ctx, ground, width, height, (x, y) => y === height ? Math.abs(x - exitX) > 13 : grassMask(x, y))
    }
    const grass = dark ? ['#fff', '#a6a29e'] : ['#b7cc6b', '#8da551', '#c5d77e']
    for (let x = 0; x < width; x += 2) {
      if (meadowWidth > 0 && x < meadowWidth + 10) continue
      const r = random(x, 91)
      ctx.fillStyle = grass[Math.floor(r * grass.length)]!
      blades(ctx, x, height - 13 - edgeRipple(x + 19), 3 + Math.floor(r * 7), (r - .5) * 5)
    }
    const destination = pipPosition()
    drawMeadow(ctx, width, groundTop, groundBottom, dark, (x, y) =>
      !isGrass(x, y) || near(x, y, route, 20) || Math.hypot(x - home.x, y - home.y) < 82 ||
      Math.abs(x - clearing.point.x) < clearing.rx + 20 || Math.hypot(x - destination.x, y - destination.y) < 33 ||
      near(x, y, markers, 28))
    drawHouse(ctx, home, phone, dark)
    ctx.restore()
    if (meadowWidth > 0) {
      for (let y = height - 14; y < height; y += 2) {
        let right = meadowWidth
        while (right < meadowWidth + 10 && lawnBottom(right) > y) right++
        const r = random(y - height, 91)
        ctx.fillStyle = grass[Math.floor(r * grass.length)]!
        const length = 2 + Math.floor(r * 6)
        for (let i = 0; i < length; i++) ctx.fillRect(right + i - 1, Math.round(y - i * i / 7), 1, 1)
      }
    }
    for (let x = 0; x < width; x += 2) {
      const r = random(x, 27)
      ctx.fillStyle = grass[Math.floor(r * grass.length)]!
      blades(ctx, x, 14 + edgeRipple(x), 3 + Math.floor(r * 8), (r - .5) * 6)
    }

    const time = still ? 0 : elapsed
    const pip = (gifs.pip && frameAt(gifs.pip, time)) ?? images.home
    const size = phone ? 'phone' : wide ? 'wide' : 'compact'
    if (running) {
      if (runTime < departure) {
        drawPuff(ctx, departedFrom, runTime / departure, dark)
      } else if (forward < 0) {
        drawRustle(ctx, reverseRoute, Math.round((1 - back) * (reverseRoute.length - 1)), dark, true)
      } else if (forward < crossing) {
        drawRustle(ctx, route, trailEnd, dark, false)
      } else {
        const pop = (forward - crossing) / arrival
        if (pop < .23) drawRustle(ctx, route, route.length - 1, dark, false)
        else drawPuff(ctx, destination, (pop - .23) / .77, dark)
        if (id !== 'pip' && pop > .28) {
          showFind(ctx, id, find, size, time, images[id], gifs[id])
        }
      }
    } else {
      if (id !== 'pip' && pip) {
        ctx.drawImage(pip, destination.x - 17, destination.y - 27)
      }
      showFind(ctx, id, find, size, time, images[id], gifs[id])
    }
    if (id === 'fox') {
      for (const point of holes.slice(0, Math.floor(progress * holes.length))) {
        const x = Math.round(point.x)
        const y = Math.round(point.y)
        ctx.fillStyle = dark ? '#e2d8e1' : '#b99468'
        ctx.fillRect(x - 3, y - 1, 7, 3)
        ctx.fillRect(x - 2, y - 2, 5, 5)
        ctx.fillRect(x + 4, y + 2, 1, 1)
        ctx.fillStyle = dark ? '#121014' : '#705042'
        ctx.fillRect(x - 2, y - 1, 5, 3)
        ctx.fillRect(x - 1, y - 2, 2, 2)
      }
    }
  }

  function tick(now: number) {
    animation = 0
    if (!visible || document.hidden || destroyed || still) return
    const delta = clock ? now - clock : 0
    elapsed += delta
    clock = now
    if (running) {
      runTime += delta
      const forward = forwardTime()
      const front = trailProgress(forward) * (route.length - 1)
      while (reached < markers.length && front >= thresholds[reached]!) reach()
      if (forward >= crossing + arrival) finish()
    }
    if (now - lastPaint >= 29) paint(now)
    schedule()
  }

  function schedule() {
    if (visible && !document.hidden && !still && !destroyed) {
      if (!animation) animation = requestAnimationFrame(tick)
    } else {
      cancelAnimationFrame(animation)
      animation = 0
      clock = 0
    }
  }

  function reach() {
    const index = reached++
    stops.children[index]?.classList.add('is-reached')
    options.onStop?.(id, index)
  }

  function finish() {
    running = false
    previousRoute = []
    reverseRoute = []
    previousClearing = []
    while (reached < markers.length) reach()
    paint(performance.now())
    options.onFetched?.(id)
  }

  function skip() {
    if (running) finish()
  }

  function run(next: ErrandId, instantly = false) {
    skip()
    departedFrom = pipPosition()
    previousRoute = route
    previousClearing = started ? pockets : []
    const end = previousRoute.at(-1)
    reverseRoute = end && distance(home, departedFrom) > 14
      ? [...previousRoute, ...trace([end, departedFrom])] : []
    id = next
    elapsed = 0
    runTime = 0
    clock = 0
    reached = 0
    found = started
    started = true
    running = !still && !instantly
    refresh()
    if (!running) finish()
    schedule()
  }

  const yard: Yard = {
    rects() {
      const origin = host.getBoundingClientRect()
      const signs = [...stops.querySelectorAll('.yard-stop:not(.sr)')].map(sign => {
        const box = sign.getBoundingClientRect()
        return { x: box.left - origin.left, y: box.top - origin.top, width: box.width, height: box.height }
      })
      return { ...artRects(), stops: signs }
    },
    exit: () => ({ x: exitX, scale }),
    pip() {
      const position = pipPosition()
      return { x: position.x * scale, y: position.y * scale }
    },
    run,
    skip,
    setTheme(next) { theme = next; paint(performance.now()) },
    setStill(next) {
      still = next
      if (next) skip()
      paint(performance.now())
      schedule()
    },
    refresh,
    destroy() {
      destroyed = true
      resize.disconnect()
      intersection.disconnect()
      document.removeEventListener('visibilitychange', schedule)
      document.fonts.removeEventListener('loadingdone', refresh)
      window.removeEventListener('resize', refresh)
      canvas.removeEventListener('click', skip)
      schedule()
      canvas.remove()
      stops.remove()
      host.classList.remove('pip-yard')
      host.style.removeProperty('--yard-height')
    },
  }
  resize.observe(host)
  intersection.observe(host)
  document.addEventListener('visibilitychange', schedule)
  document.fonts.addEventListener('loadingdone', refresh)
  window.addEventListener('resize', refresh)
  canvas.addEventListener('click', skip)
  refresh()
  schedule()
  return yard
}
