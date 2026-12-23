import day from '../../../docs/showcase/tilesets/tileset-showcase-16px-topdown-atlas.png?url'
import night from '../../../docs/showcase/tilesets/one-bit-black-green-topdown-tileset.png?url'
import auraStill from '../../../docs/showcase/visual-effects/fantasy-aura-effects.png?url'
import pipStill from '../../../docs/showcase/pip/pip.png?url'
import { errandById } from './errands'
import { showFind } from './finds'
import { frameAt, loadGif, loadImage } from './images'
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
  let route: Point[] = []
  let markers: Point[] = []
  let reached = 0
  let animation = 0
  let clock = 0
  let elapsed = 0
  let lastPaint = 0

  const resize = new ResizeObserver(refresh)
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    schedule()
  })

  function refresh() {
    if (destroyed || host.clientWidth < 1) return
    const hostWidth = host.clientWidth
    phone = hostWidth < 700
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
    const space = end - start
    home = { x: phone ? Math.round(width * .19) : Math.round(width * .11), y: start + Math.round(space * (phone ? .22 : .51)) }
    find = { x: Math.round(width * (phone ? .65 : .77)), y: start + Math.round(space * (phone ? .32 : .48)) }
    const offsets = profile[id]
    markers = offsets.map((offset, i) => {
      const fraction = (i + 1) / (offsets.length + 1)
      if (phone) return {
        x: Math.round(width * (0.26 + 0.53 * fraction + offset * .35)),
        y: Math.round(start + space * (0.54 + Math.sin(Math.PI * fraction) * .23 + offset * .16)),
      }
      return { x: Math.round(width * (.21 + .43 * fraction)), y: Math.round(start + space * (.51 + offset * .55)) }
    })
    route = trace([
      { x: home.x, y: home.y + 31 },
      ...markers,
      { x: find.x - (phone ? 9 : 55), y: find.y + 35 },
    ])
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

  function paint(now: number) {
    if (destroyed || width === 0) return
    lastPaint = now
    ctx.clearRect(0, 0, width, height)
    const dark = theme === 'dark'
    const ground = images[theme]
    const roughness = (x: number) => Math.round(Math.sin(x / 27) * 4 + random(x, 27) * 4)
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(0, 12 + roughness(0))
    for (let x = 0; x <= width; x++) ctx.lineTo(x, 12 + roughness(x))
    for (let x = width; x >= 0; x--) ctx.lineTo(x, height - 14 - roughness(x + 19))
    ctx.closePath()
    ctx.clip()
    ctx.fillStyle = dark ? '#000' : '#51423e'
    ctx.fillRect(0, 0, width, height)

    if (ground) {
      terrain(ctx, ground, width, height, (x, y) => {
        const p = { x, y }
        const nearRoute = route.some(point => distance(p, point) < 11)
        const nearFind = Math.hypot((x - find.x) / (phone ? .88 : 1.25), (y - find.y) * .92) < (phone ? 47 : 66)
        return !(nearRoute || nearFind || distance(p, home) < 23)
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
    if (id !== 'pip') {
      const pip = (gifs.pip && frameAt(gifs.pip, time)) ?? images.home
      if (pip) ctx.drawImage(pip, home.x - 17, home.y - 27)
    }
    showFind(ctx, id, find, phone, theme, time, images[id], gifs[id])
  }

  function tick(now: number) {
    animation = 0
    if (!visible || document.hidden || destroyed || still) return
    elapsed += clock ? Math.min(50, now - clock) : 0
    clock = now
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

  function run(next: ErrandId) {
    id = next
    elapsed = 0
    reached = 0
    refresh()
    for (const index of errandById[id].stops.keys()) {
      stops.children[index]?.classList.add('is-reached')
      reached++
      options.onStop?.(id, index)
    }
    options.onFetched?.(id)
    schedule()
  }

  const yard: Yard = {
    run,
    skip() {},
    setTheme(next) { theme = next; paint(performance.now()) },
    setStill(next) { still = next; paint(performance.now()); schedule() },
    refresh,
    destroy() {
      destroyed = true
      resize.disconnect()
      intersection.disconnect()
      document.removeEventListener('visibilitychange', schedule)
      window.removeEventListener('resize', refresh)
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
  refresh()
  schedule()
  return yard
}
