import { localeName } from 'whisper-i18n'
import { language, t, whisper } from '../i18n'
import { icon } from './icons'
import { attr, escape, text } from './text'

export const locales = ['en', 'es', 'zh-Hans', 'pt-BR', 'ja', 'de', 'fr', 'ko', 'tr', 'id'] as const
const auto = 'auto'

const names: Record<string, string> = { 'pt-BR': 'Português (Brasil)', 'zh-Hans': '简体中文' }
const nameOf = (id: string) => names[id] ?? localeName(id)
// The tag itself is small on phones.
const short: Record<string, string> = { 'pt-BR': 'Português', 'zh-Hans': '中文', id: 'Indonesia' }

/** The tag on the collar: a button that opens the list of languages. */
export const languageMenu = `
  <div class="tag" id="language">
    <button class="tag-button" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="language-list">
      ${icon('globe')}<span class="sr" ${text('nav.language')}></span><span class="tag-name"></span>
    </button>
    <div class="tag-list" id="language-list" role="menu" ${attr('aria-label', 'nav.language')} hidden></div>
  </div>`

export function startLanguageMenu() {
  const root = document.getElementById('language')!
  const button = root.querySelector('button')!
  const list = root.querySelector<HTMLElement>('.tag-list')!
  const items = () => [...list.querySelectorAll<HTMLButtonElement>('button')]

  const draw = () => {
    const choice = language.getChoice()
    const row = (id: string, name: string, lang: string) => {
      const on = id === (choice ?? auto)
      return `<button type="button" role="menuitemradio" aria-checked="${on}" tabindex="-1" data-id="${id}"${lang && ` lang="${lang}"`}><span class="tag-paw">${on ? icon('paw') : ''}</span><span>${escape(name)}</span></button>`
    }
    const at = list.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.id : undefined
    list.innerHTML = row(auto, t('nav.automatic'), '') + locales.map(id => row(id, nameOf(id), id)).join('')
    if (at) list.querySelector<HTMLElement>(`[data-id="${at}"]`)?.focus()
    const locale = whisper.getLocale()
    root.querySelector('.tag-name')!.textContent = short[locale] ?? nameOf(locale)
  }

  const focus = (i: number) => {
    const all = items()
    all[(i + all.length) % all.length]?.focus()
  }
  const open = () => {
    draw()
    list.hidden = false
    button.setAttribute('aria-expanded', 'true')
    ;(list.querySelector<HTMLElement>('[aria-checked="true"]') ?? items()[0])?.focus()
  }
  const close = (back: boolean) => {
    if (list.hidden) return
    list.hidden = true
    button.setAttribute('aria-expanded', 'false')
    if (back) button.focus()
  }

  button.addEventListener('click', () => (list.hidden ? open() : close(true)))
  button.addEventListener('keydown', e => {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && list.hidden) {
      e.preventDefault()
      open()
    }
  })
  list.addEventListener('keydown', e => {
    const at = items().indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === 'ArrowDown') focus(at + 1)
    else if (e.key === 'ArrowUp') focus(at - 1)
    else if (e.key === 'Home') focus(0)
    else if (e.key === 'End') focus(-1)
    else if (e.key === 'Escape') close(true)
    else if (e.key === 'Tab') return close(false)
    else if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Typing the first letter of a name jumps to it.
      const all = items()
      const hit = [...all.slice(at + 1), ...all.slice(0, at + 1)].find(b => b.textContent!.trim().toLocaleLowerCase().startsWith(e.key.toLocaleLowerCase()))
      hit?.focus()
      return
    } else return
    e.preventDefault()
  })
  list.addEventListener('click', async e => {
    const id = (e.target as HTMLElement).closest<HTMLElement>('[data-id]')?.dataset.id
    if (!id) return
    close(true)
    if (id === auto) await language.resetLocale()
    else await language.setLocale(id)
    draw()
  })
  document.addEventListener('pointerdown', e => root.contains(e.target as Node) || close(false))
  root.addEventListener('focusout', e => e.relatedTarget && !root.contains(e.relatedTarget as Node) && close(false))
  whisper.subscribe(draw)
  draw()
}
