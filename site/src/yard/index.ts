import day from '../../../docs/showcase/tilesets/tileset-showcase-16px-topdown-atlas.png?url'
import night from '../../../docs/showcase/tilesets/one-bit-black-green-topdown-tileset.png?url'
import auraStill from '../../../docs/showcase/visual-effects/fantasy-aura-effects.png?url'
import pipStill from '../../../docs/showcase/pip/pip.png?url'
import { errandById } from './errands'
import { showFind } from './finds'
import { frameAt, loadGif, loadImage } from './images'
import { arrival, crossing, departure, drawPuff, drawRustle, returning, trailProgress } from './motion'
import { blades, distance, random, terrain, trace } from './terrain'
import type { Point } from './terrain'
import type { ErrandId, Yard, YardOptions } from './types'
import './yard.css'

export { errands } from './errands'

const profile: Record<ErrandId, number[]> = {
  aura: [0.34, -0.13, 0.30],
  chest: [-0.26, -0.20],
  swordsman: [0.12, 0.27, -0.23],
  fox: [0.31, 0.21],
  tileset: [-0.30],
  pip: [0.12, -0.30, 0.24],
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
  let home: Point = { x: 0, y: 0 }
  let find: Point = home
  let groundBottom = 0
  let route: Point[] = []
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
    const target = phone ? Math.max(620, top + bottom + 330) : Math.max(560, top + bottom + 340)
    width = Math.floor(hostWidth / scale)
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
    groundBottom = end
    const space = end - start
    home = { x: phone ? Math.round(width * .19) : Math.round(width * .11), y: start + Math.round(space * (phone ? .22 : .51)) }
    const findTop = id === 'chest' ? 76 : id === 'fox' ? 69 : id === 'aura' && !phone ? 69 : 55
    find = { x: Math.round(width * (phone ? .62 : .77)), y: start + Math.max(findTop, Math.round(space * (phone ? .32 : .48))) }
    const offsets = profile[id]
    markers = offsets.map((offset, i) => {
      const fraction = (i + 1) / (offsets.length + 1)
      if (phone) return {
        x: Math.round(width * (0.10 + 0.82 * fraction + offset * .12)),
        y: Math.round(start + space * (0.52 + Math.sin(Math.PI * fraction) ** 4 * .29 + offset * .16)),
      }
      return { x: Math.round(width * (.21 + .43 * fraction)), y: Math.round(start + space * (.51 + offset * .55)) }
    })
    const landing = arrivalPosition()
    route = trace([
      { x: home.x, y: home.y + 31 },
      ...markers,
      ...(phone || id === 'pip' ? [] : [{ x: find.x - 68, y: find.y + 31 }]),
      { x: landing.x, y: Math.min(end - 7, landing.y + (id === 'pip' && !phone ? 48 : 24)) },
    ])
    thresholds = markers.map(marker => route.findIndex(point => distance(point, marker) < 2.2))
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
    if (!phone) return { x: find.x - 105, y: find.y + 32 }
    if (id === 'aura' || id === 'swordsman') {
      return { x: Math.round(width * .83), y: Math.min(groundBottom - 31, find.y + 72) }
    }
    return { x: Math.round(width * .18), y: find.y + 41 }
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

    if (ground) {
      terrain(ctx, ground, width, height, (x, y) => {
        const p = { x, y }
        const nearRoute = trail.some(point => distance(p, point) < 13) ||
          (running && receding.some(point => distance(p, point) < 13))
        const findRadius = running ? Math.max(0, (progress - .77) / .23) : 1
        const nearFind = Math.hypot((x - find.x) / (phone ? .88 : 1.4), (y - find.y) * .92) <
          (phone ? 47 : 66) * findRadius
        const oldFind = previousRoute.at(-1)
        return !(nearRoute || nearFind || distance(p, home) < 23 ||
          (running && oldFind && back < .33 && distance(p, oldFind) < 28 * (1 - back * 2)))
      })
    }
    const grass = dark ? ['#fff', '#a6a29e'] : ['#9aa65e', '#738047', '#bec681']
    for (let x = 0; x < width; x += 2) {
      const r = random(x, 91)
      ctx.fillStyle = grass[Math.floor(r * grass.length)]!
      blades(ctx, x, height - 13 - roughness(x + 19), 3 + Math.floor(r * 7), (r - .5) * 5)
    }
    ctx.restore()
    for (let x = 0; x < width; x += 2) {
      const r = random(x, 27)
      ctx.fillStyle = grass[Math.floor(r * grass.length)]!
      blades(ctx, x, 14 + roughness(x), 3 + Math.floor(r * 8), (r - .5) * 6)
    }

    const time = still ? 0 : elapsed
    const destination = pipPosition()
    const pip = (gifs.pip && frameAt(gifs.pip, time)) ?? images.home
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
          showFind(ctx, id, find, phone, theme, time, images[id], gifs[id])
        }
      }
    } else {
      if (id !== 'pip' && pip) {
        ctx.drawImage(pip, destination.x - 17, destination.y - 27)
      }
      showFind(ctx, id, find, phone, theme, time, images[id], gifs[id])
    }
    if (id === 'fox') {
      // One quiet mark for each paid image call. Follow the same path as the rustle.
      for (let i = 0; i < 25; i++) {
        const point = route[Math.floor((i + 1) / 26 * (route.length - 1))]
        if (point && (i + 1) / 26 < progress) {
          const x = Math.round(point.x)
          const y = Math.round(point.y) + (i % 2 ? 3 : -3)
          ctx.fillStyle = dark ? '#c1aebf' : '#c29373'
          ctx.fillRect(x - 3, y + 1, 7, 2)
          ctx.fillStyle = dark ? '#181018' : '#4c312b'
          ctx.fillRect(x - 2, y - 1, 5, 2)
          ctx.fillRect(x - 1, y - 2, 3, 3)
        }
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
