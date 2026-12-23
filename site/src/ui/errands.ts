import type { WhisperKey } from 'whisper-i18n'
import { t, whisper } from '../i18n'
import { createYard } from '../yard'
import { errands } from '../yard/errands'
import type { ErrandId } from '../yard/types'
import { text } from './text'
import { onTheme, theme } from './theme'

const still = matchMedia('(prefers-reduced-motion: reduce)')
const first: ErrandId = 'aura'

export const errandsHtml = `
  <section class="yard" aria-labelledby="yard-title">
    <div class="yard-stage" id="yard"></div>
    <div class="yard-head">
      <h2 id="yard-title" ${text('yard.title')}></h2>
      <p ${text('yard.note')}></p>
    </div>
    <div class="yard-ask" role="group" aria-labelledby="yard-ask">
      <span id="yard-ask" ${text('yard.ask')}></span>
      ${errands.map(e => `<button type="button" class="word" data-word="${e.id}" aria-pressed="${e.id === first}" ${text(`yard.words.${e.id}` as WhisperKey)}></button>`).join('')}
    </div>
  </section>`

export function startErrands() {
  const section = document.querySelector<HTMLElement>('.yard')!
  const [head, ask] = [section.querySelector<HTMLElement>('.yard-head')!, section.querySelector<HTMLElement>('.yard-ask')!]
  const wide = matchMedia('(min-width: 900px)')
  const yard = createYard(document.getElementById('yard')!, {
    theme: theme(),
    still: still.matches,
    stopLabel: (id, n) => t(`yard.stops.${id}.${'abc'[n]}` as WhisperKey),
    insets: () => (wide.matches ? { top: head.offsetHeight + ask.offsetHeight, bottom: 0 } : { top: head.offsetHeight, bottom: ask.offsetHeight }),
  })
  yard.run(first, true)
  onTheme(next => yard.setTheme(next))
  still.addEventListener('change', () => yard.setStill(still.matches))
  whisper.subscribe(() => yard.refresh())
  ask.addEventListener('click', e => {
    const id = (e.target as HTMLElement).closest<HTMLElement>('[data-word]')?.dataset.word as ErrandId | undefined
    if (!id) return
    for (const b of ask.querySelectorAll('[data-word]')) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.word === id))
    yard.run(id)
  })
}
