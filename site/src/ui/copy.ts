import type { WhisperKey } from 'whisper-i18n'
import { t, whisper } from '../i18n'
import { icon } from './icons'

/** A phone or tablet: the coding agent is most likely on another machine. */
export const handheld = matchMedia('(hover: none) and (pointer: coarse)').matches

/** Only then can the prompt travel from here to the computer. */
let canSend = handheld && 'share' in navigator

export const copyButton = (extra = '') =>
  `<button type="button" class="button copy ${extra}" data-copy><span class="copy-icon">${icon('copy')}${icon('check')}</span><span data-t="copy.button"></span></button>`

export async function toClipboard(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    // Older browsers and pages without permission: the old way, from a field off the screen.
    const field = Object.assign(document.createElement('textarea'), { value, readOnly: true })
    field.style.cssText = 'position:fixed;inset:0 auto auto 0;opacity:0'
    const back = document.activeElement as HTMLElement | null
    document.body.append(field)
    field.select()
    let done = false
    try {
      done = document.execCommand('copy')
    } catch {
      done = false
    }
    field.remove()
    back?.focus({ preventScroll: true })
    return done
  }
}

let state: 'idle' | 'done' | 'failed' = 'idle'
let timer = 0

const message = (): WhisperKey | undefined =>
  state === 'done' ? (canSend ? 'copy.nextPhone' : 'copy.next') : state === 'failed' ? (handheld ? 'copy.failedPhone' : 'copy.failed') : undefined

function draw() {
  const key = message()
  for (const b of document.querySelectorAll<HTMLElement>('[data-copy]')) {
    b.classList.toggle('is-done', state === 'done')
    b.querySelector<HTMLElement>('[data-t]')!.textContent = t(state === 'done' ? 'copy.done' : 'copy.button')
  }
  for (const note of document.querySelectorAll<HTMLElement>('[data-copy-note]')) {
    // The failure stands above the prompt already.
    const news = state === 'failed' && note.closest('.come') ? undefined : key
    note.textContent = t(news ?? (note.dataset.copyNote as WhisperKey))
    // Once there, the line stays, so that nothing jumps when the news is old.
    if (news) note.classList.remove('is-idle')
  }
  // After a failure, the help stands right above the selected prompt.
  const help = document.getElementById('prompt-help')!
  help.hidden = state !== 'failed'
  help.textContent = state === 'failed' ? t(key!) : ''
  document.getElementById('copy-live')!.textContent = key ? t(key) : ''
  document.documentElement.classList.toggle('prompt-copied', state === 'done')
}

/** Back to the start, but never while somebody is on the way to "Send". */
function rest() {
  if (document.activeElement?.matches('[data-send]')) timer = window.setTimeout(rest, 4000)
  else {
    state = 'idle'
    draw()
  }
}

export function startCopy() {
  document.addEventListener('click', async e => {
    const target = e.target as HTMLElement
    if (target.closest('[data-copy]')) {
      const done = await toClipboard(INSTALL_PROMPT)
      state = done ? 'done' : 'failed'
      draw()
      clearTimeout(timer)
      if (done) timer = window.setTimeout(rest, 12000)
      else {
        // Nothing left but the visitor's own hands: show the prompt and select it.
        const prompt = document.getElementById('prompt')!
        prompt.scrollIntoView({ block: 'center' })
        prompt.focus({ preventScroll: true })
        getSelection()!.selectAllChildren(prompt)
      }
    } else if (target.closest('[data-send]')) {
      try {
        await navigator.share({ title: t('copy.shareTitle'), text: INSTALL_PROMPT })
      } catch (error) {
        // The visitor closed the share sheet, or it never opened. Without it, the prompt is still copied.
        if ((error as Error).name === 'AbortError') return
        canSend = false
        document.documentElement.classList.remove('can-send')
        draw()
      }
    }
  })
  document.documentElement.classList.toggle('can-send', canSend)
  // A new language is a fresh page: old messages stay behind.
  whisper.subscribe(() => {
    if (state === 'failed') state = 'idle'
    draw()
  })
  // The visitor copied the prompt by hand after all.
  document.addEventListener('copy', () => {
    const flat = (s: string) => s.replace(/\s+/g, ' ').trim()
    if (state !== 'failed' || flat(String(getSelection())) !== flat(INSTALL_PROMPT)) return
    state = 'done'
    draw()
    clearTimeout(timer)
    timer = window.setTimeout(rest, 12000)
  })
  draw()
}
