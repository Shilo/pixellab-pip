import type en from './locales/en.json'

declare module 'whisper-i18n' {
  interface Register {
    dictionary: typeof en
  }
}
