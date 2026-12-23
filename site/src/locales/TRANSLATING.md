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
| stay (command) | Quieto. | 等着。 | Fica. | 待て。 | Bleib. | Pas bouger. | 기다려. | Bekle. | Tunggu. |
| leave it (command) | Déjalo. | 别碰。 | Deixa. | ダメ。 | Pfui. | Laisse. | 안 돼. | Dokunma. | Jangan. |
| drop it (command) | Suelta. | 松口。 | Solta. | ちょうだい。 | Aus. | Donne. | 놔. | Bırak. | Lepas. |
| speak (command) | ¡Habla! | 叫一声！ | Late! | ほえて！ | Gib Laut! | Parle ! | 짖어! | Havla! | Gonggong! |
| come (command) | ¡Ven! | 过来！ | Vem! | おいで！ | Komm! | Viens ! | 이리 와! | Gel! | Sini! |
| fetch (command) | trae | 去捡 | busca | とってこい | hol | rapporte | 물어 와 | getir | ambil |
| errand | encargo | 差事 | busca | おつかい | Botengang | course | 심부름 | görev | tugas |
| coding agent | agente de programación | 编程智能体 | agente de programação | コーディングエージェント | Coding-Agent | agent de code | 코딩 에이전트 | kodlama ajanı | agen coding |
| install prompt | prompt de instalación | 安装提示词 | prompt de instalação | 導入プロンプト | Installations-Prompt | prompt d’installation | 설치 프롬프트 | kurulum istemi | prompt pemasangan |
| credits | créditos | 点数 | créditos | クレジット | Credits | crédits | 크레딧 | kredi | kredit |
| tileset | tileset | 图块集 | tileset | タイルセット | Tileset | tileset | 타일셋 | karo seti | tileset |
| blueprint (the file) | blueprint | 蓝图 | blueprint | ブループリント | Blueprint | blueprint | 블루프린트 | blueprint | blueprint |

The example prompts in `stay.one` and `stay.two` keep their English text, because PixelLab gets English, with the translation in brackets after it. Pip does the same in a real approval message.

## Pixel font for Japanese, Chinese and Korean

`src/fonts/fusion-pixel-<locale>.woff2` holds the letters A to Z and only the characters of that locale file. A new character falls back to the system font until the file is cut again. Get `fusion-pixel-12px-proportional-<ja|ko|zh_hans>.otf.woff2` from the [Fusion Pixel releases](https://github.com/TakWolf/fusion-pixel-font/releases), then run:

```bash
uvx --from fonttools --with brotli pyftsubset <font file> --text-file=src/locales/ja.json --unicodes=U+0020-007E --flavor=woff2 --layout-features="*" --no-hinting --output-file=src/fonts/fusion-pixel-ja.woff2
```
