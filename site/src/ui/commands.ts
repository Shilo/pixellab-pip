import bark from '../../../skills/pixellab-pip/assets/bark.wav?url'
import type { WhisperKey } from 'whisper-i18n'
import { sceneHtml, showBark, spendCoins } from '../way'
import { icon } from './icons'
import { attr, fillTexts, text } from './text'

const tree = 'https://github.com/Shilo/pixellab-pip/blob/main/docs/showcase/visual-effects/'

const command = (name: 'stay' | 'leave' | 'drop' | 'speak', inside: string) => `
  <section class="command" id="${name}" aria-labelledby="${name}-word ${name}-title">
    ${sceneHtml(name)}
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
      <div><dt ${text('leave.secret')}></dt><dd ${text('leave.secretBody')}></dd></div>
      <div><dt ${text('leave.assets')}></dt><dd ${text('leave.assetsBody')}></dd></div>
      <div><dt ${text('leave.truth')}></dt><dd ${text('leave.truthBody')}></dd></div>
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
    </div>`,
  )}
  ${command(
    'speak',
    `<p ${text('speak.body')}></p>
    <button type="button" class="button button-quiet" id="bark">${icon('play')}<span ${text('speak.button')}></span></button>`,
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
    spendCoins(answer !== 'no')
    fillTexts(stay)
  })

  // The real completion sound of the skill, and only when somebody asks for it.
  let sound: HTMLAudioElement | undefined
  document.getElementById('bark')!.addEventListener('click', () => {
    sound ??= new Audio(bark)
    sound.currentTime = 0
    void sound.play()
    showBark(1600)
  })
}
