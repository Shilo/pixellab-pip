import { createWhisper } from 'whisper-i18n'
import { browser } from 'whisper-i18n/browser'
import en from './locales/en.json'

export const whisper = createWhisper()
export const { t } = whisper

// English comes with the page. Each other language is a small file of its own, loaded when it is needed.
whisper.addDictionary('en', en)
whisper.registerLoader(import.meta.glob(['./locales/*.json', '!./locales/en.json']))

export const language = browser(whisper, { persistKey: 'pixellab-pip-site-language' })
