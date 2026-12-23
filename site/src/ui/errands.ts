import type { WhisperKey } from 'whisper-i18n'
import { t, whisper } from '../i18n'
import { createYard } from '../yard'
import type { ErrandId } from '../yard/types'
import { showRecord } from './record'
import { text } from './text'
import { onTheme, theme } from './theme'

const still = matchMedia('(prefers-reduced-motion: reduce)')
const first: ErrandId = 'aura'
const order: ErrandId[] = ['aura', 'chest', 'swordsman', 'fox', 'tileset', 'pip']

export const errandsHtml = `
  <section class="yard" aria-labelledby="yard-title">
    <div class="yard-stage" id="yard"></div>
    <div class="yard-over">
      <div class="yard-head">
        <h2 id="yard-title" ${text('yard.title')}></h2>
        <p ${text('yard.note')}></p>
      </div>
      <div class="yard-ask" role="group" aria-labelledby="yard-ask">
        <span id="yard-ask" ${text('yard.ask')}></span>
        ${order.map(id => `<button type="button" class="word" data-word="${id}" aria-pressed="${id === first}" ${text(`yard.words.${id}` as WhisperKey)}></button>`).join('')}
      </div>
    </div>
    <p class="sr yard-live" role="status"></p>
  </section>`

export function startErrands() {
  const section = document.querySelector<HTMLElement>('.yard')!
  const [head, ask] = [section.querySelector<HTMLElement>('.yard-head')!, section.querySelector<HTMLElement>('.yard-ask')!]
  const live = section.querySelector<HTMLElement>('.yard-live')!
  let greeted = false
  let wanted = first
  const narrow = matchMedia('(width < 900px)')
  const stage = document.getElementById('yard')!
  const yard = createYard(stage, {
    theme: theme(),
    still: still.matches,
    stopLabel: (id, n) => t(`yard.stops.${id}.${'abc'[n]}` as WhisperKey),
    onFetched: id => {
      // A new word ends the old run at once. That one no longer counts.
      if (id !== wanted) return
      showRecord(id)
      if (greeted) live.textContent = id === 'pip' ? t('yard.backSelf') : t('yard.back', { thing: t(`yard.words.${id}` as WhisperKey) })
      greeted = true
    },
    // Wide: heading and words share the top. Narrow: the words lie under the finds, close to the thumb.
    insets: () => (narrow.matches ? { top: head.offsetHeight, bottom: ask.offsetHeight } : { top: ask.offsetTop + ask.offsetHeight, bottom: 0 }),
  })
  yard.run(first, true)
  onTheme(next => yard.setTheme(next))
  // Fonts, languages and window sizes change how much the heading and the words cover.
  const cover = new ResizeObserver(() => yard.refresh())
  cover.observe(head)
  cover.observe(ask)
  whisper.subscribe(() => yard.refresh())
  let throwing: Animation | undefined
  still.addEventListener('change', () => {
    yard.setStill(still.matches)
    if (still.matches) throwing?.finish()
  })
  ask.addEventListener('click', e => {
    const word = (e.target as HTMLElement).closest<HTMLElement>('[data-word]')
    if (!word) return
    const id = word.dataset.word as ErrandId
    for (const b of ask.querySelectorAll<HTMLElement>('[data-word]')) b.setAttribute('aria-pressed', String(b === word))
    live.textContent = ''
    wanted = id
    throwing?.cancel()
    throwing = undefined
    yard.skip()
    if (still.matches) return yard.run(id)
    throwing = toss(word, stage, yard.pip())
    throwing.onfinish = () => {
      throwing = undefined
      yard.run(id)
    }
  })
}

/** The word itself is the stick: a copy flies in an arc from its button to Pip. */
function toss(word: HTMLElement, stage: HTMLElement, pip: { x: number; y: number }) {
  const from = word.getBoundingClientRect()
  const ground = stage.getBoundingClientRect()
  const stick = word.cloneNode(true) as HTMLElement
  stick.removeAttribute('data-word')
  stick.removeAttribute('data-t')
  stick.setAttribute('aria-hidden', 'true')
  stick.tabIndex = -1
  stick.classList.add('is-thrown')
  stick.style.cssText = `left:${from.left - ground.left}px;top:${from.top - ground.top}px;width:${from.width}px`
  stage.append(stick)
  const dx = ground.left + pip.x - from.left - from.width / 2
  const dy = ground.top + pip.y - from.top - from.height / 2
  const high = Math.min(0, dy) - 70
  const steps = 10
  const frames = Array.from({ length: steps + 1 }, (_, i) => {
    const p = i / steps
    // A curve through the top of the arc, in whole pixels.
    const y = 2 * p * (1 - p) * high + p * p * dy
    return { translate: `${Math.round(dx * p)}px ${Math.round(y)}px`, scale: String(1 - p * 0.35) }
  })
  const flight = stick.animate(frames, { duration: 340, easing: 'linear' })
  flight.finished.catch(() => {}).then(() => stick.remove())
  return flight
}
