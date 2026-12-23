import aura from '../../../docs/showcase/visual-effects/fantasy-aura-effects.png?url'
import items from '../../../docs/showcase/item-icons/fantasy-rpg-inventory-bgremoved-8x8-32px.png?url'
import pipMoving from '../../../docs/showcase/pip/pip.gif?url'
import pipStill from '../../../docs/showcase/pip/pip.png?url'
import bark from '../../../skills/pixellab-pip/assets/bark.wav?url'
import type { WhisperKey } from 'whisper-i18n'
import { icon } from './icons'
import { attr, fillTexts, text } from './text'

const tree = 'https://github.com/Shilo/pixellab-pip/blob/main/docs/showcase/visual-effects/'

/** One piece of the real inventory sheet, three times its size. */
const item = (column: number, row: number) =>
  `<span class="item" aria-hidden="true" style="background-image:url('${items}');background-position:${-column * 96}px ${-row * 96}px"></span>`

const command = (name: 'stay' | 'leave' | 'drop' | 'speak', inside: string) => `
  <section class="command" id="${name}" aria-labelledby="${name}-word ${name}-title">
    <p class="command-word" id="${name}-word" ${text(`${name}.word`)}></p>
    <div class="command-say"><h2 id="${name}-title" ${text(`${name}.title`)}></h2>${inside}</div>
  </section>`

const answers = ['yes', 'no', 'auto'] as const
const after = { yes: 'stay.afterYes', no: 'stay.afterNo', auto: 'stay.afterAuto' } as const satisfies Record<string, WhisperKey>

export const commandsHtml = `<div class="commands">
  ${command(
    'stay',
    `<p ${text('stay.body')}></p>
    <figure class="ask">
      <figcaption class="small" ${text('stay.example')}></figcaption>
      <p class="ask-title"><b ${text('stay.ask')}></b> <span ${text('stay.cost')}></span></p>
      <ol>
        <li><code translate="no">create_character</code><p ${text('stay.one')}></p><p class="small" ${text('stay.oneNote')}></p></li>
        <li><code translate="no">animate_character</code><p ${text('stay.two')}></p><p class="small" ${text('stay.twoNote')}></p></li>
      </ol>
      <div class="ask-reply" role="group" ${attr('aria-label', 'stay.reply')}>${answers.map(a => `<button type="button" class="word" data-answer="${a}" aria-pressed="false" ${text(`stay.${a}`)}></button>`).join('')}</div>
      <p class="ask-after" role="status" data-t="stay.before"></p>
    </figure>`,
  )}
  ${command(
    'leave',
    `<dl class="hands-off">
      <div>${item(7, 6)}<dt ${text('leave.secret')}></dt><dd ${text('leave.secretBody')}></dd></div>
      <div>${item(4, 7)}<dt ${text('leave.assets')}></dt><dd ${text('leave.assetsBody')}></dd></div>
      <div>${item(1, 7)}<dt ${text('leave.truth')}></dt><dd ${text('leave.truthBody')}></dd></div>
    </dl>
    <p ${text('leave.careful')}></p>`,
  )}
  ${command(
    'drop',
    `<p ${text('drop.body')}></p>
    <div class="files">
      <p class="files-folder" translate="no">pixellab-pip-generations/</p>
      <ul>
        <li><a href="${tree}fantasy-aura-effects.gif" translate="no">fantasy-aura-effects.gif</a><span ${text('drop.gif')}></span></li>
        <li><a href="${tree}fantasy-aura-effects.png" translate="no">fantasy-aura-effects.png</a><span ${text('drop.sheet')}></span></li>
        <li><a href="${tree}fantasy-aura-effects.blueprint.json" translate="no">fantasy-aura-effects.blueprint.json</a><span ${text('drop.blueprint')}></span></li>
      </ul>
      <p class="small" ${text('drop.files')}></p>
      <img class="files-art" src="${aura}" width="256" height="256" alt="" loading="lazy" />
    </div>`,
  )}
  ${command(
    'speak',
    `<p ${text('speak.body')}></p>
    <div class="bark">
      <img id="bark-pip" src="${pipStill}" width="136" height="216" ${attr('alt', 'speak.alt')} loading="lazy" />
      <button type="button" class="button button-quiet" id="bark">${icon('play')}<span ${text('speak.button')}></span></button>
    </div>`,
  )}
</div>`

export function startCommands() {
  const stay = document.getElementById('stay')!
  stay.addEventListener('click', e => {
    const answer = (e.target as HTMLElement).closest<HTMLElement>('[data-answer]')?.dataset.answer as keyof typeof after | undefined
    if (!answer) return
    for (const b of stay.querySelectorAll<HTMLElement>('[data-answer]')) b.setAttribute('aria-pressed', String(b.dataset.answer === answer))
    const say = stay.querySelector<HTMLElement>('.ask-after')!
    say.dataset.t = after[answer]
    fillTexts(stay)
  })

  // The real completion sound of the skill, and only when somebody asks for it.
  const pip = document.getElementById('bark-pip') as HTMLImageElement
  let sound: HTMLAudioElement | undefined
  let rest = 0
  document.getElementById('bark')!.addEventListener('click', () => {
    sound ??= new Audio(bark)
    sound.currentTime = 0
    void sound.play()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    pip.src = pipMoving
    clearTimeout(rest)
    rest = window.setTimeout(() => (pip.src = pipStill), 6000)
  })
}
