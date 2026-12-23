# Translating the PixelLab Pip site

`en.json` is the source. After changing it, run these in `site/`: `npx whisper-i18n todo`, translate what it lists, `npx whisper-i18n apply <file>`, `npm run check:locales`. The steps and rules are in `node_modules/whisper-i18n/skills/whisper-translate/SKILL.md`.

## Audience and tone

People who make games and work with a coding agent, many of them beginners. Short, warm and plain, like a friend who shows you their dog. Informal address (du, tu, tú, você, sen, kamu). No tool names where a plain word does the job, no exclamation marks beyond the source.

## What stays unchanged

PixelLab, PixelLab Pip, Pip, Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot CLI, Agent Skills, RPG Maker MZ, Aseprite, Godot, GIF, file names, commands. The requests in the record and the install prompt are quoted as they were typed, so they are not in these files.

## The dog commands

`stay.word`, `leave.word`, `drop.word`, `speak.word` and `come.word` are commands that people really give a dog in that language, not translations of the English words. They must still fit the text beside them: wait, do not touch, let go, bark, come here. `yard.ask` is the call to fetch, and each `yard.words` entry finishes that sentence ("Pip, fetch: an ice aura"). The last word, `yard.words.pip`, is a joke: he is told to fetch himself.

## Terms

| Concept | es | zh-Hans | pt-BR | ja | de | fr | ko | tr | id |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
