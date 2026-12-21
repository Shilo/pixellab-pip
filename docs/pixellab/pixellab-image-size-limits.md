# PixelLab Image Size Limits (Minimum And Maximum)

Last reviewed: 2026-12-21 (UTC snapshot: REST 8-direction character route removed; character equipment and tileset extensions documented).

> **2026-12-21 API refresh.** REST v2 has 150 paths / 175 operations and 355 schemas; the 8-direction character creation REST route is removed (MCP `create_character(n_directions=8)` remains). Character creation adds `paperdoll_base`; top-down tilesets add `extended` Pro tall sets (30 tiles); room and asset-sync routes add furniture-to-Objects and room pack download. The 2026-11-06 probe rows below for `create-character-with-8-directions` are retained as historical evidence only, not as a current route.

> **2026-11-06 API refresh.** REST v2 still has 102 paths / 113 operations and 275 schemas; eight schemas changed without inventory additions. REST `/create-character-with-4-directions` documents `view="oblique"` (a high top-down oblique projection, max 128px). The eight-direction request schema also lists `oblique`, but its description says four directions only; treat that conflict as unresolved. REST `/create-8-direction-object` may pad the requested size to fit the generation grid, so verify the final canvas from the completed object. PixFlux `no_background: true` yields transparency through 40,000 pixels of area; larger canvases return a flat single-color background for the same charge.

> **2026-11-02 UTC contract refresh.** Managed custom Skeleton v3 now accepts 3–15 frames (default 8); the shared managed-animation schema's outer minimum falls from 4 to 3, while v3 still requires even 4–16 and PixMiniMax multiples of four 4–40. Managed directions now have an explicit eight-facing enum. MCP Pro Flash creation now states its custom 16–256px, multiple-of-four bounds alongside REST; MCP Character Pro caps input at 128px while REST `ProImageSize` remains 168px. New MCP room tools have fixed floor-plan/view geometry, described in [the room reference](../../skills/pixellab-pip/references/scenes-and-backgrounds.md#furnished-rooms); no REST room route was added.

> **2026-10-29 UTC refresh.** REST `generate-font-pro` and MCP `create_font` add native 12px and 24px glyphs (8/12/16/24/32/64). MCP now prints numeric bounds on existing parameters; this does not establish when server enforcement began. Its `create_image_pro` width description now lists all ten nearest-aspect size buckets, including 21:9 792×336; the per-axis declaration still has no upper bound.

> **2026-10-25 API refresh.** REST `create-image-pixen` and MCP `create_image_pixen` now say `no_background: true` is allowed up to 65,536 px of area (for example 256×256 or 512×128) and larger canvases are refused with it on, replacing the 2026-10-19 "returns opaque" wording. REST `POST /estimate-skeleton` now accepts any image up to 256×256: it pads internally to the next 16/32/64/128/256 square and returns coordinates as fractions of the image you sent. Standard top-down tilesets (now Pixen-based) accept any `transition_size` from 0 to 1, but values above 0.5 need 16px tiles. `portrait-character-pro` dropped its "2K" render wording for 128/160.

> **2026-10-19 API refresh.** MCP `create_image_pixen` now says `no_background` transparency holds only up to about 65,536 px of canvas area (for example 256×256 or 512×128); larger canvases currently return fully opaque. REST `POST /vfx` accepts an optional PNG or GIF sprite up to 512×512 per frame and 32 frames, and says to crop or pad rather than rescale pixel art. The raw MCP and REST PixMiniMax descriptions no longer state a Tier 1 gate.

> **2026-10-15 API refresh.** REST `POST /normal-map` accepts 8–512px-per-side PNG sprites and horizontal strips up to 32 equal frames. MCP managed `animate_character` v3 now documents a canvas-area × frame-count cap; the REST managed schema does not publish that cap. MCP `create_character` now clarifies that Standard `size` is subject size and its stored canvas is about 40% larger.

> **2026-10-05 API refresh.** Managed character animation adds the documented PixMiniMax mode: up to 40 frames at the stored character size (“any size” in the public description). Its optional custom start frame is capped at 256×256; managed v3 remains capped at 256×256. The 2026-10-03 and 2026-09-25 notes below are retained as earlier snapshot records.

> **2026-10-03 API refresh.** Pro Flash adds native `48x48` and `128x128` presets to image, character, and object creation. The refreshed Skeleton v3 REST/MCP descriptions retain beta status and the 3–15 / 256×256 limits but no longer state a Tier 1 gate. The 2026-09-25 note below is retained as the earlier snapshot record.

> **2026-09-25 API refresh.** Added REST/MCP Skeleton v3 animation (Tier 1+, 3–15 keypoint frames, input up to 256×256) and REST `/image-to-text` (input up to 4096×4096). `edit-image-pixen` now requires source and target dimensions in multiples of four; the target remains area-capped at 256×256 and is padded with transparency instead of rescaled.

> **2026-09-08 schema refresh.** Four measured limits moved and one conflict closed: `create-tiles-pro` `tile_size` max dropped 256 → **128**, matching its prose and the MCP tool; `create-1-direction-object` `size` min dropped 32 → **16** and `create-8-direction-object` 32 → **24**; `image-to-pixelart` input max rose 1280 → **2048** and its `output_size` max 320 → **512**. The probe results recorded against the old floors were correct when run and are kept as history, not as current bounds. The refresh also added the Cleanup endpoints and `edit-image-pixen` (see [Edit / Convert / Utility](#rest-v2-limits--edit--convert--utility)) and a new `override_frame_size` on `create-character-state`.

> **All maxima in this document were measured on a Tier 2 ("Pixel Artisan") subscription.** PixelLab gates max image *size* by plan tier (a soft limit under the hard schema caps). See [Tier / Plan Size Gating](#tier--plan-size-gating-soft-limits) — lower tiers cap several endpoints below the numbers below.

Purpose: document the true minimum and maximum image-size hard limits for every PixelLab REST v2 / MCP tool, separate client-side Aseprite-extension limits from the actual API limits, and record what the schema enforces versus what the server enforces at generation time. This is a research spike for routing and verification. It is not the canonical agent instruction contract.

Motivating goal: support `8px` and `16px` icons, items, and tilesets if the tools allow it. The `32x32` minimum seen in some workflows prompted this review; that floor turned out to be a client-side editor limit, not an API limit.

Source: raw `https://api.pixellab.ai/v2/openapi.json`, parsed field-by-field **and endpoint description by endpoint description** — several endpoints (`inpaint-v3`, `rotate`, `animate-with-text-v3`, `estimate-skeleton`) state their real bounds only in prose while their fields are loose or unbounded, so field schemas alone under-report. MCP bounds come from live tool schemas, not `https://api.pixellab.ai/mcp/docs`. The 2026-10-15 refresh rechecked the `generate-with-style-v2` output-count ladder; the 2026-10-03 refresh checked Skeleton v3 and Pro Flash changes, and older values were checked 2026-07-15. Numbers below are quoted, not inferred. Refresh before exact integrations.

## How To Read These Limits

Most generation endpoints enforce size in up to two layers, and the effective allowed size is the intersection of both:

1. **Per-axis schema bounds** — the request JSON schema puts a `minimum`/`maximum` (or `enum`) on the `image_size.width` / `image_size.height` (or `size` / `tile_size`) fields. These are validated on the request; a value outside them is rejected before generation (FastAPI/Pydantic `422`).
2. **Prose rules layered on top** — total **area** caps, **aspect-ratio**-dependent maxima, **divisibility** requirements, and **padding** behavior, described in the endpoint/field descriptions and enforced during generation. Example of generation-time enforcement: a top-down `color_image` of the wrong size passes request validation but the background job fails with an internal `Expected image of size 64x64`.

So "max 512×512" can mean a per-axis cap, a square-area cap, or an aspect-specific cap depending on the endpoint. The tables call out which.

## Tier / Plan Size Gating (Soft Limits)

Reviewed 2026-07-13. PixelLab gates maximum image **size** by subscription tier — a soft limit that sits *under* the hard per-request schema caps and is a **distinct axis from the monthly generation quota**. **Every other maximum in this document was measured on Tier 2, so it is a Tier-2 ceiling, not a universal one.**

Every image endpoint, with its per-tier max size. `?` = **genuinely undocumented** — no tier-size language exists for it in the raw schema (only edit-image carries one) or on any tool docs page (checked `create-image-flux`, `edit-image`, `text2animation`, `rotate`, `create-image-pro`, `consistent-style`, `create-ui-elements-pro`; only the first three publish a size ladder). The Tier-2 column is what this account measured; `?` cells can be filled **only** by re-probing on a Free/Tier-1 account.

| Endpoint | Free | Tier 1 (Apprentice) | Tier 2+ (tested here) | Status |
|---|---|---|---|---|
| `create-image-pixflux` / `-background` | 200×200 | 320×320 | 400×400 | documented (docs) |
| `edit-image` / `edit-images-v2` | **200×200** | 320×320 | 400×400 | documented (docs **+ raw schema**) |
| `animate-with-text*` | — (T1+ only) | 256×256 | 256×256 | documented (docs) |
| `rotate` | 16/32/64/128 | 16/32/64/128 | 16/32/64/128 | no tier gate |
| `generate-image-v2` | `?` | `?` | 792×688 aspect buckets (16:9 688×384, sq 512×512) | **tier undocumented — untested** |
| `create-image-pixen` | `?` | `?` | 512×512 area | **tier undocumented — untested** |
| `create-image-bitforge` | `?` | `?` | 200×200 | **tier undocumented — untested** |
| `generate-with-style-v2` | `?` | `?` | 512×512 | **tier undocumented — untested** |
| `create-ui-asset` | `?` | `?` | 688×688 | **tier undocumented — untested** |
| `create-character-*` | `?` | `?` | per Characters table | **tier undocumented** |
| tilesets / tiles | `?` | `?` | per Tilesets table | feature needs Apprentice+; size tier undocumented |

The **only** tier-size gate encoded in the raw OpenAPI JSON is edit-image's Free-tier 200×200; the pixflux and animation ladders live on per-tool docs pages, enforced server-side (verified: no other `tier`/`Requires Tier` size language in the schema). For the `?` rows, the priority test is `generate-image-v2`: on a Free/Tier-1 account, does it still accept 688×384 and 512×512, or clamp toward ~320/200 like pixflux does?

Tiers map Apprentice = 1, Artisan = 2, Architect = 3 (docs gate Map Workshop behind "Requires Pixel Apprentice or higher"), matching the `Tier 2: Pixel Artisan` label the balance endpoint returns in `subscription.plan`. Prices are medium-confidence (pricing page is a JS SPA). Sources: `https://www.pixellab.ai/docs/tools/create-image-flux`, `.../edit-image`, `.../text2animation`, `.../rotate`; raw `https://api.pixellab.ai/v2/openapi.json`.

## Empirical Verification (2026-07-11)

The per-axis minimums and maximums below were not just read from the schema — they were live-probed and confirmed as hard rejections. Method: send an out-of-range size (below the minimum or above the maximum) to each endpoint whose size field is schema-constrained, which returns `422` at request validation before any job is created. This is safe (no generation, no credits) and proves the limit is a **reject**, not a silent clamp.

- **74 out-of-range probes (42 below-minimum + 32 above-maximum) across all size-constrained endpoints returned `422`.** Every error was a Pydantic `greater_than_equal` / `less_than_equal` / `enum` violation naming the exact bound (e.g. `Input should be greater than or equal to 16`, `Input should be less than or equal to 792`, `Input should be 16, 32 or 64`).
- **Zero cost, confirmed by a before/after balance snapshot.** The two balance readings were byte-identical across both runs (`$0.00` delta). No background jobs were created.
- `8px` was rejected by every image/tile/icon/character/object endpoint. `16px` was additionally rejected by every `ge 32` / `ge 64` / `ge 192` endpoint. Every per-axis maximum in the tables was confirmed by an over-max rejection.
- **These validation probes cover the per-axis min/max and enum bounds only.** They do not exercise the *generation-time* area/aspect/divisibility rules (e.g. a square-vs-16:9 max, a "min area 32×32", or a `÷4` requirement) — those are enforced after acceptance and can only be confirmed with a paid call. See "What Is Still Uncertain".
- **There is no way to cancel a job to avoid a charge.** The API exposes only `GET /background-jobs/{job_id}` (status) — no cancel endpoint. The `DELETE` routes remove *finished* managed assets (character/object/ui-asset) and do not refund the generation. Once a valid request is accepted, the credit is committed. "Submit then cancel" is not possible.

Not live-tested (would cost credits, because the value is valid and starts a real generation): valid `16px`+ sizes, `remove-background` at ≤`8px` (its min is `1`), and `generate-font-pro` with `glyph_px: 8`. Their limits are taken from the schema. `16px` *success* for icons/items/tilesets is already evidenced by committed showcase assets.

## Bottom Line

- **From-scratch icon, item, and tile creation generally starts at `16px`; several routes floor at `32`.** This is not a universal image-processing floor: font glyphs support native `8` and `12`, normal maps accept `8×8` frames, and background removal has a per-axis minimum of `1`. Pixen editing declares target width/height ≥1 with multiples-of-four constraints; that schema is not proof of a tested tiny edit result. See the route rows for input-area and target rules.
- **From-scratch `8px` icons, items, and tilesets are not supported by the dedicated creation routes** (see the validation probes). Font `glyph_px` instead accepts `[8, 12, 16, 24, 32, 64]`. Do not extend the creation-route floor to image editing or post-processing.
- **`16px` icons, items, and tilesets are supported at the API level.** The remaining `16px` risk is semantic quality for non-tile item sprites (they drift larger), already characterized in the 16px spike — not a hard-limit problem.
- **The `32x32` minimum users hit in the PixelLab Aseprite extension is a client-side editor limit,** not an API floor. Different editor tools apply different local minimums.
- Maxima vary widely and are often larger than the product wording implies (for example `generate-image-v2` per-axis max is `792×688`, not `512`). `create-tiles-pro` used to **validate** up to `256` while its own prose and the MCP tool both said `128`; the 2026-09-08 schema lowered the field maximum to `128`, so all three now agree and the conflict is closed.

## Client-Side (Aseprite Extension) vs API

Review of the official PixelLab Aseprite extension shows its size floors are enforced locally, in the editor, before any request is sent; the `32x32` message is produced client-side, not returned by the server. The extension communicates over its own internal transport rather than the public REST v2 contract, so its minimums are the extension author's choices and do not define the public API limits.

Observed editor behavior (not the API contract):

| Editor tool family | Local minimum enforced in-editor |
|---|---|
| Inpainting v3, Pixen, edit, pose, general images, Canny | `32x32` |
| General image (new), base inpainting, isometric tile | `16x16` |
| Image-to-pixelart output clamp | `4x4` |
| Fixed-size validators (rotation/pose/animation helpers) | one of `256`, `128`, `64`, `32`, `16` |
| Interpolation, movement, base tiles | exact `64x64` |

The extension also shows soft warnings (a "smaller than 48×48" caution, an "above 80×80 is experimental" note) and applies local tier gating for larger sizes. None of these are server-returned floors. **Do not treat any Aseprite-extension size minimum as the API minimum.**

### Editor Floors That Block API-Valid Sizes

Some editor tools hardcode a size floor stricter than the confirmed API, so certain sizes are reachable through REST/MCP but blocked in the Aseprite UI. Tools below are named by their plugin menu label.

Fake blocks — the editor rejects a size the matching REST endpoint accepts:

| Tool (menu label) | Editor block | API allows | Blocked |
|---|---|---|---|
| Edit image ▸ `Edit image` | selection ≥ 32×32 | `edit-image` ≥ 16 | 16–31px |
| Animate ▸ `Interpolate` | exactly 64×64 | `interpolation-v2` 16–128 | everything but 64 |
| Rotate ▸ `Rotate` | only 16/32/64/128 | `rotate` 16–200 | 48, 100, 150, 200, all 129–200 |
| Animate ▸ `Animate with skeleton` | only 16/32/64/128/256 | `animate-with-skeleton` 16–256 | in-between (48, 96, 100…) |
| Animate ▸ `Re-pose (skeleton)` | only 16/32/64/128/256 | skeleton family 16–256 | in-between |
| Create image ▸ `Create S-M image (old)` | 16/32/64, square-only | `create-image-bitforge` 16–200, any ratio | 48, 100, non-square |

Not fake — these match the real API floor, so prefer them for small sizes:

- Create image ▸ `Create S-XL image (pro)` — allows 16×16, matching `generate-image-v2` (confirmed min 16, with a committed 16×16 showcase atlas). This is the editor's genuine 16px path; 16px is **not** REST-only.
- Inpaint ▸ `Inpaint` — min 16; Map ▸ `Create isometric tile` — min 16×16.
- Create image ▸ `Create Image S-XL (New)` (Pixen) — min 32. This matched `create-image-pixen`'s then-documented "min area 32×32" prose; that prose now reads "min side 16 … must be square when either side is below 32", so the editor's 32 floor is stricter than the endpoint, not a mirror of it.

Blocked with an unverified backend limit (caveated, not confirmed fake): `Create character with same style` (< 128×128), `Create M-XL image` (modifier ≤ 150×150), Map ▸ `Extend map (old)` (exactly 64×64), Inpaint ▸ `Inpaint M-L (pixpatch v2)` (selection ≥ 32×32). On the max side, some editor tools cap at 200×200 or 128×128, below the `generate-image-v2` API max of 792×688.

Mapping caveat: the editor tools communicate over the extension's internal transport, so a tool may not call the identically named public REST endpoint; treat these as same-family comparisons. The one mismatch backed by a committed asset rather than inference is 16×16 on `generate-image-v2`. `8px` stays blocked on both surfaces.

## REST v2 Limits — Image Generation

| Endpoint | Field | Min (per axis) | Max (per axis) | Additional prose rules |
|---|---|---|---|---|
| `generate-image-v2` | `image_size` | 16×16 | width 792, height 688 | Effective max is aspect-dependent: square 512×512, 16:9 688×384; long axis up to 792 at extreme ratios. `style_image` sets pixel size. **`no_background` defaults to `true` → transparent sky + side bars unless you set `no_background: false` (then opaque full-bleed; verified 0 bars at 688×384).** See empirical subsection below. |
| `create-image-pixen` | `image_size` | 16×16 | 768×768 | Total area at most **512×512**; width and height **divisible by 4**; width must equal height whenever either side is below 32. (768 per axis only reachable at extreme aspect where area ≤ 512×512.) |
| `create-image-pixflux` | `image_size` | 16 per axis, but **area floor rejects `16×16`** | 400×400 | Area 32×32 to 400×400 — **enforced at generation: `16×16` → `422 "Canvas must be size 32x32 area or larger"` (probe-confirmed 2026-07-15), despite the schema's `minimum: 16`. Unlike `create-image-pixen`, whose prose (since the 2026-09-08 refresh) documents a min side of 16 and which does generate at `16×16`** (see line below). With `no_background: true`, transparency now covers the supported canvas range. Above 40,000 pixels of area, a near-empty cutout can rarely fall back to a flat background at the same price. |
| `create-image-pixflux-background` | `image_size` | 16×16 | 400×400 | Area 32×32 to 400×400. `no_background` defaults to `false` (keeps the scene); alternative for opaque edge-to-edge backgrounds ≤400×400 (verified 0px bars, 0% transparency at 400×224, ~$0.0065). |
| `create-image-bitforge` | `image_size` | 16×16 | 200×200 | Max area 200×200. Skeleton keypoints best at 16/32/64. |
| `generate-with-style-v2` | derived from `style_images` | 16×16 | 512×512 | Square output; the largest dimension across 1–4 style images determines the size. Non-square style images are centered. Output buckets: 16–32 → 64 images, 33–35 → 49, 36–41 → 36, 42–50 → 25, 51–64 → 16, 65–84 → 9, 85 → 16, 86–170 → 4, 171–512 → 1. |
| `create-image-pro-flash` | `image_size` | 16×16 | 256×256 | Presets: 16×16 experimental, 24×24, 32×32, 32×48, 48×48, 64×64, 96×64, 96×96, 128×128. Custom dimensions in multiples of four are Beta. One image per call; check the live capability lookup before selecting a size. |

`generate-with-style-v2` no longer has a supported output-size request field. The OpenAPI schema retains an optional deprecated `image_size` property marked as removed, but `style_images` and `description` are the only required request fields; do not use `image_size` to choose the result dimensions.

### `generate-image-v2` Effective Max Size By Aspect Ratio (Empirical, 2026-07-13)

The raw schema caps each axis (`width ≤ 792`, `height ≤ 688`, both documented "16 to aspect-ratio max") but does **not** publish the aspect formula. The effective per-ratio max is only exposed by the generation-time `400` message, e.g. `image_size must be between 16x16 and 688x384 for this aspect ratio` (free to probe — no job created). Swept across ratios 0.5→2.6 with one identical prompt, the maxima form a fixed set of ~262k–269k-pixel buckets (dims multiples of 8). They are symmetric under transpose (9:16↔16:9, 3:4↔4:3, …) except the wide extreme 792×336, whose transpose 336×792 would need height 792 > the 688 cap. Each bucket labelled by its own dimensions' ratio:

| Bucket ratio | Effective max W×H | Pixels |
|---|---|---|
| 9:16 (0.56, height-capped) | 384×688 | 264,192 |
| 2:3 (0.67) | 424×632 | 267,968 |
| 3:4 (0.75) | 448×600 | 268,800 |
| 4:5 (0.81) | 464×576 | 267,264 |
| 1:1 (1.00) | 512×512 | 262,144 |
| 5:4 (1.24) | 576×464 | 267,264 |
| 4:3 (1.34) | 600×448 | 268,800 |
| 3:2 (1.49) | 632×424 | 267,968 |
| 16:9 (1.79) | 688×384 | 264,192 |
| 21:9 (2.36, width-capped) | 792×336 | 266,112 |

- **Single largest values:** widest **792** (ratio ≥~2.15 → 792×336); tallest **688** (ratio ≤~0.58 → 384×688); most pixels **268,800** (4:3 / 2:3); largest square **512×512**. **`792×688` together never generates** — near-square caps at ≤576×464.
- Requested ratios **snap to the nearest bucket** (16:10 and 3:2 both → 632×424; 16:9/1.85/2:1 all → 688×384); the `400` returns the bucket, not your exact ratio. Bucket *boundary* ratios are approximate (each tested ratio fell inside the range shown), but the max at every standard ratio above is confirmed.
- Any size **≤ its ratio's bucket** generates. Confirmed real generations (paid): 640×360, 634×360 (16:9), 792×300, 792×336 (wide), 344×688 / 360×688 / 380×688 (portrait). Rejected: over per-axis → `422` (1920×1080, 1280×720, 960×540, 793×793, 792×792); over the bucket → `400` (792×688, 400×688, 600×600, …). Isolated before/after balance checks proved every `400`/`422` probe costs **$0.00**; each accepted size costs ~$0.185.

**16:9 widescreen ladder (menus, parallax) — absolute max = `688×384`.** Confirmed: 688×384 generates; every larger 16:9 request (690×388, 696×392, 704×396, 712×400, 768×432 — including exact 16:9 = 1.7778) returns `400 "must be between 16x16 and 688x384 for this aspect ratio"` (free). 688×384 is itself 1.79:1; the largest *mathematically exact* 16:9 (16k×9k) that fits is **672×378** (k=43 → 688×387 exceeds the 384 height cap).

| 16:9 resolution | Works? |
|---|---|
| 1080p 1920×1080 · 720p 1280×720 · 540p 960×540 · 480p 854×480 | ❌ width > 792 (`422`) |
| 432p 768×432 | ❌ passes per-axis, area over the 16:9 max → `400` |
| **max 688×384** | ✅ the ceiling |
| 360p 640×360 · 288p 512×288 · 270p 480×270 · 216p 384×216 · 180p 320×180 · 144p 256×144 · 90p 160×90 · 36p 64×36 · 18p 32×18 | ✅ |
| 9p 16×9 | ❌ height < 16 min (`422`) |

The break sits between 360p (✅ largest standard "p") and 432p (❌); 432p is the telling case — small enough per-axis (768 ≤ 792) but its 331k area exceeds the ~262k budget, so it fails at the aspect layer, not per-axis.

**Most common pixel-art sizes** (all comfortably within limits): **320×180** and **640×360** are the canonical 16:9 pixel-art screen resolutions — both integer-upscale to 1080p (×6 / ×3) and 720p, so they are the usual authoring targets; **640×360** is the default for a full-screen pixel-art background. Also common: 480×270 (16:9), 256×224 / 256×240 (SNES-era), 320×240 (4:3), and square icons 16/32/64/128/256. Note the 16:9 ceiling 688×384 does **not** integer-scale to 1080p (1920/688, 1080/384 are non-integer), so for pixel-perfect upscaling prefer 640×360 or 320×180 and scale up; reserve 688×384 for when raw canvas size matters more than clean scaling.

**Background default gotcha:** `no_background` **defaults to `true`** on `generate-image-v2` (raw schema; "Remove background from generated images"). Omitting it removes the background, so a full-scene landscape loses its sky (~31–39% transparent) and wide canvases gain transparent side bars (634×360 → 5px/side … 792×300 → 38px/side). **Set `no_background: false` for an opaque full-bleed scene** — verified at 688×384 → 0px bars, 0% transparency (this is the Aseprite "Create S-XL image (pro)" "Remove background" checkbox). Per-endpoint `no_background` defaults (raw schema): `generate-image-v2` = **`true`** (removes); `create-image-pixflux` and `create-image-pixflux-background` = **`false`** (keep) — the latter is opaque-by-default but caps at 400×400. Saved outputs under `pixellab-pip-generations/size-probe-2026-07-13/`.

## REST v2 Limits — Prompt Enhancement

Two enhancer endpoints carry an `image_size` that shapes the returned prompt (the model writes for the target canvas); they generate no image. Bounds mirror the endpoint each one feeds. **Schema-read only — not part of the 74-probe validation sweep.**

| Endpoint | Field | Min | Max | Notes |
|---|---|---|---|---|
| `enhance-pixen-prompt` | `image_size` | 16×16 | 768×768 | Mirrors `create-image-pixen` exactly, including **divisible by 4**. |
| `enhance-character-v3-prompt` | `image_size` | 32×32 | 256×256 | Shares the `V3OutputImageSize` schema with `create-character-v3` — so it carries the same real min `32`, not the `16` that endpoint's prose claims. |

`enhance-animation-v3-prompt` has no size field (it reads dimensions off the supplied frames).

## REST v2 Limits — Tilesets And Tiles

| Endpoint | Field | Allowed values | Notes |
|---|---|---|---|
| `create-tileset` / `tilesets` (top-down) | `tile_size` (w/h) | `enum [16, 24, 32, 64]`, default 16 | `standard` mode: 16/24/32, and 16 only when `transition_size` is above 0.5 (25-tile 4x8 layout). `pro` mode: 16/32/64 plus shape controls. `shape_style` (`square`/`round`, standard-only, `round` when omitted) has no documented size restriction. |
| `create-tileset-sidescroller` / `tilesets-sidescroller` | `tile_size` (w/h) | `enum [16, 32]`, default 16 | No 64 option. |
| `create-tiles-pro` | `tile_size` (int) | 16–**128**, default 32 | Schema, prose, and the MCP tool agree since the 2026-09-08 refresh (the schema previously allowed 256). Connectable sets (`tile_feature`) have tighter per-shape ranges, and square top-down roads are exactly 32. 32 recommended. `tile_height` 16–256 for non-square; `style_images` override shape/size. |
| `create-isometric-tile` | `image_size` | 16×16 to 64×64 | Sizes above 24×24 documented as better. `isometric_tile_size` default 16 (recommended 16 or 32). |

## REST v2 Limits — Characters And Objects

| Endpoint | Field | Min | Max | Notes |
|---|---|---|---|---|
| `create-character-v3` | `image_size` | **32** | 256 | Probe-confirmed: 8, 16, 24, 31 all → `422 ge 32`; 32 generates. **The 32 floor is REST-side validation, not a pipeline limit** — MCP `create_character(mode="v3", size=16)` runs the same v3 mode and generates (see MCP section), so the REST schema is stricter than the pipeline. (Its prose said "16-256" until 2026-09-08, when it was corrected to "32-256" to match the schema; the MCP-generates-at-16 finding is unaffected.) Reference mode advisory (model picks). `reference_image` max 256×256. Probed canvas 32 → 64, which the current documented rule (a non-square result is padded to a `max(width, height)` square before rotation and stored at that square size) does not account for — the earlier "padded ~2× for animation room" wording was replaced in the 2026-09-08 refresh, so treat a returned canvas as run evidence, not a contract. |
| `create-character-with-4-directions` | `image_size` | 16×16 | 128×128 | Probe-confirmed: 8, 15 → `422`; **16×16 generates** (~$0.007, canvas 24×24). Per-direction reference images must match `image_size`. |
| `create-character-with-8-directions` (removed 2026-12-21) | `image_size` | 16×16 | 128×128 | Historical probe only: 8, 15 → `422`; **16×16 generated** (~$0.009, canvas 24×24, 8 rotations). `standard` (1 gen) vs `pro` (10/15/25 generations by size under Version 0.4.128 pricing). Use `create-character-v3`/`-pro`/`-pro-flash` for new 8-direction characters. |
| `create-character-state` | `override_frame_size` | 32×32 | 256×256 | Schema-enforced via the new `FrameSize` model. Optional larger canvas for the new state, for edits that add something big (a weapon, wings). Both sides must be multiples of 4 and no smaller than the source character. Omit to keep the source size. MCP splits it into `override_width`/`override_height`. |
| `create-character-pro` | `image_size` | 32×32 | 168×168 | Probe-confirmed: 8, 16, 31 → `422 ge 32`. `reference_image` max 168×168; `concept_image` max 1024×1024. Probed canvas 32 → 60, consistent with the current documented rule (rotations share a square canvas at least `max(width, height)` that may grow up to 256 to fit generated content; the earlier "padded ~2×" wording was replaced in the 2026-09-08 refresh). |
| `create-character-pro-flash` | optional `image_size` | 16×16 | 256×256 | Text creation defaults to 64×64; same Pro Flash presets/custom Beta dimensions as image creation, including native `48x48` and `128x128`. REST outputs eight directions only; MCP `create_character_pro_flash` also accepts `n_directions=2` for east/west sidescroller views. Input pixels may be transparently padded to the V3 square canvas. Schema-read, not live-tested. |
| `create-1-direction-object` | `size` | **16** | 256 | Lowered from 32 in the 2026-09-08 refresh — the 2026-07 probes (8, 16, 31 → `422 ge 32`) predate the change and 16 is now in range; 8 is still below the floor. Default 64. Mutually exclusive with `style_images` (max 256×256 each); size drives object count. Supplying fewer `item_descriptions` does not shrink that grid; remaining slots are generated from the top-level `description`. |
| `create-8-direction-object` | `size` | **24** | 168 | Lowered from 32 in the 2026-09-08 refresh; the 2026-07 probes (8, 16, 31 → `422 ge 32`) predate it. Docs state that below 24 the eight angles stop being distinguishable — use `create-1-direction-object` for 16px. Default 64; the 8-rotation pipeline rejects anything larger than 168. |
| `create-object-pro-flash` | optional `image_size` | 16×16 | 256×256 | Text creation defaults to 64×64; same Pro Flash presets/custom Beta dimensions, including native `48x48` and `128x128`. One or eight directions. Schema-read, not live-tested. |

### Character Floors Split By Pipeline (Probe-Confirmed 2026-07-15)

**"Character" is four routes with two different floors** — the split is the pipeline, not the version:

| Route | Floor | Pipeline |
|---|---|---|
| `create-character-with-4-directions` | **16** | standard — template/skeleton, 1 gen |
| `create-character-with-8-directions` (removed 2026-12-21; historical probe) | **16** | standard — template/skeleton, 1 gen |
| `create-character-v3` | **32** | Pixen sprite → v3 rotation, `ceil(s²·8/65536)` gens |
| `create-character-pro` | **32** | AI reference-based; 10/15/25 generations by size under Version 0.4.128 pricing |

The two AI-rotation pipelines floor at 32 **over REST**; the two template/skeleton ones accept 16. `8×8` is rejected by all four character routes and both object routes — there is no lower tier below these floors.

**But the 32 floor is REST validation, not a model limit.** The same v3 and pro modes run at `size=16` through MCP `create_character` and produce output (live-confirmed) — see [MCP Tools](#mcp-tools). PixelLab publishes no rationale for the REST floor; do not present one as fact.

**`size=16` output quality differs sharply by route** (live, 8-direction, `description="knight"`):

| Route | Canvas | Subject | Colours | Honours 16px? |
|---|---|---|---|---|
| standard (historical REST `create-character-with-8-directions`, removed 2026-12-21) | 24×24 | 8×16 | 16 | **Yes** — clean pixel art, but "knight" semantics gone (no readable armour/helmet) |
| MCP `create_character(mode="v3")` | 28×28 | 11×14 | 93 | Roughly — but 93 colours means a downscaled render, not clean 16px pixel art |
| MCP `create_character(mode="pro")` | 56×56 | 17×28 | 23 | **No — size silently ignored.** A 28px-tall subject; REST pro at *32* returns a 60×60 canvas, so 16 is being inflated to ~28–30 |

The 2026-07 probe found that only the legacy character-standard route respected a 16px request. Pip no longer recommends that mode. In the same probe, v3 produced a muddy downscaled render and Pro returned a larger character than requested; Pro Flash lists 16×16 experimentally, but its character quality has not been verified. No current Pip route is confirmed to produce a clean, exact-16px managed character.
| `portrait-character-pro` | `result_size` | `enum [16, 32, 48, 64, 128, 160]`, default 64 | | 128/160 are drawn with extra detail (cost more). |

## REST v2 Limits — Animation And Rotation

| Endpoint | Field | Min | Max | Notes |
|---|---|---|---|---|
| `animate-with-text` (v1) | `image_size` | fixed 64×64 | fixed 64×64 | Only 64×64. |
| `animate-with-text-v2` | `image_size`, `reference_image_size` | 32×32 | 256×256 | Frame count is **fixed by size**, not chosen: 32×32 and 64×64 return 16 frames; 128×128, 170×170, 256×256 return 4. Recommended 64×64. |
| `animate-with-text-v3` | `first_frame` / `last_frame` | — | 256×256 | v3 max 256×256, **plus a total pixel budget: `width × height × frame_count ≤ 524,288`** (endpoint prose). The budget binds before the per-axis max at large sizes: 256×256 affords only 8 frames (256·256·16 = 1,048,576, over budget); 16 frames needs ≤181×181. The only *user-chosen* size↔frame tradeoff — v2 and `edit-images-v2` use fixed ladders. Budget untested; `frame_count` is schema-bounded 4–16, even. |
| `animate-pixminimax` | `first_frame` / `last_frame` | — | 256×256 | Beta route powered by MiniMax H3. Endpoint prose allows 4–40 generated frames in multiples of four at any input size up to 256×256; unlike v3, the current public description does not state the v3 total-pixel budget. Response contains `frame_count+1` images. |
| `animate-with-skeleton-v3` | `first_frame` | — | 256×256 | Beta; requires 3–15 keypoint frame sets, each with the named 18 joints. The refreshed REST/MCP descriptions no longer state a Tier 1 gate. Returns exactly one output frame per `keypoints` entry. |
| `animate-with-skeleton` | `image_size` | 16×16 | 256×256 | Schema is a continuous 16–256 range, but the endpoint prose lists **only 16/32/64/128/256** as supported. See the discrete-size caveat below. |
| `animate-character` / `characters/animations` | frames | — | mode-specific | Managed v3 is capped at 256×256. PixMiniMax supports up to 40 frames at the stored character size (public docs say “any size”); its optional custom start frame is capped at 256×256. Do not apply that custom-frame limit to the stored character canvas. |
| `objects/{object_id}/animations` | frames | — | 256×256 | v3 mode subject to 256×256. |
| `vfx` | `sprite` (optional) | — | 512×512 per frame | PNG or GIF, up to 32 frames (`sprite_frames` for a PNG strip); crop or pad rather than rescale. Larger sprites raise the quoted cost. |
| `edit-animation-v2` | `image_size` | 16×16 | 256×256 | |
| `interpolation-v2` | `image_size` | 16×16 | 128×128 | |
| `transfer-outfit-v2` | `image_size` | 32×32 | 256×256 | |
| `generate-8-rotations-v2` | `image_size` | 32×32 | 168×168 | |
| `generate-8-rotations-v3` | `first_frame` | — | 256×256 | |
| `rotate` | `image_size` | 16×16 | 200×200 | Schema is a continuous 16–200 range, but the endpoint prose lists **only 16/32/64/128** as supported. See the discrete-size caveat below. |
| `estimate-skeleton` | `image` | — | 256×256 | **No size field and no schema bound** (takes a bare base64 image). Since 2026-10-25 the prose accepts any size up to 256×256, padded internally to the next 16/32/64/128/256 square, with coordinates returned relative to your image. A fully transparent image is refused (422). |

### Discrete-Size Prose vs Continuous Schema

Three skeleton/rotation endpoints describe their supported sizes as a **discrete list**, while their schema declares a **continuous range**:

| Endpoint | Prose list | Schema range |
|---|---|---|
| `rotate` | 16, 32, 64, 128 | 16–200 continuous |
| `animate-with-skeleton` | 16, 32, 64, 128, 256 | 16–256 continuous |
| `animate-with-text` (v1) | 64 only | fixed 64 (agrees) |

An in-between size (48, 96, 150) is **accepted at validation** — untested whether it *generates*. The Aseprite pickers for Rotate and Animate-with-skeleton offer exactly these lists, so they may mirror PixelLab's intent rather than invent a limit; the "fake block" rows below still hold for what the API *accepts*. Prefer a listed size for skeleton/rotation work.

## REST v2 Limits — Edit / Convert / Utility

| Endpoint | Field | Min | Max | Notes |
|---|---|---|---|---|
| `edit-image` | `image_size`, `width`, `height` | 16×16 | 400×400 | Reference and target both 16–400. |
| `edit-images-v2` | `image_size` | 32×32 | 512×512 | 1–16 input images depending on size. |
| `inpaint` | `image_size` | 16×16 | 200×200 | Max area 200×200. |
| `inpaint-v3` | `inpainting_image` | 32×32 | 512×512 | Mask must match dimensions. `context_image` (deprecated): up to 1024×1024. **Prose-enforced, not schema-enforced** — the size fields are `minimum: 1`, no `maximum`, so an out-of-range size passes validation and fails at generation. Untested (a probe would cost a Pro generation). |
| `edit-image-pro-flash` / `inpaint-image-pro-flash` | encoded source image (and same-size mask for inpaint) | Native size from `/pro-flash/capabilities` | Native size from `/pro-flash/capabilities` | No resize: edit retains the source canvas. Inpaint requires equal source/mask dimensions and a black/white RGB mask. The REST request schema does not enumerate a universal min/max for these images; query capabilities for exact supported pairs. MCP documents Pro Flash inpaint at 32–256px per side, each side a multiple of 4, non-square allowed (e.g. 256×32), mask exactly the source size and never rescaled; MCP also says inpaint is not tier-gated (the only inpaint route on a trial). Schema-read, not live-tested. |
| `image-to-pixelart` | `image_size` (input) | 16×16 | **2048×2048** | Both maxima raised in the 2026-09-08 refresh (input from 1280, output from 320). Output `output_size` 16×16 to **512×512**; recommended output ≈ ¼ input. |
| `image-to-pixelart-pro` | (auto) | — | — | Detects native pixel scale and chooses, downscales, and cleans output automatically. Inputs over 2048px on the longest side are scaled down first. |
| `image-to-pixelart-pro-flash` | (auto) | — | — | Same conversion as the older Pro route, with no output-size field; 6 generations per image. Inputs over 2048px on the longest side are scaled down first. |
| `resize` | `reference_image_size`, `target_size` | 16×16 | 200×200 | Both source and target, area 16×16 to 200×200. |
| `remove-background` | `image_size` | **1×1** | 400×400 | Lowest minimum in the API; max area 400×400. |
| `edit-image-pixen` | source `image`; `width`/`height` | source ≥16×16 area | source **256 per side**; target **area 256×256** | **Prose/endpoint-enforced, not schema-enforced** — source and target dimensions must each be multiples of four; `width`/`height` schema fields have `minimum: 1` and no maximum. Source is capped per side, target by area, so a 128×512 target is valid while 320×320 is not. Target defaults to source dimensions; the server pads transparently and re-renders instead of rescaling. |
| `image-to-text` | `image` | — | 4096×4096 | PNG, JPEG, or data URI image input; optional `prompt` is at most 2000 characters. Returns text and does not generate an image. |
| `normal-map` | `image`; optional `frames` | 8×8 per frame | 512×512 per frame | PNG sprite or horizontal strip of equal-size frames; up to 32 frames is in endpoint prose, while the schema gives `frames` a minimum of 1 and default 1 but no maximum. Output is a same-size PNG strip. |
| `correct-pixelart` | `images[]` | — | area **1024×1024** | **Prose-enforced size; REST schema also caps `images` at 128 frames** — at most 128 frames and 16 frames' worth of 1024×1024 total area in one call. Does not resize; all frames in a call must share one size. Unzoom an upscaled sprite first. MCP docs publish no count or total-area cap for `correct_pixelart`. |
| `reduce-colors` | `images[]` | — | **512×512 total across all frames** | **Prose-enforced** — the request schema declares no size field. A shared budget, not per frame — sixteen 64×64 frames or four 128×128. All frames must share one size. |
| `unzoom` | `image` | **area 256×256, each side ≥32px** | area **2048×2048** | **Prose-enforced** — the request schema declares no size field; the endpoint documents `422` for too small or too large. The minimum is real: grid detection needs enough pixels to find the lattice. Output is opaque — transparency is composited onto white. |

## REST v2 Limits — UI, Fonts, Maps

| Endpoint | Field | Min | Max | Notes |
|---|---|---|---|---|
| `create-ui-asset` | `image_size` | **192×192** | 688×688 | Default 256×256; max per axis aspect-dependent (square 512, tall/wide 688). Highest minimum in the API. |
| `generate-ui-v2` | `image_size` | 16×16 | width 792, height 688 | Default 256×256; 16 to aspect-ratio max. |
| `generate-font-pro` | `glyph_px` | `enum [8, 12, 16, 24, 32, 64]`, default 16 | | Native `8` and `12` below 16; 8px generated a rough-but-usable glyph atlas in the historical test. |
| `characters/{id}/portrait` | image | 16×16 | 256×256 | Non-square portrait attachment is centered on a transparent square canvas. |
| `vocal-animation` raw portrait input | image | Not documented | 256×256 | The current contract publishes only the maximum; do not infer the attachment minimum. |
| `map-objects` | `image_size` | 32×32 | 400×400 | Default 128×128. Basic mode max area 400×400; inpainting mode max area 192×192. |

## MCP Tools

**Most MCP tool schemas publish explicit `minimum`/`maximum`/`enum` bounds**, visible in the tool's JSON Schema as presented to the agent — so REST is not automatically authoritative for an MCP call; the MCP schema is what an MCP call is validated against, and it is sometimes stricter. Two tools below declare no bound at all.

Bounds read from the live MCP tool schemas. **Schema-read only — the probe sweep ran against REST, so no MCP bound here is live-tested.** Where MCP is stricter, prefer the stricter number.

| MCP tool | Size parameter | Default | MCP schema bound | vs REST |
|---|---|---|---|---|
| `create_character` | `size` | 48 (prose; schema `null`) | 16–256, **mode-blind** | Prose limits Standard/Pro to 128 and v3 to 256. Standard `size` means subject size; the stored canvas is about 40% larger (64→92×92, 128→180×180) for animation room. The 2026-07 probe's size-16 results remain historical, not a current Pip route recommendation. |
| `create_topdown_tileset` | `tile_size` | `{16, 16}` | **none declared** — plain integer object; "16, 24 or 32 for standard; 16, 32 or 64 for `mode='pro'`" is prose only | REST declares `enum [16,24,32,64]`; MCP does not, so a bad value is not caught by the tool schema |
| `create_sidescroller_tileset` | `tile_size` | `{16, 16}` | **none declared** — prose "16 or 32 pixels" only | REST declares `enum [16,32]`; MCP does not |
| `create_isometric_tile` | `size` | 32 | 16–64 | matches REST `image_size`. MCP exposes no `isometric_tile_size` — it has `tile_shape` instead |
| `create_tiles_pro` | `tile_size` | 32 | **16–128** | Matches REST since the 2026-09-08 refresh, when the REST schema dropped from 256 to 128. `tile_height` 16–256 on both |
| `create_ui_asset` | `width` / `height` | 256 | 192–688 | matches |
| `create_portrait_character` | `result_size` | 64 | enum 16/32/48/64/128/160 | matches |
| `create_font` | `glyph_px` | 16 | enum 8/12/16/24/32/64 | matches; retired `image_size` is absent on both surfaces |
| `create_1_direction_object` / `create_8_direction_object` | `size` | 64 (prose; schema `null`) | 16–256 / 24–168 | matches (both floors lowered in the 2026-09-08 refresh); REST 8-direction generation may pad the final canvas to its generation grid, so verify the completed size with `GET /objects/{id}` or MCP `get_object` |
| `create_map_object` | `width` / `height` | **`null`** — mandatory in basic mode, auto-detected from `background_image` | 32–400 | bound matches; **default diverges** — REST `map-objects` defaults `image_size` to 128×128, MCP has none. MCP prose also carries the mode split REST omits: basic max 400×400, inpainting max 192×192 |
| `create_image_pixflux` | `width` / `height` | 128 / 128 (or the init image's size) | 16–400 | Matches REST `create-image-pixflux`'s `image_size`; init images may use URL or base64. MCP prose adds a total-area rule REST omits: 32×32 to 400×400 |
| `create_image_pixen` | `width` / `height` | 128 / 128 | 16–768 | Range matches REST `create-image-pixen`; both current contracts require multiples of 4, and since the 2026-09-08 refresh both also document the square requirement whenever either side is below 32 (previously REST only). Live MCP verification on 2026-07-27 accepted 17×20 before the current MCP rule was documented, then failed the background job with internal 500. Both cap total area at 512×512 (prose). Since 2026-10-25 both surfaces say `no_background: true` is allowed up to 65,536 px of area and larger canvases are refused with it on (2026-10-19 MCP said they returned opaque). |
| `create_image_pro` | `width` / `height` | 128 / 128 | 16–**no maximum declared** per axis; prose lists ten nearest-aspect buckets | MCP now gives 1:1 512×512, 5:4 576×464, 4:3 600×448, 3:2 632×424, 16:9 688×384, 21:9 792×336, plus 4:5 464×576, 3:4 448×600, 2:3 424×632, 9:16 384×688. Check both dimensions against the nearest pair; 704×304 fits 21:9 |
| `edit_image` | each target image URL/base64 | — | **max 512×512 each** | Matches REST `edit-images-v2` (Pro, 32–512), not base `edit-image` |
| `inpaint_image` | target image URL/base64 | — | **32×32 to 512×512** | Matches REST `inpaint-v3` (Pro), not base `inpaint` |
| `animate_image` | first frame URL/base64 | — | **max 256×256** | Matches REST `animate-with-text-v3`'s frame cap |
| `animate_image_pixminimax` | first frame URL/base64 | — | **max 256×256** | Matches REST `animate-pixminimax`; 4–40 generated frames in multiples of four, beta |
| `animate_character` | `frame_count` | 8 | v3: even 4–16; PixMiniMax: multiples of 4 from 4–40 | MCP managed v3 additionally caps `width × height × frame_count` at `8 × 256 × 256` (256px canvas: at most 8 frames; 16 frames: up to about 180px). REST managed schema does not publish this pixel budget. |
| `animate_with_skeleton_v3` | first frame URL/base64 | — | **max 256×256** | Beta; 3–15 keypoint frame sets; refreshed REST/MCP descriptions no longer state a Tier 1 gate |
| `create_path_tiles` | `tile_size` | 32 | `square_topdown`: exactly **32**; `isometric`: **48–96** | No REST endpoint of its own (folds into `create-tiles-pro` `tile_feature: "roads"` — check that schema's bounds if exact REST-side limits matter) |
| `create_building_kit` | `tile_size` / `wall_tiles` | 32 / 2 | `isometric`: **32–96**; `square_topdown`/`oblique`: **16–96**; `wall_tiles`: **1–3** | No REST endpoint of its own (folds into `create-tiles-pro` `tile_feature: "building"`) |

**MCP is not merely a wrapper over the REST bounds — it diverges in both directions.** `create_character` is *looser* (generates at `size=16` in v3/pro where REST returns `422 ge 32`) and the two tileset tools declare no bound at all. The `create_tiles_pro` divergence closed in the 2026-09-08 refresh: REST dropped to 128 and now matches MCP. Check the MCP schema and the REST schema separately; neither is authoritative for the other.

The Pro Flash MCP page lists `width`/`height` but not their full validation bounds. Its `get_pro_flash_capabilities` tool is the documented way to check exact native size pairs. The Pro Flash REST rows above come from OpenAPI; no live Pro Flash generation or connected MCP schema probe was performed here.

## For The Goal: 8px And 16px Icons, Items, Tilesets

| Target | Supported? | Basis |
|---|---|---|
| `16px` top-down / sidescroller tileset | Yes | `tile_size` enum includes 16. |
| `16px` tile variants (`create-tiles-pro`) | Yes | `tile_size` min 16. |
| `16px` isometric tile | Yes | `image_size` min 16×16. |
| `16px` icons/items canvas (`generate-image-v2`) | Yes | `image_size` min 16×16. |
| `16px` standalone item/icon **semantics** | Partial | Item sprites drift larger; full-cell tiles/textures reliable, transparent item sprites experimental. See [`pixellab-16px-item-sprite-generation-spike.md`](pixellab-16px-item-sprite-generation-spike.md). |
| `16px` character | No verified current Pip route for clean, exact-size output | The legacy character-standard route matched 16px in a historical probe, but Pip no longer recommends it. MCP Pro Flash lists 16×16 experimentally, with no live quality result here; current native presets also include 48×48 and 128×128. |
| `16px` object | One direction is schema-supported; eight directions are not on the older object route | `create-1-direction-object` minimum fell to 16 in the 2026-09-08 schema refresh; `create-8-direction-object` minimum is 24. The earlier 32px rejection probes predate that change. Pro Flash also lists experimental 16×16 for one or eight directions and now lists native 48×48 and 128×128, but neither output is live-verified. |
| From-scratch `8px` icons / items | **No** on dedicated creation routes | `generate-image-v2` and the other from-scratch image generators start at 16px; image-processing routes have separate bounds. |
| `8px` tilesets | **No** | Top-down/sidescroller `tile_size` enum is `[16,24,32,64]`/`[16,32]`; `create-tiles-pro` min 16; isometric min 16×16. All reject 8. |
| `8px` font glyphs | Yes | `generate-font-pro.glyph_px` enum includes 8 — a native 8px glyph-creation path. |

Conclusion for the goal:

- **`16px` is fully achievable** for icons, items, and tilesets at the API level; the only open question is `16px` semantic quality for non-tile item sprites, already researched.
- **From-scratch `8px` icon, item, and tileset creation is unavailable on the dedicated creation routes** — their hard minimum is `16`, enforced at request validation. This does not establish the bounds of edits or image-processing operations. If `8px` game assets are required, the paths are: (a) generate at `16px`+ and downscale locally with honest post-processing reporting, or (b) use `generate-font-pro` with `glyph_px: 8` when the assets are genuinely glyph-like.

## Follow-Up Tests (All Resolved 2026-07-11)

Every generation-time rule left open was probed; all resolved, almost all via free validation errors.

- **`create-image-pixen` generation-time rules (validation-enforced, free `422`):** width/height must be a **multiple of 4**, and if either side is below 32 the canvas must be square. Total area is capped at `512×512`; `16×16` remains valid and generated in the live probe. Thus `16×64` is no longer schema-valid even though each axis independently fits the old range.
- **`create-image-pixflux` at `16×16`: rejected** — `422` "Canvas must be size 32x32 area or larger". Pixflux's real floor is a **32×32 area**, *unlike* pixen (16); the per-axis schema min 16 is overridden by the area rule at validation.
- **`generate-image-v2` aspect max is enforced:** `600×600` → `400` "image_size must be between 16x16 and 512x512 for this aspect ratio". The square max is `512×512` (the per-axis `792`/`688` apply only at extreme aspect ratios).
- **`glyph_px: 8` fonts: generate** a real **TTF font** plus a glyph-atlas preview image. The historical live call cost about `$0.095`; current documented pricing is fixed at 15 generations or at least `$0.115`. The 8px output was partially legible but rough. The retired `image_size: 2K` control is no longer available.
- **`remove-background` at `8×8`: works** (HTTP 200, ~$0.005) — cleanly removed a solid background and kept the foreground at 8×8; the `1×1` floor is real.
- **`16px` non-tile item/icon semantic quality** is a quality question (not a limit), characterized in the [16px item spike](pixellab-16px-item-sprite-generation-spike.md), which also has a palette-clamp demo (over-shaded pixel art clamps cleanly to ~16–24 colors while keeping shape).

Those 2026-07 follow-up limits were resolved; the newer Pro Flash bounds and 16px output quality have not been live-probed here. Do not promote a from-scratch `8px` icon/item/tileset creation claim — those dedicated routes reject it; use font `glyph_px: 8` only when the requested assets are glyphs; image-processing routes have their own limits.

## Related

- [`pixellab-hd-region-edit-animate-spike.md`](pixellab-hd-region-edit-animate-spike.md) — editing/animating a region of an image larger than the edit/animate/interpolate max size (the "Use selection tool to select painting area" technique).
- [`pixellab-16px-item-sprite-generation-spike.md`](pixellab-16px-item-sprite-generation-spike.md) — why 16px full-cell tiles work better than strict 16px non-tile item sprites.
- [`pixellab-32px-vfx-atlas-density-spike.md`](pixellab-32px-vfx-atlas-density-spike.md) — semantic scale drift at small cell sizes.
- [`../../skills/pixellab-pip/references/create-image-pro.md`](../../skills/pixellab-pip/references/create-image-pro.md) — sub-32px cell request handling.
- [`../../skills/pixellab-pip/references/tileset.md`](../../skills/pixellab-pip/references/tileset.md) — tile_size routing.
- [`../../skills/pixellab-pip/references/prompt-limits.md`](../../skills/pixellab-pip/references/prompt-limits.md) — prompt/field character limits (same OpenAPI source).
- [Resources](../resources.md#official-pixellab) — official documentation entry points.
