import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// The site shows the install texts exactly as the docs have them. If a heading moves, the build stops here.
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const block = (doc: string, after: string) => {
  const at = doc.indexOf(after)
  const found = at < 0 ? null : /```text\n([\s\S]*?)\n```/.exec(doc.slice(at))
  if (!found) throw new Error(`No text block after "${after}"`)
  return found[1]!
}
const readme = read('README.md')
const guide = read('docs/install.md')
const agent = (name: string) => block(guide, `<summary><strong>${name}</strong></summary>`)

export default defineConfig({
  // Relative paths: the built site works under any folder.
  base: './',
  // The art comes straight from ../docs/showcase, so the repo holds it once.
  server: { fs: { allow: ['..'] } },
  build: { target: 'es2022', assetsInlineLimit: 0 },
  define: {
    INSTALL_PROMPT: JSON.stringify(block(readme, '### Agent-Assisted Install (Recommended)')),
    INSTALL_COMMANDS: JSON.stringify({
      claude: agent('Claude Code'),
      codex: agent('Codex'),
      gemini: agent('Gemini CLI'),
      copilot: agent('GitHub Copilot CLI'),
      other: block(guide, '## Cross-Agent CLI'),
    }),
  },
})
