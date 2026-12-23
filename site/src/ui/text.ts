import type { WhisperKey } from 'whisper-i18n'
import { t, whisper } from '../i18n'

/** Marks an element for a text: `<p ${text('hero.lead')}></p>`. */
export const text = (key: WhisperKey) => `data-t="${key}"`
/** Marks an attribute for a text: `<img ${attr('alt', 'yard.map')}>`. One per element and attribute. */
export const attr = (name: 'aria-label' | 'alt' | 'title', key: WhisperKey) => `data-t-${name}="${key}"`

export function fillTexts(root: ParentNode = document) {
  for (const el of root.querySelectorAll<HTMLElement>('[data-t]')) el.textContent = t(el.dataset.t as WhisperKey)
  for (const name of ['aria-label', 'alt', 'title'])
    for (const el of root.querySelectorAll(`[data-t-${name}]`)) el.setAttribute(name, t(el.getAttribute(`data-t-${name}`) as WhisperKey))
}

whisper.subscribe(() => fillTexts())

export const escape = (s: string) => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
