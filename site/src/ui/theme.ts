import type { Theme } from '../yard/types'

const key = 'pixellab-pip-site-theme'
const root = document.documentElement
const system = matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<(theme: Theme) => void>()

const stored = () => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export const theme = (): Theme => (root.dataset.theme === 'dark' ? 'dark' : 'light')

const apply = (next: Theme) => {
  root.dataset.theme = next
  listeners.forEach(tell => tell(next))
}

export function toggleTheme() {
  const next: Theme = theme() === 'dark' ? 'light' : 'dark'
  try {
    localStorage.setItem(key, next)
  } catch {
    // Private windows may refuse storage. The choice then lasts for this visit.
  }
  apply(next)
}

export const onTheme = (tell: (theme: Theme) => void) => listeners.add(tell)

// Without a choice, the page keeps following the system.
system.addEventListener('change', () => stored() ?? apply(system.matches ? 'dark' : 'light'))
