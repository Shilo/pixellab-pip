# PixelLab API Pricing and Model List

Last reviewed: 2026-12-21 (UTC public-contract refresh; catalog USD rows retain their original evidence).

This is a quick reference for public PixelLab API endpoint labels, plugin labels, model/tool families, and official estimated USD prices. Treat prices as estimates: PixelLab states that prices vary with GPU processing time. For exact schemas, verify against the live REST v2 docs or OpenAPI.

Primary sources:

- [PixelLab API catalog](https://www.pixellab.ai/pixellab-api)
- [REST v2 docs](https://api.pixellab.ai/v2/docs)
- [REST v2 OpenAPI](https://api.pixellab.ai/v2/openapi.json)
- [MCP tool guide](https://api.pixellab.ai/mcp/docs)

## Billing Notes

- Public REST/MCP auth uses the PixelLab bearer token.
- PixelLab account balance can include subscription generations and USD credits.
- Hosted MCP help reports that billing uses subscription generations first, then USD credits.
- Official USD estimates and API `usage.generations` / credit deltas are distinct reporting units unless PixelLab documents a conversion for the selected route.
- Approximate generation observations are route-specific: most base/`new`/`v3` image routes are about 1 generation; a dated live check measured `enhance-pixen-prompt` at 0.05; `estimate-skeleton` is documented at 0.1 per call since 2026-10-25; the OpenAPI estimates image-to-text at about 0.09 for a typical image; standard top-down and sidescroller tilesets dropped from about 3 to 1 generation on 2026-10-25, when MCP documented that standard runs on Pixen (Pro tilesets cost 15, or 25 for top-down tiles above 32px); and Pro Tools cost 10/15/25 generations by the announced image-size bands. Do not generalize the Pixen enhancer measurement to every enhancer. Size- and frame-driven routes (`create-character-v3`, `generate-8-rotations-v3`, `animate-with-text-v3`, PixMiniMax, and Skeleton v3) need route-specific estimates — see [cost-routing.md](../../skills/pixellab-pip/references/cost-routing.md). These generation observations are separate from the USD estimates recorded below.
- Prompt-enhancement endpoints are separately priced when called or enabled through an endpoint option.

## Current Public-Contract Clarifications

The 2026-10-29 UTC MCP guide documents Pro Flash creation/edit/inpaint at 5/6/9 generations by longest side, plus a separate rotation charge for eight-view creation. The existing MCP capability lookup now documents free exact-size price splits; REST still has a separate provisional cost route and unchanged five-generation first-image prose. Use the [Pro Flash reference](../../skills/pixellab-pip/references/pro-flash.md) for the ladder, reuse, and quote limits. UI and Pro edits now specify square 10/15/25 bands at 256 and 341px, with aspect-adjusted non-square pricing; see [cost routing](../../skills/pixellab-pip/references/cost-routing.md). The 2026-11-02 UTC MCP update added room painting/cutouts (Tier 2+, then 10 + optional 10 generations); later refreshes set rooms to Tier 1+, 20 generations for painting (25 at `tile_size` 48/64), and 10 more for pieces; the 2026-12-21 refresh adds free placement of cut pieces in Objects and a room pack download. The 2026-11-25 refresh adds game audio: music costs 10 generations ($0.08) for two takes, a loop 4 ($0.033), style/lyrics writers 0.05, and sound effects 1/2/4/7/19 generations by length up to 30 s; completed loops also expose an OGG loop-files ZIP. The 2026-12-21 refresh replaces the published template-clip schedule with 2–4 generations per direction by clip length (3 frames = 2, 4–14 = 3, 15 = 4) and clarifies v3 receipt costs plus PixMiniMax's upscaled-area schedule (longer side picks the upscale; 4/8 frames cost 1 generation at every legal canvas; 6 is the maximum). See `cost-routing.md` and `audio.md` for the current rules; detailed rows below are dated catalog examples. Earlier refreshes added delivery-based normal-map charges per call (up to 32 frames) and layout/view-dependent building-kit costs; see `cost-routing.md` and `tileset.md`. MCP's Create Image Pro candidate-count ladder also changed; see [Create Image Pro](../../skills/pixellab-pip/references/create-image-pro.md). One-direction object candidates cost 10 or 15, not 25; eight-direction objects retain their own 10/15/25 ladder. Managed Skeleton v3 adds custom motion with surface-specific authoring, not a new REST path. See [cost routing](../../skills/pixellab-pip/references/cost-routing.md) and [route parity](pixellab-mcp-vs-rest-route-parity.md) for the complete current distinctions; dated USD catalog rows below are not these newer MCP generation schedules. MCP estimates one-direction object creation at 2–3 minutes, UI at 2–4 minutes, and MCP/REST tiles-pro at 1–2 minutes. Font sizes add 12 and 24px on both surfaces. The refreshed REST font price is 15 generations or at least `$0.115`, correcting the stale 25/`$0.125` row below; that price was already present in the previous OpenAPI snapshot, so it is not a newly detected upstream price change.

## Version 0.4.123 Product Update

- **Pro Flash (Beta):** the single-image option is advertised at 4–6 generations and a maximum size of `256x256`. The current REST OpenAPI describes a provisional five-generation first-image estimate for `POST /v2/create-image-pro-flash`; query `GET /v2/pro-flash/cost` when an estimate matters and report completed-job usage.
- **PixMiniMax:** announced for Tier 1+ subscribers (the 2026-10-19 raw MCP and REST descriptions dropped that gate, and on 2026-10-25 the managed MCP `animate_character` mode text began saying "every tier") and surfaced in Character Creator, Creator, Aseprite, and Pixelorama. For a managed character or object, use MCP `animate_character`/`animate_object(mode="pixminimax")`, or REST `POST /v2/animate-character`, `/v2/characters/animations`, or `/v2/objects/{object_id}/animations` with `mode="pixminimax"`; the mode is beta and supports 4–40 frames in multiples of four. Public examples list 1 generation for 8 frames and 6 for 40 frames at 64×64, per direction; multiply by the requested direction count. For raw supplied frames, use MCP `animate_image_pixminimax` or REST `POST /v2/animate-pixminimax`; the public API catalog identifies the raw REST operation as powered by MiniMax H3 and lists the plugin label “Animate with text (PixMiniMax)”. The MCP guide does not repeat the provider attribution. See [animation routing](../../skills/pixellab-pip/references/animation.md).
- **Game Builder:** available to Tier 1+ subscribers. It is a visible product workflow; public MCP project/chat/sandbox helpers can provide approved project context, but no dedicated public REST v2 Game Builder endpoint is documented. See the [official tutorial/showcase](https://youtu.be/Iaxk_8ftJ5s).
- **Creator queue:** submitted Creator work is queued so closing or changing the window does not discard the job. This is a product/UI behavior, not a new public REST route.
- **Map export:** Map Workshop can export for Godot and Unity. The public REST v2 inventory still has no map or map-export route; MCP map tools remain the programmatic map surface.

## Version 0.4.128 Product Update

- **Pro Tools pricing:** PixelLab announces 10 generations for 16×16–256×256, 15 for 256×256–384×384, and 25 for 384×384–512×512. The stated bands overlap at 256 and 384; do not infer the exact boundary tier. The announcement says Aseprite and Pixelorama visual pricing will be updated later, but gives no new editor prices.
- **Image to Pixel Art Pro Flash:** adds a separate MCP and REST converter. It detects native pixel scale/output size, scales inputs down first when the longest side exceeds 2048px, and costs 6 generations per image.
- **Experimental Create VFX page and MCP VFX Workbench:** the page is at `https://www.pixellab.ai/create-vfx`; the current MCP docs separately list `vfx_workbench` for animated effects and describe it as free for subscribers. Its live help says no generation is charged; an isolated subscriber calibration showed no balance change across start/export, but VFX calls exposed no per-call usage. Keep the docs claim, live tool statement, and limited balance observation distinct. Export saves to My effects and returns a GIF plus spritesheet PNG/JSON; `--game-pack` adds a ZIP. First seen in the 2026-10-19 refresh, REST `POST /vfx` is documented as the same effects artist as the website page: `lite` costs 1 generation for most effects, and `pro` costs 6–28 for a new effect or 4–8 for a change by sprite size, before its description-length multiplier; the charge, made on delivery, is the quote or more on overrun, never above 2× the quote. The docs do not establish that the MCP tool shares that implementation.

## Version 0.4.125 Product Update

- **PixelArt Workbench:** MCP adds `pixelart_workbench`, an MCP-only command tool for model-authored pixel-art operations. The live tool description says commands are free for subscribers, but test replies exposed no per-call `usage.generations`, so billing remains unverified; do not report a confirmed zero-generation cost. The release announcement reports roughly 70% lower token consumption in its testing; this repository did not independently benchmark that estimate.
- **Skeleton v3:** available in Character Creator, Aseprite, and Pixelorama. The public beta supports 3–15 keypoint frames up to 256×256; the refreshed REST and MCP descriptions no longer state a Tier 1 gate. Programmatic routes are REST `POST /v2/animate-with-skeleton-v3` and MCP `animate_with_skeleton_v3`, with managed-character mode `skeleton-v3` also available. Public estimated USD prices: 3 frames `$0.0436`, 8 `$0.0513`, 15 `$0.0622`.
- **Image to text:** REST adds `POST /v2/image-to-text` to describe an image as a generic 1–3 sentence generation prompt or answer a custom visual question; it returns text and has no MCP counterpart. It overlaps with prompt enhancers only in that both can produce text for a later generation: enhancers refine existing text for a target route, while image-to-text extracts a description or answer from pixels. Do not chain them by default. PixelLab estimates about 0.09 generations for a typical sprite or screenshot, with longer answers costing more; see the [research spike](pixellab-image-to-text-research-spike.md).

## Concurrency and Priority Slots

The account view shows **Concurrent jobs** (labeled with your subscription **tier**) and **priority slots** — concurrent jobs that skip added queue time.

Confirmed mechanism (PixelLab account UI, 2026): priority slots are **earned by sustained parallel usage** on a rolling 30-minute utilization window. The account UI states the rule as: **sustain ≥ 80% utilization for 30 min → +1 slot; drop below 60% for 30 min → -1 slot.** PixelLab's owner confirmed this is a recent addition where "stable usage will increase your concurrency."

Two nuances: utilization is active jobs as a fraction of your limit, **time-averaged over the whole 30-min window** (a short burst barely moves it, so slots reward continuous heavy use, not one big batch); and priority slots only save time **under contention** — when jobs would otherwise queue — so with no queue they change nothing. Practical takeaway: for a one-off batch, running up to your limit in parallel is the fastest option regardless; slot-farming only pays off for sustained continuous workloads.

Observed datapoint: a **Tier 2** account shows a priority-slot **limit of 10**. Unconfirmed: whether that limit differs for Free, Tier 1, or Tier 3. Do not quote a per-tier number you have not verified for that tier; if an exact limit matters, check the live account view or ask PixelLab support.

No API query route: there is **no public REST v2 endpoint that reports your slot count, concurrency, utilization, or a list of active jobs** (verified against the live OpenAPI). Only per-job status (`GET /background-jobs/{job_id}`) and `GET /balance` (generations/credits, not slots) are exposed. The slot/utilization view is UI-only for now: the `pixellab-api` page populates it from internal first-party endpoints (`api-limit-status`, `get-account-data`, `get-subscription-status`) that are not versioned under `/v2/`, use website-session auth, and must not be called programmatically — see SKILL.md "Do Not Use".

Agent behavior on the ceiling (`429`/`529`, batch pacing): see [job-lifecycle.md](../../skills/pixellab-pip/references/job-lifecycle.md).

## Image Generation

| Tool label | Endpoint | Model/tool family | Useful for | Estimated price |
|---|---|---|---|---|
| Create M-XL image (new) | `POST /v2/create-image-pixflux` | Pixflux | General image generation, larger image understanding, init images, forced palettes, transparent background | `64x64 $0.00793`; `128x128 $0.00793`; `320x320 $0.0101`; `400x400 $0.0132`; transparent `64x64 $0.0084`; transparent `128x128 $0.00848` |
| Create M-XL image, background | `POST /v2/create-image-pixflux-background` | Pixflux | Background-oriented pixflux generation; shares the identical `CreateImagePixfluxRequest` schema with the row above | no separate USD row found on the public pricing page — same request schema as `create-image-pixflux`, so likely priced identically; verify with a balance-before/after check before treating this as confirmed |
| Create image S-XL (new) | `POST /v2/create-image-pixen` | Pixen | Cheap text-to-image sprites, outline/detail controls, view/direction, transparent background; focused character tests found weak static south-facing adherence and frequent isometric/3/4 drift | `32x32 $0.007`; `64x64 $0.00718`; `128x128 $0.00793`; `256x256 $0.0089`; `512x512 $0.0169` |
| Generate S-M image (style) | `POST /v2/create-image-bitforge` | Bitforge | Small/medium text-to-image, style image, inpainting, init image, forced palette, transparent background | `32x32 $0.0071`; `64x64 $0.00716`; `128x128 $0.00797`; `200x200 $0.01122`; transparent `32x32 $0.00734`; transparent `64x64 $0.00738`; transparent `128x128 $0.00821`; transparent `200x200 $0.01285` |
| Create S-XL image (Pro) | `POST /v2/generate-image-v2` | Pro image generation | Closer adherence to user instructions than Pixen/v3/new, with multiple candidates, references, style image, and optional exact hex palette; costs more and produces a different, broader character style | up to `256x256 $0.095`; up to `341x341 $0.125`; up to `512x512 $0.185` |
| Generate with style (Pro) | `POST /v2/generate-with-style-v2` | Pro style generation | Matching a reference style across new images | up to `256x256 $0.095`; up to `341x341 $0.125`; up to `512x512 $0.185` |
| Create UI elements (Pro) | `POST /v2/generate-ui-v2` | Pro UI generation | Buttons, health bars, slots, menus | up to `256x256 $0.095`; up to `341x341 $0.125`; up to `512x512 $0.185` |
| Create UI asset (Pro) | `POST /v2/create-ui-asset` | Structured UI asset generation | Saved UI panels with `pieces`, `elements`, style image, project assignment, and polling | current public pricing page has no USD row; local cost docs treat this as Pro at 10/15/25 generations by output size |

## Pro Flash (Beta, Provisional Pricing)

The current public REST/MCP docs use the Pro Flash display name. It has not been quality-, latency-, or charge-tested in this repository. It is separate from the older Pro image/edit/character/object routes and should not displace tested defaults because its name suggests speed.

| Operation | REST v2 | MCP | Billing and output distinction |
|---|---|---|---|
| Create one image | `POST /create-image-pro-flash` | `create_image_pro_flash` | One image per call; MCP documents the size ladder in the [Pro Flash reference](../../skills/pixellab-pip/references/pro-flash.md). REST retains its provisional five-generation first-image estimate. Older Pro may return a size-dependent batch. |
| Create character | `POST /create-character-pro-flash` | `create_character_pro_flash` | First south-facing image plus eight V3 views (REST, or MCP default); MCP also accepts `n_directions=2` for a two-view east/west sidescroller character. Using an owned prior `source_image_id` avoids the new-image stage, not the rotations. |
| Create object | `POST /create-object-pro-flash` | `create_object_pro_flash` | One or eight directions. Finalizing one direction from an already-paid source image is documented as free; eight directions still incur rotation charges. |
| Edit one image | `POST /edit-image-pro-flash` | `edit_image_pro_flash` | Keeps the input's native canvas dimensions; MCP prices it by the source canvas using the creation ladder. |
| Masked edit | `POST /inpaint-image-pro-flash` | `inpaint_image_pro_flash` | Source and mask must share native size; MCP uses the source-canvas creation ladder, not mask area. Exact outside-mask preservation is claimed, not live-verified. |
| Image to pixel art | `POST /image-to-pixelart-pro-flash` | `image_to_pixelart_pro_flash` | 6 generations per image; detects native pixel scale/output size and has no size parameter. |

Use MCP `get_pro_flash_capabilities` with operation, width, height, and direction count for a free exact-size price split and native dimensions. REST uses `GET /v2/pro-flash/cost` for the provisional estimate and `GET /v2/pro-flash/capabilities` for dimensions; MCP has no separate cost-estimator tool. Actual usage comes from the completed job, not the provisional number. The live capability endpoint required bearer auth during this review, so no account-specific response or paid probe is included.

## Image Operations

| Tool label | Endpoint | Useful for | Estimated price |
|---|---|---|---|
| Convert image to pixel art | `POST /v2/image-to-pixelart` | Regular image to pixel art | `64x64 $0.006`; `128x128 $0.00666`; `256x256 $0.01164` |
| Generate normal map | `POST /v2/normal-map` | Sprite or horizontal animation-strip normal map; MCP `create_normal_map` | 0.1 generation in the default `lite` mode or 0.5 in `pro` (since 2026-10-25), charged only when the map is delivered; no USD estimate recorded |
| Edit image (pixen) | `POST /v2/edit-image-pixen` | Text-instruction edit on the Pixen model; source ≤256px per side, target area ≤256x256 | not covered by the pricing rows recorded here — the endpoint documents a cost of 1 generation |
| Image to text | `POST /v2/image-to-text` | Generic image description or custom visual answer; REST-only, no image generated | about 0.09 generations for a typical sprite/screenshot; variable with response length |
| Correct pixel art | `POST /v2/correct-pixelart` | Sharpen edges, drop stray pixels, tighten palette without resizing | not covered by the pricing rows recorded here — MCP documents 0.1 generations |
| Reduce colors | `POST /v2/reduce-colors` | Quantize one or more same-size frames onto one shared palette | not covered by the pricing rows recorded here — MCP documents 0.1 generations |
| Unzoom pixel art | `POST /v2/unzoom` | Recover native-resolution pixel art from an upscaled image | not covered by the pricing rows recorded here — MCP documents 0.1 generations |
| Convert image to pixel art (Pro) | `POST /v2/image-to-pixelart-pro` | Detects native pixel scale and automatically chooses/downscales/cleans the output; no output-size field | MCP `image_to_pixelart_pro` costs 20 generations at any source size; REST publishes no separate USD row, so do not apply the 10/15/25 size bands |
| Convert image to pixel art (Pro Flash) | `POST /v2/image-to-pixelart-pro-flash` | Automatically detects native pixel scale/output size; no output-size field | 6 generations per image |
| Resize | `POST /v2/resize` | Pixel-art-aware resizing | The 2026-12-10 OpenAPI documents 1 generation per call at any supported size. Pay-as-you-go follows GPU time, typically about $0.0096, 90% under $0.013, up to $0.022. Earlier catalog examples were `64x64 $0.01788` and `128x128 $0.01777`. |
| Remove background | `POST /v2/remove-background` | Transparent PNG foreground extraction | `64x64 $0.00554`; `128x128 $0.00554`; `256x256 $0.00593` |
| Inpaint | `POST /v2/inpaint` | Non-Pro inpainting/editing | `64x64 $0.00716`; `128x128 $0.00797`; `200x200 $0.01122`; transparent `64x64 $0.00738`; transparent `128x128 $0.00821`; transparent `200x200 $0.01285` |
| Edit image | `POST /v2/edit-image` | Text edit on existing pixel art | `64x64 $0.0118` |
| Inpaint (Pro) | `POST /v2/inpaint-v3` | Pro mask-based inpainting | up to `256x256 $0.095`; up to `341x341 $0.125`; up to `512x512 $0.185` |
| Edit images (Pro) | `POST /v2/edit-images-v2` | Pro multi-image/reference editing | up to `256x256 $0.095`; up to `341x341 $0.125`; up to `512x512 $0.185` |

## Animation

| Tool label | Endpoint | Model/tool family | Useful for | Estimated price |
|---|---|---|---|---|
| Animate with text | `POST /v2/animate-with-text` | Base text animation | 64x64 text animation with init/inpainting/palette options | `64x64`, 4 frames: `$0.01565` |
| Animate with text (new) | `POST /v2/animate-with-text-v3` | v3 text animation | First-frame animation, optional last-frame guidance, 4-16 frames, up to 256x256 | `32x32`, 4 frames: `$0.0221`; `256x256`, 8 frames: `$0.0302`; `128x128`, 16 frames: `$0.0424` |
| Animate with text (PixMiniMax) | `POST /v2/animate-pixminimax` | Raw PixMiniMax operation; public API catalog identifies it as powered by MiniMax H3 and lists plugin label “Animate with text (PixMiniMax)” | Beta (no Tier 1 gate stated since 2026-10-19); first/end frame anchors, 4-40 generated frames in multiples of four, up to 256x256 | Current official estimates (2026-09-25): `64x64`, 4 frames `$0.0178`; 8 `$0.0231`; `256x256`, 8 `$0.0231`; 40 `$0.0787`. The lower estimates independently observed on 2026-09-12 are historical; see [dated observation](pixellab-pixminimax-website-pricing-observation-2026-09-12.md). Use returned `usage.generations` for charged usage. |
| Animate with skeleton (v3) | `POST /v2/animate-with-skeleton-v3` | Skeleton-guided animation from 3–15 keypoint frames | Beta; max 256x256; matched MCP tool `animate_with_skeleton_v3`; refreshed REST/MCP descriptions no longer state a Tier 1 gate | Official estimates: 3 frames `$0.0436`; 8 `$0.0513`; 15 `$0.0622`. The managed-character `skeleton-v3` mode documents 2–4 generations per direction; check returned usage. |
| Animate with text (Pro) | `POST /v2/animate-with-text-v2` | Pro text animation | Reference-image animation, 4/9/16 frames, view and direction controls, optional shared-frame hex palette via `target_palette` (REST-only) | up to `128x128 $0.095`; up to `170x170 $0.125`; up to `256x256 $0.185` |
| Animate with skeleton | `POST /v2/animate-with-skeleton` | Skeleton-guided animation | Pose/skeleton-driven animation up to 256x256 (endpoint prose lists 16/32/64/128/256; priced rows below stop at 128x128) | `32x32 $0.0136`; `64x64 $0.01433`; `128x128 $0.01572` |
| Estimate skeleton | `POST /v2/estimate-skeleton` | Skeleton helper | Skeleton extraction for skeleton animation | `16x16 $0.00511`; `64x64 $0.00513`; `256x256 $0.00516` |
| Edit animation (Pro) | `POST /v2/edit-animation-v2` | Pro animation editing | Apply edits consistently across 2-16 frames | up to `128x128 $0.095`; up to `170x170 $0.125`; up to `256x256 $0.185` |
| Interpolate (Pro) | `POST /v2/interpolation-v2` | Pro interpolation | Generate in-between frames | up to `128x128 $0.095`; up to `170x170 $0.125`; up to `256x256 $0.185` |
| Transfer outfit (Pro) | `POST /v2/transfer-outfit-v2` | Pro animation transfer | Apply outfit/appearance to animation frames | up to `128x128 $0.095`; up to `170x170 $0.125`; up to `256x256 $0.185` |
| Generate vocal animation | `POST /v2/vocal-animation` | Talking portrait / visemes | Generate one mood's mouth-shape set from a managed character portrait or raw portrait | Paid-plan generation; exact public unit/USD estimate not found, so verify current usage before a cost-sensitive call |
| Render talking GIF | `POST /v2/talking-gif` | Talking portrait renderer | Render stored or supplied visemes against dialogue | Free and synchronous |
| Create lip-sync plan | `POST /v2/lip-sync` | Talking portrait timing | Return viseme columns and durations for dialogue | Free and synchronous |

## Rotation, Tiles, Maps, Characters, and Objects

| Tool label | Endpoint | Useful for | Estimated price |
|---|---|---|---|
| Rotate | `POST /v2/rotate` | Rotate object or character | `64x64 $0.01057`; `128x128 $0.01091` |
| Create 8 rotations (new) | `POST /v2/generate-8-rotations-v3` | v3 8-direction sprite rotation | `32x32 $0.0293`; `64x64 $0.0337`; `128x128 $0.0345`; `256x256 $0.0377` |
| Generate 8 rotations (Pro) | `POST /v2/generate-8-rotations-v2` | Pro 8-direction sprite generation/rotation | up to `85x85 $0.095`; up to `113x113 $0.125`; up to `168x168 $0.185` |
| Create top-down tileset | `POST /v2/create-tileset` | Wang/top-down tilesets | `16x16 tiles $0.0079`; `32x32 tiles $0.0099` |
| Create sidescroller tileset | `POST /v2/create-tileset-sidescroller` | Platformer tilesets | `16x16 tiles $0.0079`; `32x32 tiles $0.0099` |
| Create isometric tile | `POST /v2/create-isometric-tile` | One isometric tile | REST catalog examples `32x32 $0.0156` and `64x64 $0.0166`. The 2026-12-10 MCP guide documents 1 generation and says failed jobs are uncharged. |
| Create map object | `POST /v2/map-objects` | Map object generation | per object `$0.0099` |
| Create character with 4 directions | `POST /v2/create-character-with-4-directions` | 4-direction character | `48x48 $0.0105`; `64x64 $0.0122` |
| Create character with 8 directions | `POST /v2/create-character-with-8-directions` (removed 2026-12-21) | 8-direction character | Retired REST route; use `/create-character-v3`, `/create-character-pro`, or `/create-character-pro-flash` for an 8-direction character. The historical catalog examples were `48x48 $0.0133`; `64x64 $0.0173`. |
| Create character (Pro) | `POST /v2/create-character-pro` | Pro 8-direction character | up to `85x85 $0.095`; up to `113x113 $0.125`; up to `168x168 $0.185` |
| Create character v3 | `POST /v2/create-character-v3` | v3 8-direction character | `64x64 $0.041`; `128x128 $0.042`; `168x168 $0.045` |
| Portrait to character / character to portrait (Pro) | `POST /v2/portrait-character-pro` | Pro portrait-character conversion | Convert a portrait image to a full-body character or the reverse | current public pricing page has no USD row; verify current usage before cost-sensitive calls |
| Set character portrait | `POST /v2/characters/{character_id}/portrait` | Managed portrait attachment | Attach or replace the portrait used by vocal animation | Free and synchronous; replacing an existing portrait is destructive |
| Animate character | `POST /v2/animate-character` | Managed character animation, per direction; modes include Skeleton v3 (template clips or custom motion), v3, PixMiniMax, and Pro (REST only) | Template clips default to skeleton-v3: 2–4 generations per direction by clip length (3 frames = 2, 4–14 = 3, 15 = 4); USD examples `64x64 $0.0323`, `128x128 $0.0956` predate that schedule. v3 4 frames `64x64 $0.0129`, `128x128 $0.0145` (MCP says the receipt cost line is exact); PixMiniMax: 64×64 at 4/8/16/40 frames = 1/1/2/6 generations per direction, 6 maximum (generation units, no matching USD estimate published); Pro up to `128x128 $0.095`, up to `168x168 $0.185` |
| Create character state | `POST /v2/create-character-state` | Character state/variant | up to `84x84 $0.095`; up to `112x112 $0.125`; up to `168x168 $0.185` |
| Create single direction objects | `POST /v2/create-1-direction-object` | Style-consistent object candidates | up to `168x168 $0.095` |
| Create 8 directional objects | `POST /v2/create-8-direction-object` | 8-direction object | up to `84x84 $0.095`; up to `112x112 $0.125`; up to `168x168 $0.185` |
| Animate object | `POST /v2/objects/{object_id}/animations` | Object animation, per direction; modes include v3, Pro, and PixMiniMax | v3 4 frames `64x64 $0.0129`, `128x128 $0.0144`; PixMiniMax: 1 generation for any 4- or 8-frame clip per direction, up to 6 at 40 frames (64×64), no matching USD estimate published; Pro up to `128x128 $0.095`, up to `168x168 $0.185` |
| Create object state | `POST /v2/objects/{object_id}/states` | Object variant/state | single-direction up to `168x168 $0.095`; 8-direction up to `84x84 $0.095`, up to `112x112 $0.125`, up to `168x168 $0.185` |
| Create tiles (Pro) | `POST /v2/create-tiles-pro` | Multiple tile variations; also the shared endpoint behind MCP's `create_path_tiles` (`tile_feature: "roads"`) and `create_building_kit` (`tile_feature: "building"`), which have no REST route or pricing row of their own | tile up to `42x42 $0.095`; up to `56x56 $0.125`; up to `85x85 $0.185`; MCP `create_path_tiles`/`create_building_kit` likely bill on this same Pro rung — unconfirmed, no separate USD row exists to check against |
| Generate pixel font (Pro) | `POST /v2/generate-font-pro` | Pro bitmap font generation | Generate a font atlas / pixel font from description and font controls | fixed 15 subscription generations, or at least `$0.115` when billed to credits |

## Prompt Enhancement

| Tool label | Endpoint | Useful for | Estimated price |
|---|---|---|---|
| Enhance Pixen prompt | `POST /v2/enhance-pixen-prompt` | Expand a Pixen image prompt | official estimate per call `$0.002`; live check observed `usage.generations: 0.05` |
| Enhance character v3 prompt | `POST /v2/enhance-character-v3-prompt` | Expand a v3 character prompt | official estimate per call `$0.002`; treat reported usage/credits as a separate unit |
| Enhance animation prompt | `POST /v2/enhance-animation-v3-prompt` | Expand an animation action using frames as context; `engine=v3`, `pixminimax`, or `skeleton-v3` | official estimate per call `$0.002`; treat reported usage/credits as a separate unit |

## Practical Routing Notes

- For cheap image prompt iteration, start with Pixflux or Pixen.
- For multiple image candidates from one call, use Pro image generation.
- For first-frame animation or chained VFX animation, prefer `animate-with-text-v3`.
- For an existing managed character or object, select `mode="pixminimax"` on the managed animation route; its provider is not disclosed. For supplied raw frames, use `animate-pixminimax`; the public API catalog identifies the REST operation as powered by MiniMax H3, while the MCP guide does not repeat the attribution. Follow the field and frame limits in [animation routing](../../skills/pixellab-pip/references/animation.md).
- For Pro text animation with view/direction fields and a reference image, use `animate-with-text-v2`.
- Exception for duplicate-filled atlases: observed `animate-with-text-v3` runs synchronized repeated cells instead of making them unique phases. `animate-with-text-v2` followed the cell-diversity instruction reasonably well, but produced lower apparent quality and greater color drift. Prefer single-sprite animation plus local atlas assembly; use Pro only as an approved tradeoff candidate.
- For managed character/object assets, prefer the resource-specific character/object endpoints or MCP tools instead of raw image animation endpoints.
