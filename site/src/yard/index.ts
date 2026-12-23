import day from '../../../docs/showcase/tilesets/tileset-showcase-16px-topdown-atlas.png?url'
import night from '../../../docs/showcase/tilesets/one-bit-black-green-topdown-tileset.png?url'
import auraStill from '../../../docs/showcase/visual-effects/fantasy-aura-effects.png?url'
import pipStill from '../../../docs/showcase/pip/pip.png?url'
import { errandById } from './errands'
import { showFind } from './finds'
import { frameAt, loadGif, loadImage } from './images'
import { arrival, crossing, departure, drawPuff, drawRustle, returning, trailProgress } from './motion'
import { drawHouse, drawMeadow } from './scenery'
import { blades, distance, random, terrain, trace } from './terrain'
import type { Point } from './terrain'
import type { ErrandId, Yard, YardOptions } from './types'
import './yard.css'

export { errands } from './errands'

const profile: Record<ErrandId, number[]> = {
  aura: [.38, .31, .43],
  chest: [.43, .68],
  swordsman: [.75, .62, .49],
  fox: [.29, .29],
  tileset: [.51],
  pip: [.74, .61, .26],
}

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
  let groundTop = 0
  let groundBottom = 0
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
    const { top, bottom } = options.insets()
    const target = phone ? Math.max(620, top + bottom + 356) : Math.max(615, top + bottom + 436)
    width = Math.floor(hostWidth / scale)
    wide = !phone && width >= 425
    height = Math.ceil(target / scale)
    host.style.setProperty('--yard-height', `${height * scale}px`)
    canvas.width = width * deviceScale
    canvas.height = height * deviceScale
    canvas.style.width = `${width * scale}px`
    canvas.style.height = `${height * scale}px`
    ctx.setTransform(deviceScale, 0, 0, deviceScale, 0, 0)
    ctx.imageSmoothingEnabled = false

    const start = Math.ceil(top / scale)
    const end = height - Math.ceil(bottom / scale)
    groundTop = start
    groundBottom = end
    const space = end - start
    home = {
      x: phone ? Math.round(width * .18) : Math.max(110, Math.round(width * .17)),
      y: start + Math.round(space * (phone ? .24 : .44)),
    }
    const findTop = id === 'chest' ? (wide ? 53 : 73) : id === 'aura' && wide ? 73 : 60
    const findX = phone ? Math.min(width - 67, width * .64) : width - (wide ? 124 : 84)
    find = id === 'pip' ? home : {
      x: Math.round(findX),
      y: start + Math.max(findTop, Math.round(space * (phone ? .30 : .47))),
    }
    const offsets = profile[id]
    const launch = { x: home.x + (phone ? 19 : 0), y: home.y + (id === 'pip' && !phone ? 56 : 31) }
    const landing = arrivalPosition()
    const finish = { x: landing.x, y: Math.min(end - 8, landing.y + (id === 'pip' && !phone ? 55 : 27)) }
    markers = offsets.map((offset, i) => {
      const fraction = (i + 1) / (offsets.length + 1)
      if (id === 'pip') return {
        x: Math.round(home.x + (width - home.x) * (.22 + Math.sin(fraction * Math.PI) * .41)),
        y: Math.round(start + space * offset),
      }
      if (phone) return {
        x: Math.round(width * (.24 + .57 * fraction)),
        y: Math.round(start + space * (.55 + Math.sin(Math.PI * fraction) ** 4 * .23 + (offset - .5) * .15)),
      }
      return {
        x: Math.round(home.x + (find.x - home.x - (wide ? 91 : 50)) * fraction),
        y: id === 'tileset' ? launch.y : Math.round(start + space * offset),
      }
    })
    const waypoints = [launch]
    for (const [i, marker] of markers.entries()) {
      const prior = waypoints.at(-1)!
      if (!phone && id === 'aura') waypoints.push({ x: (prior.x + marker.x) / 2, y: start + space * (.61 + i * .045) })
      if (!phone && id === 'chest') waypoints.push({ x: marker.x - 10, y: prior.y }, { x: marker.x - 10, y: marker.y })
      waypoints.push(marker)
    }
    if (id === 'pip') waypoints.push({ x: home.x + (phone ? 35 : 57), y: start + space * .23 })
    if (!phone && id !== 'pip' && id !== 'tileset') waypoints.push({ x: find.x - 69, y: finish.y - 12 })
    if (id === 'tileset' && !phone) waypoints.push({ x: finish.x, y: launch.y })
    route = trace([...waypoints, finish])
    thresholds = markers.map(marker => route.findIndex(point => distance(point, marker) < 2.2))
    const cross = { x: find.x, y: find.y }
    sidePaths = id === 'swordsman' ? [
      trace([finish, cross, { x: find.x + 54, y: find.y }]),
      trace([{ x: find.x, y: find.y - 58 }, cross, { x: find.x, y: find.y + 50 }]),
    ] : []
    holes = id === 'fox' ? Array.from({ length: 25 }, (_, i) => ({
      x: (phone ? width * .47 : (home.x + finish.x) / 2) + (i % 5 - 2) * (phone ? 10 : 13) + (Math.floor(i / 5) % 2) * 3,
      y: start + space * (phone ? .63 : .66) + (Math.floor(i / 5) - 2) * 9 + Math.round(random(i, 7) * 2),
    })) : []
    drawSigns()
    paint(performance.now())
  }

  function drawSigns() {
    stops.replaceChildren(...markers.map((point, index) => {
      const stop = document.createElement('li')
      stop.className = 'yard-stop'
      stop.classList.toggle('is-reached', index < reached)
      stop.dataset.where = errandById[id].stops[index]!.where
      stop.style.left = `${point.x * scale}px`
      stop.style.top = `${point.y * scale}px`
      stop.textContent = options.stopLabel(id, index)
      return stop
    }))
  }

  function arrivalPosition(): Point {
    if (id === 'pip') return find
    if (!phone) return {
      x: find.x - (wide ? id === 'aura' ? 145 : 109 : 78),
      y: Math.min(groundBottom - 52, find.y + (id === 'aura' && wide ? 62 : 36)),
    }
    if (id === 'aura' || id === 'swordsman') {
      return { x: Math.round(width * .83), y: Math.min(groundBottom - 31, find.y + 72) }
    }
    return home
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
    const roughness = (x: number) => Math.round(Math.sin(x / 27) * 4 + random(x, 27) * 4)
    ctx.save()
    ctx.beginPath()
    for (let x = 0; x < width; x++) {
      const top = 12 + roughness(x)
      const bottom = height - 14 - roughness(x + 19)
      ctx.rect(x, top, 1, bottom - top)
    }
    ctx.clip()
    ctx.fillStyle = dark ? '#000' : '#51423e'
    ctx.fillRect(0, 0, width, height)

    const findRadius = running ? Math.max(0, (progress - .77) / .23) : 1
    const rx = id === 'pip' ? 47 : id === 'swordsman' ? 27 : wide ? 103 : 56
    const ry = id === 'swordsman' ? 27 : wide ? 72 : 58
    const oldFind = previousRoute.at(-1)
    const near = (x: number, y: number, points: Point[], radius: number) =>
      points.some(point => (point.x - x) ** 2 + (point.y - y) ** 2 < radius ** 2)
    const isGrass = (x: number, y: number) => {
      const p = { x, y }
      const nearRoute = near(x, y, trail, id === 'fox' ? 9 : 13) ||
        (running && near(x, y, receding, 13))
      const nearArm = opened > 0 && sidePaths.some(arm => near(x, y, arm, 13 * opened))
      const nearFind = Math.hypot((x - find.x) / rx, (y - find.y) / ry) < findRadius
      return !(nearRoute || nearArm || nearFind || distance(p, home) < 23 ||
        (running && oldFind && back < .33 && distance(p, oldFind) < 28 * (1 - back * 2)))
    }
    if (ground) terrain(ctx, ground, width, height, isGrass)
    const grass = dark ? ['#fff', '#a6a29e'] : ['#9aa65e', '#738047', '#bec681']
    for (let x = 0; x < width; x += 2) {
      const r = random(x, 91)
      ctx.fillStyle = grass[Math.floor(r * grass.length)]!
      blades(ctx, x, height - 13 - roughness(x + 19), 3 + Math.floor(r * 7), (r - .5) * 5)
    }
    const destination = pipPosition()
    drawMeadow(ctx, width, groundTop, groundBottom, dark, (x, y) =>
      !isGrass(x, y) || Math.hypot(x - home.x, y - home.y) < 82 ||
      Math.abs(x - find.x) < rx + 20 || Math.hypot(x - destination.x, y - destination.y) < 33 ||
      near(x, y, markers, 28))
    drawHouse(ctx, home, phone, dark)
    ctx.restore()
    for (let x = 0; x < width; x += 2) {
      const r = random(x, 27)
      ctx.fillStyle = grass[Math.floor(r * grass.length)]!
      blades(ctx, x, 14 + roughness(x), 3 + Math.floor(r * 8), (r - .5) * 6)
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
        ctx.fillStyle = dark ? '#e2d8e1' : '#ba8a78'
        ctx.fillRect(x - 3, y - 1, 7, 3)
        ctx.fillRect(x - 2, y - 2, 5, 5)
        ctx.fillRect(x + 4, y + 2, 1, 1)
        ctx.fillStyle = dark ? '#121014' : '#3d2936'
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
  window.addEventListener('resize', refresh)
  canvas.addEventListener('click', skip)
  refresh()
  schedule()
  return yard
}
