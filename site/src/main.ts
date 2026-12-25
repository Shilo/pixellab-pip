import './styles/base.css'
import './styles/first.css'
import './styles/rest.css'
import './styles/cjk.css'
import { language, t, whisper } from './i18n'
import { comeHtml, footHtml, startCome } from './ui/come'
import { commandsHtml, startCommands } from './ui/commands'
import { copyButton, startCopy } from './ui/copy'
import { errandsHtml, startErrands } from './ui/errands'
import { icon } from './ui/icons'
import { languageMenu, startLanguageMenu } from './ui/language'
import { recordHtml, startRecord } from './ui/record'
import { fillTexts, text } from './ui/text'
import { onTheme, theme, toggleTheme } from './ui/theme'
import { startWay, wayHtml } from './way'

const page = `
  <a class="skip" href="#main" ${text('nav.skip')}></a>
  <header class="top">
    <a class="name" href="#main" translate="no">PixelLab Pip</a>
    <div class="top-tools">
      <a class="sky" href="https://github.com/Shilo/pixellab-pip" aria-label="GitHub" title="GitHub">${icon('github', 28)}</a>
      <button class="sky" type="button" id="theme">${icon('sun', 24)}${icon('moon', 24)}</button>
      ${languageMenu}
    </div>
  </header>
  <main id="main" tabindex="-1">
    <section class="hero">
      <h1 ${text('hero.title')}></h1>
      <div class="hero-do">
        <p class="lead" ${text('hero.lead')}></p>
        <div class="do-row">${copyButton('button-main')}<button type="button" class="button button-send" data-send>${icon('send')}<span ${text('copy.send')}></span></button></div>
        <p class="hint is-idle" data-copy-note="hero.hint"></p>
      </div>
    </section>
    ${errandsHtml}
    ${wayHtml(recordHtml + commandsHtml + comeHtml)}
  </main>
  ${footHtml}
  <div class="bar" id="bar" inert><span class="bar-name" translate="no">PixelLab Pip</span>${copyButton()}</div>
  <p class="sr" id="copy-live" role="status"></p>`

await language.init({ fallback: 'en' })
document.getElementById('app')!.innerHTML = page
fillTexts()

const head = () => {
  document.title = t('meta.title')
  document.querySelector('meta[name="description"]')!.setAttribute('content', t('meta.description'))
  const button = document.getElementById('theme')!
  button.setAttribute('aria-label', t(theme() === 'dark' ? 'nav.toDay' : 'nav.toNight'))
  button.title = button.getAttribute('aria-label')!
}
document.getElementById('theme')!.addEventListener('click', toggleTheme)
onTheme(head)
whisper.subscribe(head)
head()

startLanguageMenu()
startCopy()
startRecord()
startWay(startErrands())
startCommands()
startCome()

// The slim bar carries the main action while neither of the two large buttons is on the screen.
const bar = document.getElementById('bar')!
const seen = new Set<Element>()
const place = () => (bar.inert = seen.size > 0 && !bar.contains(document.activeElement))
const watch = new IntersectionObserver(
  entries => {
    for (const e of entries) e.intersectionRatio > 0.7 ? seen.add(e.target) : seen.delete(e.target)
    place()
  },
  { threshold: [0, 0.75] },
)
bar.addEventListener('focusout', () => setTimeout(place))
document.querySelectorAll('.button-main').forEach(b => watch.observe(b))
