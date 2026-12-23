import type { WhisperKey } from 'whisper-i18n'
import { t, whisper } from '../i18n'
import { copyButton, toClipboard } from './copy'
import { icon } from './icons'
import { sceneHtml } from '../way'
import { attr, escape, text } from './text'

const guide = 'https://github.com/Shilo/pixellab-pip/blob/main/docs/install.md'
const agents = { claude: 'Claude Code', codex: 'Codex', gemini: 'Gemini CLI', copilot: 'GitHub Copilot CLI', other: '' } as const
type Agent = keyof typeof agents
const ids = Object.keys(agents) as Agent[]

export const comeHtml = `
  <section class="come" id="come" aria-labelledby="come-word come-title">
    ${sceneHtml('come')}
    <p class="command-word" id="come-word" ${text('come.word')}></p>
    <div class="come-main">
      <h2 id="come-title" ${text('come.title')}></h2>
      <p class="come-body" ${text('come.body')}></p>
      <p class="hint" id="prompt-help" hidden></p>
      <blockquote class="prompt" id="prompt" tabindex="-1" ${attr('aria-label', 'come.prompt')} lang="en" translate="no">${escape(INSTALL_PROMPT)}</blockquote>
      <div class="do-row">${copyButton('button-main')}<button type="button" class="button button-send" data-send>${icon('send')}<span ${text('copy.send')}></span></button></div>
      <p class="hint" data-copy-note="hero.hint"></p>
    </div>
    <div class="come-side">
      <div>
        <h3 ${text('come.need')}></h3>
        <ul class="needs"><li ${text('come.needAgent')}></li><li ${text('come.needAccount')}></li><li ${text('come.needFree')}></li></ul>
      </div>
      <div>
        <h3 id="come-setup" ${text('come.setup')}></h3>
        <p class="say"><code translate="no">/pixellab-pip setup</code></p>
        <p ${text('come.setupBody')}></p>
      </div>
    </div>
    <div class="come-commands">
      <h3 id="come-commands" ${text('come.commands')}></h3>
      <div class="agents" role="tablist" aria-labelledby="come-commands">${ids
        .map((id, i) => `<button type="button" class="word" role="tab" id="agent-${id}" aria-controls="agent-panel" aria-selected="${!i}" tabindex="${i ? -1 : 0}" ${id === 'other' ? text('come.other' as WhisperKey) : 'translate="no"'}>${agents[id]}</button>`)
        .join('')}</div>
      <div class="agent-panel" id="agent-panel" role="tabpanel" tabindex="0" aria-labelledby="agent-claude"><pre translate="no"></pre></div>
      <button type="button" class="button button-quiet" id="copy-commands"><span class="copy-icon">${icon('copy')}${icon('check')}</span><span></span></button>
      <p class="sr" id="commands-live" aria-live="polite"></p>
      <p class="small"><a href="${guide}" ${text('come.guide')}></a></p>
      <p class="small"><span ${text('come.web')}></span> <a href="${guide}#claude-code-on-the-web" ${text('come.webLink')}></a></p>
    </div>
    ${sceneHtml('home')}
  </section>`

export function startCome() {
  const list = document.querySelector<HTMLElement>('.agents')!
  const panel = document.getElementById('agent-panel')!
  const tabs = [...list.querySelectorAll<HTMLElement>('[role="tab"]')]
  const pre = panel.querySelector('pre')!
  const copy = document.getElementById('copy-commands')!
  const live = document.getElementById('commands-live')!
  let done = false
  let timer = 0
  const draw = () => {
    copy.classList.toggle('is-done', done)
    copy.lastElementChild!.textContent = t(done ? 'copy.done' : 'come.copyCommands')
    live.textContent = done ? t('copy.done') : ''
  }
  const pick = (i: number, focus = false) => {
    const at = (i + ids.length) % ids.length
    tabs.forEach((tab, n) => {
      tab.setAttribute('aria-selected', String(n === at))
      tab.tabIndex = n === at ? 0 : -1
    })
    if (focus) tabs[at]!.focus()
    panel.setAttribute('aria-labelledby', tabs[at]!.id)
    pre.textContent = INSTALL_COMMANDS[ids[at]!]
    done = false
    draw()
  }
  list.addEventListener('click', e => {
    const at = tabs.indexOf((e.target as HTMLElement).closest<HTMLElement>('[role="tab"]')!)
    if (at >= 0) pick(at)
  })
  list.addEventListener('keydown', e => {
    const at = tabs.indexOf(document.activeElement as HTMLElement)
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: -1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    pick(to, true)
  })
  copy.addEventListener('click', async () => {
    done = await toClipboard(pre.textContent!)
    draw()
    clearTimeout(timer)
    if (done) timer = window.setTimeout(() => ((done = false), draw()), 4000)
    else {
      panel.focus()
      getSelection()!.selectAllChildren(pre)
    }
  })
  whisper.subscribe(draw)
  pick(0)
}

const repo = 'https://github.com/Shilo/pixellab-pip'
export const footHtml = `
  <footer class="foot">
    <p ${text('foot.unofficial')}></p>
    <ul>
      <li><a href="${repo}" ${text('foot.source')}></a></li>
      <li><a href="${repo}/blob/main/docs/README.md" ${text('foot.docs')}></a></li>
      <li><a href="${repo}/blob/main/docs/showcase/README.md" ${text('foot.showcase')}></a></li>
      <li><a href="${repo}/blob/main/docs/showcase/LICENSE.md" ${text('foot.artLicense')}></a></li>
      <li><a href="${repo}/issues" ${text('foot.issues')}></a></li>
      <li><a href="https://github.com/Shilo/Shilo/blob/main/TERMS.md" ${text('foot.terms')}></a></li>
    </ul>
  </footer>`
