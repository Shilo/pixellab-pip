import auraStill from '../../../docs/showcase/visual-effects/fantasy-aura-effects.png?url'
import pipStill from '../../../docs/showcase/pip/pip.png?url'
import type { WhisperKey } from 'whisper-i18n'
import { t, whisper } from '../i18n'
import { errandById } from '../yard/errands'
import type { ErrandId } from '../yard/types'
import { icon } from './icons'
import { escape, fillTexts, text } from './text'

export const recordHtml = `<section class="record" id="record" aria-labelledby="record-title"></section>`

const abc = ['a', 'b', 'c'] as const
let shown: ErrandId = 'aura'

// Two of the files move by themselves. With reduced motion their still versions stand in.
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const stills: Partial<Record<ErrandId, string>> = { aura: auraStill, pip: pipStill }

/** The whole file at a whole-number size that fits into the 256 pixels kept free for it. */
const zoom = (width: number, height: number) => Math.max(1, Math.floor(260 / Math.max(width, height)))
const picture = (id: ErrandId) => (calm.matches && stills[id]) || errandById[id].file.src

function draw() {
  const root = document.getElementById('record')!
  const e = errandById[shown]
  const k = (key: string) => key as WhisperKey
  const z = zoom(e.file.width, e.file.height)
  const open = root.querySelector('details')?.open
  const reading = root.contains(document.activeElement)
  root.innerHTML = `
    <h3 id="record-title" class="record-title" tabindex="-1" ${text('record.title')}></h3>
    <div class="record-asked">
      <h4 ${text('record.asked')}></h4>
      <blockquote lang="en" translate="no">${escape(e.asked)}</blockquote>
      <p class="small" ${text(e.askedIsSummary ? 'record.summary' : 'record.verbatim')}></p>
    </div>
    <div class="record-did">
      <h4 ${text('record.did')}></h4>
      <ol>${e.stops
        .map((s, i) => `<li data-where="${s.where}"><p ${text(k(`record.steps.${e.id}.${abc[i]}`))}></p><p class="small" ${text(s.where === 'pixellab' ? 'record.paid' : 'record.free')}></p></li>`)
        .join('')}</ol>
      <details${open ? ' open' : ''}>
        <summary>${icon('open', 14)}<span ${text('record.calls')}></span></summary>
        <ul class="calls">${e.stops
          .filter(s => s.call)
          .map(s => `<li><code translate="no">${escape(s.call!)}</code>${s.times ? ` <span data-times="${s.times}"></span>` : ''}</li>`)
          .join('')}</ul>
        <p><a href="${e.blueprint}" ${text('record.blueprint')}></a></p>
        <p><a href="${e.docs}" ${text('record.docs')}></a></p>
      </details>
    </div>
    <div class="record-got">
      <h4 ${text('record.got')}></h4>
      <p class="sheet"><img src="${picture(e.id)}" width="${e.file.width * z}" height="${e.file.height * z}" data-t-alt="record.alt.${e.id}" /></p>
      <p ${text(k(`record.result.${e.id}`))}></p>
      <p class="record-save">
        ${e.piece ? `<button type="button" class="button button-quiet" data-save-piece>${icon('save')}<span ${text(k(`record.savePiece.${e.id}`))}></span></button>` : ''}
        <a class="button button-quiet" href="${e.file.src}" download="${e.file.name}">${icon('save')}<span ${text('record.save')}></span></a>
      </p>
      <p class="small"><span ${text('record.license')}></span> <a href="https://github.com/Shilo/pixellab-pip/blob/main/docs/showcase/LICENSE.md" ${text('record.licenseLink')}></a></p>
    </div>`
  fillTexts(root)
  fillTimes()
  if (reading) document.getElementById('record-title')!.focus({ preventScroll: true })
}

function fillTimes() {
  for (const el of document.querySelectorAll<HTMLElement>('[data-times]')) el.textContent = t('record.times', { count: Number(el.dataset.times) })
}

/** Cuts the piece out of the sheet at its real size, pixel for pixel. */
async function savePiece() {
  const { file, piece } = errandById[shown]
  if (!piece) return
  const image = new Image()
  image.src = file.src
  await image.decode()
  const canvas = Object.assign(document.createElement('canvas'), { width: piece.width, height: piece.height })
  canvas.getContext('2d')!.drawImage(image, piece.x, piece.y, piece.width, piece.height, 0, 0, piece.width, piece.height)
  canvas.toBlob(blob => {
    if (!blob) return
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: piece.name })
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  })
}

export function showRecord(id: ErrandId) {
  if (id === shown) return
  shown = id
  draw()
}

export function startRecord() {
  document.getElementById('record')!.addEventListener('click', e => (e.target as HTMLElement).closest('[data-save-piece]') && void savePiece())
  whisper.subscribe(fillTimes)
  calm.addEventListener('change', () => document.querySelector('.sheet img')!.setAttribute('src', picture(shown)))
  draw()
}
