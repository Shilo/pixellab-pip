// The agreement between the yard (src/yard) and the page around it.
export type ErrandId = 'aura' | 'chest' | 'swordsman' | 'fox' | 'tileset' | 'pip'
export type Theme = 'light' | 'dark'

/** A box in CSS pixels relative to the yard host. */
export interface Rect { x: number; y: number; width: number; height: number }

export interface Stop {
  /** `pixellab`: a call to PixelLab that the blueprint records. `computer`: free work on the user's own computer. */
  where: 'pixellab' | 'computer'
  /** The exact name from the blueprint, such as `POST /v2/generate-image-v2`. Only for `pixellab`. */
  call?: string
  /** How often the blueprint makes this call. */
  times?: number
}

export interface Errand {
  id: ErrandId
  /** The user's request, word for word from the blueprint or the showcase page. Never translated. */
  asked: string
  /** True when the repo only has a summary of the request. */
  askedIsSummary?: boolean
  stops: Stop[]
  /** How many pieces came back from the request, and the one that the visitor's word names. */
  pieces: number
  /** Bundled address of the whole file, its size in pixels, and the page that documents it. */
  file: { src: string; width: number; height: number; name: string }
  docs: string
  blueprint: string
  /** A clean crop for "Save PNG", in pixels of `file`. Leave it out when there is none. */
  piece?: { x: number; y: number; width: number; height: number; name: string }
}

export interface YardOptions {
  theme: Theme
  still: boolean
  /** Text on the sign at a stop, already translated. */
  stopLabel(id: ErrandId, stop: number): string
  /** Width in CSS pixels where the meadow continues below the yard. */
  meadow(): number
  /** The path has just reached this stop (also called, in order, when the run is skipped or still). */
  onStop?(id: ErrandId, stop: number): void
  /** The find is on the ground and Pip is back. */
  onFetched?(id: ErrandId): void
}

export interface Yard {
  rects(): { pip: Rect[]; house: Rect; find: Rect[]; stops: Rect[] }
  /** Bottom trail center in native pixels, and CSS pixels per native pixel. */
  exit(): { x: number; scale: number }
  /** Center of Pip relative to the host, in CSS pixels. */
  pip(): { x: number; y: number }
  /** Runs an errand. `still` draws the end state at once. A second call during a run finishes the first one at once. */
  run(id: ErrandId, still?: boolean): void
  /** Jumps to the end of the current run. */
  skip(): void
  setTheme(theme: Theme): void
  setStill(still: boolean): void
  /** Texts or the meadow continuation changed. */
  refresh(): void
  destroy(): void
}
