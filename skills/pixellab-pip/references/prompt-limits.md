# Prompt Limits

Read this when a PixelLab REST v2 call rejects a natural-language field for length, when writing exact API code, or when preparing unusually long prompts.

These limits were checked against `https://api.pixellab.ai/v2/openapi.json`; the 2026-12-21 refresh adds the 50-character `common_tag` cap and removes the 120-character `UISplitBox.label` cap. OpenAPI is the source of truth for exact current REST v2 schemas; refresh it when failures or exact code depend on current limits.

## Pattern

Do not globally cap every prompt at 500 characters. `maxLength` follows a rough tier by field kind:

- 2000 for most primary `description` fields.
- 1000 for managed equipment item descriptions (`paperdolling.md`) and the state/edit-description family: character/object state `edit_description` and object `animation_description`, and `animate-with-text-v3` `action`.
- 500 for the other raw-animation `action` fields, `/edit-image` and `/edit-image-pixen` descriptions (`/edit-image-pro-flash` allows 2000), and some style/reference descriptions.
- 200 for some UI/font fields (`color_palette`, `font_name`).

## Non-Obvious Limits

These are the rows that do not follow the tier you would guess from the field name. Verify against OpenAPI before exact integrations.

| Endpoint | Field | Max chars |
|---|---|---:|
| `POST /animate-with-text-v2` | `action` | 500 |
| `POST /animate-with-text-v3` | `action` | 1000 |
| `POST /animate-pixminimax` | `description` | 1000 |
| `POST /animate-pixminimax` | `subject_description` | 300 |
| `POST /animate-pixminimax` | `initial_pose` | 300 |
| `POST /animate-character`, `POST /characters/animations` | `subject_description` in PixMiniMax mode | 300 |
| `POST /animate-character`, `POST /characters/animations` | `initial_pose` in PixMiniMax mode | 300 |
| `POST /create-tiles-pro` | `building_wall_description`, `building_floor_description`, `building_floor2_description` | 500 |
| `POST /edit-image` | `description` | 500 |
| `POST /enhance-animation-v3-prompt` | `action` | 500 |
| `POST /generate-8-rotations-v2` | `style_description` | 500 |
| `POST /generate-image-v2` | `reference_images[].usage_description` | 500 |
| `POST /generate-image-v2` | `style_image.usage_description` | 500 |
| `POST /generate-with-style-v2` | `style_description` | 500 |
| `POST /interpolation-v2` | `action` | 500 |
| `POST /image-to-text` | `prompt` | 2000 |
| `POST /remove-background` | `text` | 500 |
| `POST /create-ui-asset` | `color_palette` | 200 |
| `POST /generate-ui-v2` | `color_palette` | 200 |
| `POST /generate-font-pro` | `font_name` | 200 |
| `POST /create-character-state` | `state_name` | 100 |
| `POST /objects/{object_id}/states` | `state_name` | 100 |
| `POST /vfx` | `description` | 8000 |
| `POST /talking-gif` | `text` | 500 |
| `POST /lip-sync` | `text` | 500 |
| `POST /music` | `style` | 1000 |
| `POST /music` | `lyrics` | 5000 |
| `POST /music` | `about` | 200 |
| `POST /music` | `voice` | 100 |
| `POST /music` | `exclude` | 1000 |
| `POST /sound-effects` | `prompt` | 1000 |
| `POST /create-room` | `theme` | 300 |
| `POST /estimate-custom-skeleton` | `description` | 500 |
| `POST /estimate-custom-skeleton` | `action` | 200 |
| `POST /objects/{object_id}/expand-rotations` | `description` | 2000 |
| `POST /objects/{object_id}/select-frames` / MCP `select_object_frames` | `common_tag` | 50 |
| `POST /save-to-asset` | `description` | 500 |
| `POST /ui-assets/states` | `states[].description` | 2000 |
| `POST /create-tiles-pro` | `description` | 4000 |
| `POST /tiles-pro/import` | `description` | 4000 |
| Object animations | `direction_prompts.*` | 1000 |
| Character animations | `direction_prompts.*` | no declared bound |

## No Declared Max Length

Some REST v2 request schemas include natural-language string fields without a declared `maxLength` in OpenAPI, including older image, tileset, tile, base animation, and base inpaint routes (for example `create-image-pixen`/`pixflux`/`bitforge.description`, `create-isometric-tile.description`, `create-tileset.*_description`, `create-tileset-sidescroller.*_description`, `animate-with-text.action`/`description`/`negative_description`, `inpaint.description`/`negative_description`), and `UISplitBox.label` on REST `POST /ui-assets/{id}/split` (`boxes`) / MCP `update_ui_asset.split_boxes` (its former 120-character cap was removed in the 2026-12-21 refresh). Do not infer that these are unlimited; keep them concise and refresh OpenAPI or interactive docs before exact integrations.

Array caps in REST schemas changed in the 2026-12-21 refresh: REST `create-ui-asset` caps `pieces` and `elements` at 256 entries, REST `create-tiles-pro` caps `style_images` at 64 entries, and REST `POST /correct-pixelart` caps `images` at 128 frames (and 16 frames' worth of 1024x1024 total area in one call). MCP docs do not publish matching item-count caps for those arrays. UI piece coordinate bounds are declared numerically on both surfaces (`x`/`y`/`phase` within ±10000, `r`/`w`/`h` within 0–10000, polygon `sides` 3–64).

MCP tool schemas publish their own limits. Both MCP PixMiniMax tools now document `subject_description` and `initial_pose` as optional 1–300-character fields, and raw `animate_image_pixminimax.description` and `animate_image.action` as at most 1000 characters. Raw Skeleton v3 allows 1000 for `description`, 100 for `action`; custom skeleton estimation allows 500 and 200 respectively. Check the visible schema for other fields. Animation request rules are in `animation.md`.
