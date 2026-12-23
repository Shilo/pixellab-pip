import aura from '../../../docs/showcase/visual-effects/fantasy-aura-effects.gif?url'
import chest from '../../../docs/showcase/item-icons/fantasy-rpg-inventory-bgremoved-8x8-32px.png?url'
import swordsman from '../../../docs/showcase/rpg-maker-characters/rpg-maker-mz-character.png?url'
import fox from '../../../docs/showcase/gui-icons/animal-face-emoji-5x5-16px.png?url'
import tileset from '../../../docs/showcase/tilesets/topdown-dirt-grass-low-single-color-outline.png?url'
import pip from '../../../docs/showcase/pip/pip.gif?url'
import type { Errand } from './types'

const root = 'https://github.com/Shilo/pixellab-pip/blob/main/docs/showcase/'
const docs = (name: string) => root + name + '.md'
const blueprint = (name: string) => root + name + '.blueprint.json'

export const errandById: Record<Errand['id'], Errand> = {
  aura: {
    id: 'aura',
    asked: '/pixellab-pip create aura blueprint with energy, fire, water, ice, lightning, wind, nature, poison, darkness, holy, arcane, blood, bone, ghost, smoke, sand',
    stops: [
      { where: 'pixellab', call: 'POST /v2/generate-image-v2' },
      { where: 'pixellab', call: 'POST /v2/animate-with-text-v3', times: 16 },
      { where: 'computer' },
    ],
    pieces: 16,
    file: { src: aura, width: 256, height: 256, name: 'fantasy-aura-effects.gif' },
    docs: docs('visual-effects'),
    blueprint: blueprint('visual-effects/fantasy-aura-effects'),
  },
  chest: {
    id: 'chest',
    asked: '/pixellab-pip create complete 32px inventory item set for fantasy rpg. each item must be unique but consistent style. it must cover all the common items for an rpg game. no background, no border.',
    stops: [
      { where: 'pixellab', call: 'POST /v2/generate-image-v2' },
      { where: 'pixellab', call: 'POST /v2/remove-background' },
    ],
    pieces: 64,
    file: { src: chest, width: 256, height: 256, name: 'fantasy-rpg-inventory-bgremoved-8x8-32px.png' },
    docs: docs('item-icons'),
    blueprint: blueprint('item-icons/fantasy-rpg-inventory-bgremoved-8x8-32px'),
    piece: { x: 128, y: 224, width: 32, height: 32, name: 'treasure-chest.png' },
  },
  swordsman: {
    id: 'swordsman',
    asked: '@rpg-maker-character.blueprint.json mz, male with spiky red hair, brown eyes. wearing black kimono with only one katana attached to his back.',
    stops: [
      { where: 'pixellab', call: 'MCP create_character' },
      { where: 'pixellab', call: 'MCP animate_character' },
      { where: 'computer' },
    ],
    pieces: 4,
    file: { src: swordsman, width: 144, height: 192, name: 'rpg-maker-mz-character.png' },
    docs: docs('rpg-maker-characters'),
    blueprint: blueprint('rpg-maker-characters/rpg-maker-mz-character'),
  },
  fox: {
    id: 'fox',
    asked: '/pixellab-pip pixen create 25 unique 16x16 animal-face emojis in one shared flat style. each a different animal with its own vivid palette. simple geometry, flat shading, few colors, hard edges, transparent background. quantize each image to 8 colors and than create sprite sheet.',
    stops: [
      { where: 'pixellab', call: 'POST /v2/create-image-pixen', times: 25 },
      { where: 'computer' },
    ],
    pieces: 25,
    file: { src: fox, width: 80, height: 80, name: 'animal-face-emoji-5x5-16px.png' },
    docs: docs('gui-icons'),
    blueprint: blueprint('gui-icons/animal-face-emoji-5x5-16px'),
    piece: { x: 0, y: 0, width: 16, height: 16, name: 'fox-face.png' },
  },
  tileset: {
    id: 'tileset',
    asked: 'Generic top-down terrain matrix request for dirt lower terrain, grass upper terrain, and a grass-to-dirt transition.',
    askedIsSummary: true,
    stops: [{ where: 'pixellab', call: 'MCP create_topdown_tileset' }],
    pieces: 16,
    file: { src: tileset, width: 64, height: 64, name: 'topdown-dirt-grass-low-single-color-outline.png' },
    docs: docs('tilesets'),
    blueprint: blueprint('tilesets/topdown-dirt-grass-low-single-color-outline'),
  },
  pip: {
    id: 'pip',
    asked: 'pip create a 64px character based on .pip-mascot.md',
    stops: [
      { where: 'pixellab', call: 'MCP create_character' },
      { where: 'pixellab', call: 'MCP animate_character' },
      { where: 'computer' },
    ],
    pieces: 1,
    file: { src: pip, width: 34, height: 54, name: 'pip.gif' },
    docs: docs('pip-mascot'),
    blueprint: blueprint('pip/pip'),
  },
}

export const errands = Object.values(errandById)
