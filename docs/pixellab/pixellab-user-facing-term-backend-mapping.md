# PixelLab User-Facing Term To Backend Mapping

Last reviewed: 2026-11-25 (UTC snapshot).

Purpose: map PixelLab user-facing labels to backend surfaces without treating website, editor, or Aseprite integration routes as public API contracts. This production reference is intentionally conservative: public means documented in REST v2 OpenAPI/llms/API pages or MCP docs; observed means visible in first-party website/editor surfaces or Aseprite source and is used only for terminology/surface awareness; inferred means the capability matches but the exact backend branch is not exposed.

## Sources Inspected

Official web and docs:

- `https://www.pixellab.ai/pixellab-api`
- `https://www.pixellab.ai/editor`
- `https://www.pixellab.ai/docs`
- `https://www.pixellab.ai/create-character`
- `https://www.pixellab.ai/create-object`
- `https://www.pixellab.ai/create-ui`
- `https://www.pixellab.ai/maps`
- `https://www.pixellab.ai/create-tiles`
- `https://www.pixellab.ai/create-tileset`
- `https://www.pixellab.ai/mcp`

Official API and MCP:

- `https://api.pixellab.ai/v2/docs`
- `https://api.pixellab.ai/v2/openapi.json`
- `https://api.pixellab.ai/v2/llms.txt`
- `https://api.pixellab.ai/mcp/docs`
- `https://api.pixellab.ai/mcp`

Terminology-only local and repository sources:

- Local Aseprite extension labels and request identifiers, used only as uncited terminology evidence
- Supporting repository research notes on endpoint crosswalks, model terms, website/runtime terms, Aseprite model terms, public API/MCP coverage, website endpoints, and Aseprite extension coverage

Important exclusions:

- Browser-session credentials, browser-only auth, and request-history payloads are not public contracts.
- Root `https://api.pixellab.ai/...` website routes and Aseprite `http://api.pixellab.ai/generate-*` routes are not public REST unless the same operation appears in `https://api.pixellab.ai/v2/openapi.json` or MCP docs.
- Local Aseprite extension source can inform terminology, but filenames, line references, source contents, and source snippets are not cited as documentation evidence.
- `request_history/**` is excluded from local Aseprite conclusions because it contains user generation history rather than stable product terminology.

## Surface Legend

| Surface | Contract status | Evidence notes |
|---|---:|---|
| Public REST v2 | Public | `https://api.pixellab.ai/v2/llms.txt` says base URL is `https://api.pixellab.ai/v2`, bearer auth is required, most generation endpoints are async, and OpenAPI/interactive docs are authoritative. |
| Hosted MCP | Public tool surface, not REST | `https://api.pixellab.ai/mcp/docs` explicitly says MCP tools are not REST endpoints and should be called as tools, not curled as `/v2/...`. |
| Website app pages | First-party/internal unless docs say otherwise | Current chunks expose root `/maps`, `/tiles`, `/tilesets`, `/characters`, `/objects`, `/creator/images`, `/ui-assets`, and `replace-png` routes using website session auth. |
| Pixelorama/editor | First-party/editor integration | `https://www.pixellab.ai/editor` loads a Pixelorama iframe and current editor chunk uses root replacement routes. |
| Aseprite extension | First-party/editor integration | Local Aseprite extension source exposes labels and request identifiers, but this is uncited terminology evidence only, not a public REST/MCP contract. |
| Existing repo research | Secondary evidence | Useful for older website chunks and model term history, but current upstream fetches take precedence when they conflict. |

## Confidence Key

| Confidence | Meaning |
|---|---|
| High | Same label or capability appears in public REST/MCP docs; local/web observations may confirm terminology but do not create a public contract. |
| Medium | Public capability exists, but website/Aseprite terminology points to extra behavior, different transport, or a different label. |
| Low | Observed only in local/web terminology or older repo research; no exact public REST/MCP match found. |

## Public REST Baseline

`https://api.pixellab.ai/v2/openapi.json` currently exposes these generation and management families:

- Images and UI: `/generate-image-v2`, `/generate-with-style-v2`, `/generate-ui-v2`, `/create-ui-asset`, `/ui-assets`, `/create-image-pixflux`, `/create-image-pixflux-background`, `/create-image-pixen`, `/create-image-bitforge`, `/create-image-pro-flash`, `/pro-flash/capabilities`, `/pro-flash/cost`.
- Image operations: `/uploads` (temporary image-reference upload), `/uploads/{ticket}` (short-lived local-image upload), `/image-to-pixelart`, `/image-to-text`, `/image-to-pixelart-pro`, `/image-to-pixelart-pro-flash`, `/resize`, `/remove-background`, `/edit-image`, `/edit-image-pixen`, `/edit-images-v2`, `/inpaint`, `/inpaint-v3`, `/edit-image-pro-flash`, `/inpaint-image-pro-flash`.
- Cleanup: `/correct-pixelart`, `/reduce-colors`, `/unzoom`.
- Animation and rotation: `/animate-with-text`, `/animate-with-text-v2`, `/animate-with-text-v3`, `/animate-pixminimax`, `/animate-with-skeleton-v3`, `/animate-with-skeleton`, `/estimate-skeleton`, `/edit-animation-v2`, `/interpolation-v2`, `/transfer-outfit-v2`, `/rotate`, `/generate-8-rotations-v2`, `/generate-8-rotations-v3`.
- Characters: `/create-character-with-4-directions`, `/create-character-pro`, `/create-character-v3`, `/create-character-pro-flash`, `/portrait-character-pro`, `/characters/{character_id}/portrait`, `/vocal-animation`, `/talking-gif`, `/lip-sync`, `/create-character-state`, `/animate-character`, `/characters/animations`, `/characters/{character_id}/animations/{animation_group_id}`, `/characters/{character_id}/animations/{animation_group_id}/directions/{direction}`, plus character list/get/delete/tag/zip/spritesheet. (The 2026-12-21 refresh removed `POST /create-character-with-8-directions`.)
- Fonts: `/generate-font-pro`.
- Objects: `/create-1-direction-object`, `/create-8-direction-object`, `/create-object-pro-flash`, `/objects/{object_id}/animations`, `/objects/{object_id}/states`, review selection, list/get/delete/tag/spritesheet.
- Maps and tiles: `/create-tileset`, `/tilesets`, `/create-tileset-sidescroller`, `/tilesets-sidescroller`, `/create-isometric-tile`, `/isometric-tiles`, `/create-tiles-pro`, `/tiles-pro/{tile_id}`, `/map-objects`.
- Prompt helpers: `/enhance-pixen-prompt`, `/enhance-character-v3-prompt`, `/enhance-animation-v3-prompt`.
- Account/status/docs: `/balance`, `/background-jobs/{job_id}` (including `DELETE /background-jobs/{job_id}`), `/llms.txt`.

Not found in public v2 OpenAPI: map CRUD, Map Workshop map export/import (including the Godot/Unity export surface), Pixelorama/editor `replace-png`, try-on image, reshape, create texture, raw website `/tilesets/create`, raw website `/tiles/create`, or Aseprite root `generate-*` operation paths. Reduce colors/quantize, unzoom, and pixel correction left this list in the 2026-09-08 refresh — they are now public REST v2 endpoints. Map CRUD is still absent from REST but exists on MCP (see the Map Workshop row below).

## MCP Baseline

`https://api.pixellab.ai/mcp/docs` documents MCP as a coding-agent surface for non-blocking asset generation. Tool names may be bare or prefixed by the host, and MCP download URLs are special direct HTTP endpoints.

Current MCP tool families:

- Character and talking portrait: `create_character`, `create_character_pro_flash`, `create_portrait_character`, `get_portrait_character`, `set_character_portrait`, `create_vocal_animation`, `get_vocal_animation`, `create_talking_gif`, `get_lip_sync`, `create_character_state`, `animate_character`, `get_character`, `list_characters`, `update_character_tags`, `delete_character`, `delete_animation` (including animation-group and direction deletion).
- Fonts: `create_font`, `get_font`.
- Tilesets: `create_topdown_tileset`, `get_topdown_tileset`, `list_topdown_tilesets`, `delete_topdown_tileset`, `create_sidescroller_tileset`, `get_sidescroller_tileset`, `list_sidescroller_tilesets`, `delete_sidescroller_tileset`.
- Isometric/tile variants: `create_isometric_tile`, `get_isometric_tile`, `list_isometric_tiles`, `delete_isometric_tile`, `create_tiles_pro`, `get_tiles_pro`, `list_tiles_pro`, `delete_tiles_pro`.
- Objects and map objects: `create_map_object`, `get_map_object`, `create_1_direction_object`, `create_8_direction_object`, `create_object_pro_flash`, `get_object`, `list_objects`, `animate_object`, `create_object_state`, `update_object_tags`, `delete_object`, `select_object_frames`, `dismiss_review`.
- UI assets: `create_ui_asset`, `get_ui_asset`, `list_ui_assets`, `delete_ui_asset`, `update_ui_asset`, `create_ui_states`.
- Platform helpers: `get_balance`, `list_projects`, `manage_project`, `add_to_project`, `remove_from_project`, `get_project_style`, `download_project`, `chat_*`, `sandbox_*`, `agent_*`, `agent_feedback`, `search_help`, `search_knowledge`, `list_jobs`, `wait_for_jobs`, `cancel_job` (also REST `DELETE /background-jobs/{job_id}`), `get_upload_url`.
- Maps: `create_map`, `list_maps`, `get_map`, `view_map`, `edit_map`, `inpaint_map`, `edit_map_areas`, `place_map_tiles`, `delete_map`, `place_map_object`, `move_map_object`, `remove_map_object`, `list_map_objects`.
- Raw image (no managed asset): `create_image_pixflux`, `create_image_pixen`, `create_image_pro`, `create_image_pro_from_style`, `create_image_pro_flash`, `image_to_pixelart_pro`, `image_to_pixelart_pro_flash`, `create_normal_map`, `get_image`, `edit_image`, `edit_image_pixen`, `edit_image_pro_flash`, `edit_animation`, `inpaint_image`, `inpaint_image_pro_flash`, `remove_background`, `rotate_image`, `transfer_outfit`, `animate_image`, `animate_image_pixminimax`, `animate_with_skeleton_v3`, `estimate_skeleton`, `estimate_custom_skeleton`, `image_to_pixelart`, `unzoom_image`, `correct_pixelart`, `reduce_colors`; Pro Flash size lookup: `get_pro_flash_capabilities`.
- Creator gallery and save-back: `list_images` (listing has no public REST equivalent), `save_to_asset` (REST `POST /save-to-asset`; can replace an existing remote target).
- Animated visual effects: public MCP `vfx_workbench` (agent-authored); REST `POST /vfx` is the partial counterpart that runs PixelLab's own effects artist. Saved-effect listing/deletion is `vfx_workbench` `effects`/`delete` or REST `GET/DELETE /vfx/effects`.
- Pixel-art command workflow: MCP-only `pixelart_workbench` accepts PixelLab IDs and supported image references, not local paths; see the [Workbench reference](../../skills/pixellab-pip/references/pixelart-workbench.md).
- Rooms: `create_room`, `get_room`, `list_rooms`, `cut_out_room_furniture`, `delete_room`; REST `/create-room`, `/rooms...`, `/rooms/{id}/cut-out-furniture`, `/rooms/{id}/add-furniture-to-objects`, `/rooms/{id}/kit.zip`, and `/rooms/{id}/pack.zip` match them, including putting cut pieces in Objects. Room results can be filed in project context with `project_id`.
- Game audio: `create_music`, `make_music_loop`, `improve_music_style`, `write_music_lyrics`, `get_music`, `list_music`, `rename_music`, `delete_music`, `create_sound_effect`, `get_sound_effect`, `list_sound_effects`, `rename_sound_effect`, `delete_sound_effect`; REST `/music...` and `/sound-effects...` match them.
- Stored-asset management: `rename_asset`, `manage_state`, `set_canvas_size`, `mirror_animation`, `expand_object_to_8_directions`, `import_object`, `import_tiles`, `export_asset`; matching REST character/object/tileset routes.
- UI element workflow: `create_ui_states`, `update_ui_asset` (split, 9-slice), `get_ui_asset` ZIP download; REST `ui-assets/states`, `ui-assets/{id}/split`, `PATCH`/`GET ui-assets`.
- Path tiles and building kits (share the tiles-pro get/list/delete tools): `create_path_tiles`, `create_building_kit`.

The 2026-11-25 UTC snapshot had 140 REST paths (164 operations), 347 schemas and 156 MCP tools. That snapshot added game music and sound effects, REST rooms, `save-to-asset`, UI split/states/ZIP, and stored character/object management (rename, duplicate/ungroup, canvas, mirror, expand rotations, import, and GIF/`.aseprite`/ZIP export). MCP added `create_image_pro_from_style`, `image_to_pixelart_pro`, `remove_background`, `rotate_image`, `edit_animation`, `estimate_skeleton`, `estimate_custom_skeleton`, `import_object`, `import_tiles`, `export_asset`, `manage_project`, `manage_state`, `rename_asset`, `set_canvas_size`, `mirror_animation`, and map `inpaint_map`/`edit_map_areas`. Rooms and `save_to_asset` are no longer MCP-only; `generate-with-style-v2`, `image-to-pixelart-pro`, `remove-background`, `edit-animation-v2`, `estimate-skeleton`, and `generate-8-rotations-v3` now have MCP counterparts. Remaining one-sided differences were 21 REST-only/partial operations and 42 MCP-only tools at that snapshot; the 2026-12-21 refresh adds `get_project_style` and `download_project`, making 44 MCP-only tools. See [route parity](pixellab-mcp-vs-rest-route-parity.md). That snapshot also added PixMiniMax object animation and `direction_prompts`, custom Skeleton v3 `rig`/`write_motion_frames`, PixMiniMax vocal generation, REST sidescroller `mode`/`enhance`/`platform_thickness`, 24px standard tilesets, and per-frame `correct_pixelart` behavior.

In the 2026-11-06 UTC snapshot, REST was at 102 paths (113 operations) and 275 schemas and MCP had 122 tools. The newest addition at that point was MCP-only `list_rooms`, alongside `create_room`, `get_room`, and `cut_out_room_furniture`; managed character/object ZIP and spritesheet downloads are now documented through MCP getter URLs. At the 2026-12-10 snapshot REST had 149 paths (174 operations) and 354 schemas, and MCP had 157 tools. On 2026-12-10, experimental swappable equipment gained MCP `character_equipment` and REST `/characters/{character_id}/equipment` with its item, animation and export routes. See [managed paperdolling](../../skills/pixellab-pip/references/paperdolling.md#managed-equipment-experimental). At the 2026-12-21 snapshot REST has 150 paths (175 operations) and 355 schemas; MCP has 159 tools. The current inventory and one-sided field differences (21 REST-only/partial operations and 44 MCP-only tools) are in [route parity](pixellab-mcp-vs-rest-route-parity.md).

Historical context through 2026-11-06. The 2026-10-19 snapshot had 118 MCP tools. That refresh added MCP `place_map_tiles` for tile-group maps and REST `POST /vfx` (PixelLab's VFX artist, a partial counterpart of `vfx_workbench`), spread hex palette fields across most Pro-family routes on both surfaces, removed the stated Tier 1 gate from MCP `animate_image_pixminimax` and REST PixMiniMax, and labeled REST managed character `mode="pro"` legacy. The 2026-10-08 refresh added REST `POST /uploads/{ticket}`, paired with MCP `get_upload_url`, as a short-lived local-image upload flow; the older `POST /uploads` route remains a separate temporary-reference flow. MCP covers the raw-image edit/inpaint family against the Pro variants and accepts preferred URL inputs as alternatives to inline base64. `edit_image_pixen` is the 1-generation Pixen edit, matching REST `edit-image-pixen`; `transfer_outfit` matches REST `transfer-outfit-v2`; `animate_image_pixminimax` matches raw PixMiniMax animation, and managed `animate_character` now exposes the PixMiniMax mode. REST keeps managed Pro animation, which the MCP mode list lacks; MCP v3 character creation accepts reference images for quadrupeds with a matching template and can preserve supplied directional images through `direction_images`; when the south-facing reference and supplied images cover every requested direction, PixelLab imports those views for 0.25 generation total. The current MCP guide renames `agent_help` to `search_help`, with no net change in tool count. `animate_with_skeleton_v3` matches Skeleton v3 without a documented Tier 1 gate. Base `edit-image` and base `inpaint` retain REST-only controls, and `image-to-text`, the older `image-to-pixelart-pro`, `resize`, and `remove-background` still have no MCP tool. The separate `image-to-pixelart-pro-flash` route matches MCP `image_to_pixelart_pro_flash`. `list_images`, `save_to_asset`, and `pixelart_workbench` have no REST equivalent. `save_to_asset` requires the global explicit-consent gate when it replaces an existing target. `vfx_workbench` creates animated effects, saves exports to My effects, and returns a GIF plus spritesheet PNG/JSON; the tool description says it is free for subscribers. REST OpenAPI now says Pro `spread_x`/`slope_size` have no effect, `raggedness` shapes the border, Pro `transition_size` describes upper-terrain height, and Pro lower/upper references exactly match an existing tileset tile. Talking-portrait workflows have counterparts on both surfaces except REST's stateless `/lip-sync` form, because MCP `get_lip_sync` requires a managed character.

The Pro Flash family has six matched paid operations and a matched capability lookup, and only REST exposes the dedicated `/pro-flash/cost` route; MCP documents free price splits through `get_pro_flash_capabilities`. The Version 0.4.128 pixel converter costs 6 generations and automatically detects native scale. Current MCP docs instead price creation/edit/inpaint at 5/6/9 generations by longest side, with a separately billed rotation stage (eight-view total ladder on the public guide; MCP `n_directions=2` sidescroller quotes its two-view split through `get_pro_flash_capabilities`). REST retains a provisional five-generation first-image estimate; see the [Pro Flash reference](../../skills/pixellab-pip/references/pro-flash.md) for operation-specific totals and quote limits. The name does not establish a price, speed, or quality win over older Pro routes. The official MCP four-direction hint conflicts with `create_character_pro_flash`'s declared 8-or-2 parameter (2 is the east/west sidescroller option; REST allows eight views only); use the declared schema for executable calls.

Version 0.4.123 also makes PixMiniMax available to Tier 1+ subscribers in Character Creator, Creator, Aseprite, and Pixelorama, and makes Game Builder available to Tier 1+. These are first-party product surfaces. The public programmatic PixMiniMax mapping now covers raw REST `POST /animate-pixminimax` / MCP `animate_image_pixminimax` and managed REST `/animate-character` or `/characters/animations` / MCP `animate_character(mode="pixminimax")`; no dedicated REST v2 Game Builder endpoint is documented.

Version 0.4.125 adds MCP `pixelart_workbench` and Skeleton v3 in Character Creator, Aseprite, and Pixelorama. The new Skeleton v3 public routes are REST `POST /animate-with-skeleton-v3` and MCP `animate_with_skeleton_v3`; managed characters also support `animate_character(mode="skeleton-v3", template_animation_id=...)`. REST adds `POST /image-to-text` with no MCP counterpart. The current 2026-10-05 snapshot has 98 REST paths, 267 schemas, and 113 MCP tools; it also includes temporary `/uploads`, managed PixMiniMax animation, MCP `search_help`, and the refreshed tileset and font documentation described below.

Managed state naming is now explicit on both surfaces: character/object `name` is shared across sibling states, while `state_name` labels one variant and defaults to the first 20 characters of its edit description. Character list/get responses also expose `updated_at`; compare it, or the `?t=` stamp on returned URLs, when synchronizing local copies.

## Term Matrix

Public REST paths below are relative to `https://api.pixellab.ai/v2`. Website/internal and Aseprite operation names are listed only to explain first-party labels and routing caveats; they are not public contracts unless the same operation appears in REST v2 OpenAPI or MCP docs.

### Create Image And Style Labels

| User-facing label | Public REST v2 | MCP tool | First-party label/operation note | Product/model label | Public/internal status | Confidence and evidence |
|---|---|---|---|---|---|---|
| `Create image S-XL (new)` / `Create Image S-XL (New)` | `POST /create-image-pixen`; `POST /enhance-pixen-prompt` for prompts | `create_image_pixen` + `get_image` | Aseprite menu and request identifiers include `generate_pixen`, `model_name = "pixen"`, and root label `generate-image-pixen` | Pixen; `new` is UI/status; `S-XL` is size/tool label | Public REST plus editor wrapper | High. API page lists `Create image (Pixen)` at `/v2/create-image-pixen` and plugin tool `Create image S-XL (new)`. Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Create M-XL image` / `Create M-XL image (new)` | `POST /create-image-pixflux`; background variant `POST /create-image-pixflux-background` | `create_image_pixflux` + `get_image` (no separate background variant; use `no_background=False`) | Aseprite menu and request identifiers include `flux`, `model_name = "generate_pixelart_flux"`, and root label `generate-pixelart-flux`; website/API page says plugin tool `Create M-XL image (new)` | PixFlux/Pixflux; `M-XL` is size/tool label | Public REST plus editor wrapper | High for PixFlux. Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Create S-XL image (Pro)` / Aseprite `Create S-XL image (pro)` | `POST /generate-image-v2` | `create_image_pro` + `get_image` (labelled references, one style image, and `palette`/`palette_name`/`max_colors`; URLs preferred on MCP) | Aseprite request identifiers include `model_name = "generate_image_new"` and root label `generate-image-new` | Pro image workflow; provider undisclosed | Public REST plus editor wrapper | High for REST/MCP fields, medium for exact website backend. REST calls the palette object `target_palette` and additionally documents beta `smart`. |
| `Create image (Pro Flash)` | `POST /create-image-pro-flash`; `/pro-flash/capabilities` and `/pro-flash/cost` for size/price checks | `create_image_pro_flash`, `get_pro_flash_capabilities` | No matching website/editor label established in this review | Separate one-image Pro Flash workflow; capability metadata reported `gpt-image-2.5-flare` (see [model identity disclosures](pixellab-terminology.md#model-identity-disclosures)) | Public REST/MCP; dedicated REST cost route and MCP capability-based price check | High for route names/fields; model is PixelLab-reported capability metadata captured 2026-09-28, not independently verified backend identity. |
| Docs nav `Create S-L image (Pro)` | Same as above by current link target: `/docs/tools/create-sl-image-pro`, API page labels S-XL | `create_image_pro`, same as the row above | No distinct Aseprite `S-L` tool found | Likely docs/navigation mismatch | Ambiguous public docs label | Medium. `https://www.pixellab.ai/docs` nav says `Create S-L image (Pro)`, while the API page and Aseprite label say S-XL. Treat `S-L` as alias only after verifying page contents. |
| `Create S-M image` / `Create S-M image (style)` | `POST /create-image-bitforge` | None documented | Aseprite `generate-style` family: `model_name = "generate_style"`, root `generate-style`; old variant root `generate-style-old` | BitForge/Bitforge; `S-M` is size/tool label | Public REST for current BitForge; old route internal/legacy | High for current, low for old. API page lists `/v2/create-image-bitforge` and plugin tool `Generate S-M image (style)`. Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Create images from style references (Pro)` / `Generate with style (Pro)` | `POST /generate-with-style-v2` (requires 1–4 `style_images`; output size is derived from their largest dimension, not a supported `image_size` field) | `create_image_pro_from_style` for 1–4 style images with optional `style_description`; `create_image_pro` also takes one style image URL/base64 plus `style_copy` | Aseprite request identifiers include `model_name = "generate_consistent_style"` and root label `generate-consistent-style` | Pro style-reference workflow | Public REST/MCP plus editor wrapper | High for public routes, medium for exact wrapper parity. |
| `Image to image (depth)` | No exact public depth endpoint found; closest documented image/init/reference routes are PixFlux/Pro image routes | None documented | Aseprite request identifiers include root label `generate-pixelart-flux` with depth behavior | PixFlux-endpoint editor workflow; depth is not public v2 field observed | Internal/editor-specific | Low. Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Image to pixel art` | `POST /image-to-pixelart` | `image_to_pixelart` (MCP `faithful` is REST `fixer`) | Aseprite root `generate-image-to-pixelart` | Converter | Public REST plus editor wrapper | High. Evidence: API page `/v2/image-to-pixelart`; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Normal map` / sprite normal-map generation | `POST /normal-map` | `create_normal_map` + `get_image` | Creator availability announced in 0.4.130; exact UI flow not documented | Sprite or equal-frame horizontal animation-strip normal map; OpenGL default, DirectX option; `lite` (default) 0.1 or `pro` 0.5 generation, charged only on delivery | Public REST/MCP; Creator availability announced | High for public route, inputs, outputs, and cost; Creator availability follows the release announcement, with no UI flow or visual generation reviewed. |
| `Image to text` / image caption or visual question | `POST /image-to-text` (one image, optional custom `prompt`) | None documented | PixelLab image-reading API operation | Default generic generation description or custom image-grounded answer; not target-specific prompt enhancement and no image is generated | Public REST only | High. Current OpenAPI; see [research spike](pixellab-image-to-text-research-spike.md) for enhancer comparison. |
| `PixelArt Workbench` | No public REST route | `pixelart_workbench` | Version 0.4.125 MCP release feature | Model-authored pixel-level draw, edit, inspect, and animation commands | Public MCP-only tool | High for tool existence and command contract; the release's token-saving estimate is not independently measured here. |
| `Image to pixel art (Pro)` | `POST /image-to-pixelart-pro` | `image_to_pixelart_pro` | Aseprite root `generate-image-to-pixelart-pro` | Older Pro converter; 20 generations at any source size on MCP | Public REST/MCP plus editor wrapper | High. Evidence: API page `/v2/image-to-pixelart-pro`; MCP docs; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Image to pixel art (Pro Flash)` | `POST /image-to-pixelart-pro-flash` | `image_to_pixelart_pro_flash` + `get_image` | No separate editor label established | Pro Flash converter; automatic native-scale detection; 6 generations per image | Public REST/MCP | High for route names/fields and documented charge; output quality has not been benchmarked. |
| `Create VFX (Experimental)` | Website `https://www.pixellab.ai/create-vfx`; REST `POST /vfx` is documented as the same effects artist (`lite`/`pro`, quoted cost charged on delivery) | MCP `vfx_workbench` creates agent-authored animated effects, saves to My effects, and exports GIF plus spritesheet PNG/JSON; free for subscribers | REST `/vfx` and the website share the artist per the REST docs; the MCP workbench's relationship to that artist is not documented | Experimental website page; REST effects artist; MCP VFX Workbench | Website, public REST, and public MCP surfaces | High for the REST route, MCP tool, outputs, and documented costs. Evidence: current OpenAPI `/vfx` and MCP docs. |
| `Create UI elements` | `POST /generate-ui-v2` for loose UI images; `POST /create-ui-asset` for structured/saved UI assets | `create_ui_asset` for MCP-first managed UI assets | Aseprite menu exposes a matching UI-generation action; website `/create-ui` is a human UI page | UI generation and UI asset workflows | Public REST/MCP for documented routes; website/editor internals remain internal | Medium. When both REST and MCP are available, REST `/create-ui-asset` is the fuller structured UI asset route. See `pixellab-ui-generation-surfaces-research.md`. |
| `Create UI elements (Pro)` | `POST /generate-ui-v2`; `POST /create-ui-asset` when saved asset, elements, or shape pieces matter | `create_ui_asset` for MCP-first workflows | Aseprite root `generate-ui`, `model_name = "generate_ui"` | Pro UI workflow | Public REST/MCP plus editor wrapper | High for public REST/MCP routes; Aseprite terminology evidence informs labels only. See `pixellab-ui-generation-surfaces-research.md`. |
| `Create UI from layout (Pro)` | Prefer `POST /create-ui-asset` with `pieces` and/or `elements` | `create_ui_asset` with `pieces` and/or `elements` when MCP-first | Aseprite root `generate-ui-template`, `model_name = "generate_ui_template"` | Pro UI template/layout workflow | Public REST/MCP for shape-piece asset creation; editor-specific wrappers remain internal | High for current public shape-piece capability. REST has the more complete schema. See `pixellab-ui-generation-surfaces-research.md`. |
| `Generate pixel font (Pro)` / pixel font / bitmap font | `POST /generate-font-pro` | `create_font`, `get_font` | None reviewed beyond public docs in this update | Pro font generation | Public REST/MCP | High. Evidence: OpenAPI and llms list `/v2/generate-font-pro`; MCP docs list `create_font` and `get_font`. |

### Animation, Rotation, And Prompt Labels

| User-facing label | Public REST v2 | MCP tool | First-party label/operation note | Product/model label | Public/internal status | Confidence and evidence |
|---|---|---|---|---|---|---|
| `Animate with text (new)` | `POST /animate-with-text-v3`; helper `POST /enhance-animation-v3-prompt`; REST-only `drift_threshold` | `animate_image` for a raw sprite (preferred frame URLs or inline base64); `animate_character`/`animate_object` remain managed-asset tools | Aseprite root `animate-with-text-v3`, `model_name = "generate_animate_with_text_v3"` | v3 animation workflow; `new` is UI label | Public REST plus editor wrapper | High. Evidence: current OpenAPI, MCP docs, and API page. |
| `Animate with text (PixMiniMax)` | Raw: `POST /animate-pixminimax`; managed: `POST /animate-character` and `/characters/animations` with `mode="pixminimax"`. Raw-only fields include inline enhancement, `direction`, `view`, and `drift_threshold`; `subject_description` and `initial_pose` also exist on the managed route. | Raw sprite: `animate_image_pixminimax`; existing character: `animate_character(mode="pixminimax")` | Version 0.4.123 lists Character Creator, Creator, Aseprite, and Pixelorama as human surfaces; private editor transport is not used as the public mapping | PixMiniMax; the public API catalog identifies the raw REST operation as powered by MiniMax H3 and lists plugin label “Animate with text (PixMiniMax)”; the MCP guide does not repeat the provider attribution; managed provider undisclosed; beta (the raw MCP tool and REST no longer state a Tier 1 gate) | Public REST/MCP plus first-party product/editor surfaces | High for public routes/tools; medium for exact editor parity. Evidence: current OpenAPI, MCP docs, API page, and the 0.4.123 product notes. |
| `Animate with text (Pro)` | `POST /animate-with-text-v2` | Managed character/object animation only | Aseprite root `generate-animate-with-text`, `model_name = "generate_animate_with_text"` | Pro/v2 animation workflow | Public REST plus editor wrapper | High. Evidence: API page `/v2/animate-with-text-v2` and plugin tool `Animate with text (Pro)`; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Animate with text` | `POST /animate-with-text` | Managed character/object animation only | Aseprite older root `generate-movement` | Base/legacy text animation | Public REST plus legacy editor wrapper | Medium. Evidence: API page `/v2/animate-with-text`; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Animate with skeleton (v3)` / Skeleton v3 | `POST /animate-with-skeleton-v3`; managed `POST /animate-character` and `/characters/animations` also accept `mode="skeleton-v3"` with a preset id or custom action text | `animate_with_skeleton_v3` for raw keypoints; managed `animate_character(mode="skeleton-v3")`, adding `template_animation_id` only for a preset | Version 0.4.125 lists Character Creator, Aseprite, and Pixelorama | Beta; raw route takes 3–15 pose sets up to 256×256; managed humanoid custom motion uses 3–15 frames: MCP discovers instructions then accepts `poses`/`scale`, while MCP's tool-described `move` lists also cover dog, cat, horse, bear, and lion templates. REST writes shared 3D motion from action text. Presets remain available. Refreshed REST/MCP descriptions no longer state a Tier 1 gate. | Public REST/MCP plus first-party product surfaces | High for public routes/tool; medium for exact editor workflow equivalence. Evidence: current OpenAPI, MCP docs, API page, and the 0.4.125 announcement. |
| `Animate with skeleton` (legacy) | `POST /animate-with-skeleton`; `POST /estimate-skeleton` for pose utility | No raw MCP equivalent for this legacy payload | Aseprite root `generate-pose-animation` or `generate-animation`; newer menu label `Animate with skeleton (new)` appears in the extension | Older three-pose skeleton animation workflow | Public REST plus editor wrappers | Medium. Evidence: API llms lists both legacy endpoints; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Interpolate (new)` | No separately named v3 interpolation path; the v3 tween is `POST /animate-with-text-v3` with `last_frame` set. The named Pro route is `POST /interpolation-v2` | `animate_image` with `last_frame_base64` | Aseprite root `animate-with-text-v3`, `model_name = "generate_interpolation_v3"` | New/v3 editor workflow | Editor-specific wrapper with public partial | Low/medium. Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Interpolate (Pro)` | `POST /interpolation-v2` | None documented | Aseprite root `generate-interpolation-pro`, `model_name = "interpolation"` | Pro interpolation | Public REST plus editor wrapper | High. Evidence: API page `/v2/interpolation-v2`; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Edit animation (Pro)` | `POST /edit-animation-v2` | `edit_animation` | Aseprite root `generate-edit-animation-pro`, `model_name = "edit_animation_pro"` | Pro animation edit | Public REST/MCP plus editor wrapper | High. Evidence: API page `/v2/edit-animation-v2`; MCP docs; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Transfer outfit to animation (Pro)` | `POST /transfer-outfit-v2` | `transfer_outfit` | Aseprite root `generate-transfer-outfit-pro`, `model_name = "transfer_outfit_pro"` | Pro outfit transfer | Public REST/MCP plus editor wrapper | High. Evidence: current OpenAPI, MCP docs, API page, and Aseprite terminology evidence; source filenames are intentionally omitted. |
| `Rotate to 8 directions (new)` | `POST /generate-8-rotations-v3` | `rotate_image` (loose raw sprite; optional supplied directions) | Aseprite root `animate-with-text-v3`, `model_name = "generate_8_rotations_v3"` | v3 rotation workflow | Public REST/MCP plus editor wrapper | Medium/high. Evidence: API page `/v2/generate-8-rotations-v3`; MCP docs; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Rotate to 8 directions (Pro)` / `Create 8-directional sprite (Pro)` | `POST /generate-8-rotations-v2` | None documented for raw rotate-to-8 | Aseprite root `generate-reference-to-8-rotations`, `model_name = "reference_to_8_rotations"` | Pro rotation workflow | Public REST plus editor wrapper | Medium/high. Evidence: API page `/v2/generate-8-rotations-v2`; docs nav `Create 8-directional sprite (Pro)`; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Rotate` | `POST /rotate` | None documented | Aseprite root `generate-rotate-single` | Base rotate utility | Public REST plus editor wrapper | High. Evidence: API llms `/rotate`; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Prompt enhancement` | `POST /enhance-pixen-prompt`, `/enhance-character-v3-prompt`, `/enhance-animation-v3-prompt` (`engine="v3"`, `"pixminimax"`, or `"skeleton-v3"`) | No direct prompt helper tools documented except `search_help` | Aseprite observes WS helper paths such as `enhance-animation-prompt-ws` and `enhance-pixen-prompt-ws` in local dialog code | Prompt helper, provider undisclosed except PixMiniMax's route-scoped H3 disclosure | Public REST for HTTP helpers; editor helper paths internal | High for public helpers, low for WS paths. Evidence: API page prompt helper section; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |

### Characters, Objects, And Managed Assets

| User-facing label | Public REST v2 | MCP tool | First-party label/operation note | Product/model label | Public/internal status | Confidence and evidence |
|---|---|---|---|---|---|---|
| `Create Character` website page | `POST /create-character-with-4-directions`, `/create-character-pro`, `/create-character-v3`, `/create-character-pro-flash`; management `/characters*` | `create_character`, `get_character`, `list_characters`, `update_character_tags`, `delete_character` | Website `/create-character` chunk uses root `/characters/zip`, `/characters/delete-batch`, `/characters/tags`; page button says `Create Character` | Character workflows; Pro/v3 are modes, not providers | Public REST/MCP for generation and management; website batch routes internal | High for public, medium for website batch helpers. Evidence: API page character section; MCP docs character tools; website chunk `create-character-3b48e01d98147a51.js` route snippets. |
| `Character with 4 rotations` | `POST /create-character-with-4-directions` | `create_character(n_directions=4)` | Aseprite root `generate-4-rotations`, `model_name = "generate_4_rotations"` | Character rotation workflow | Public REST/MCP plus editor wrapper | High. Evidence: API page `/v2/create-character-with-4-directions`; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Character with 8 rotations` | `POST /create-character-with-8-directions` was removed in the 2026-12-21 REST contract; use `create-character-v3`, `create-character-pro`, or `create-character-pro-flash` for an 8-direction character | `create_character(n_directions=8)` | Aseprite root `generate-8-rotations` | Character rotation workflow | Website/editor wrapper remains editor-internal; REST uses the modern routes | Medium. Evidence: 2026-12-21 OpenAPI and `llms.txt` no longer list the route; MCP `create_character` still documents 4/8 directions; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Create character (Pro)` | `POST /create-character-pro` | `create_character(mode="pro")` — supports `concept_image_url` or `concept_image_base64` for concept art in any pose/angle; the result preserves its look, not pose/canvas. | Website/REST docs only; Aseprite Pro sprite rotate is not necessarily this endpoint | Pro character workflow | Public REST/MCP capability mapping; exact internal route still hidden | High for public MCP fields and behavior; the REST method mapping remains distinct. |
| `Create character (Pro Flash)` | `POST /create-character-pro-flash` | `create_character_pro_flash` | No matching website/editor label established | First image plus eight V3 views; MCP also supports `n_directions=2` for a two-view east/west sidescroller character. Can reuse an owned south-facing image | Public REST/MCP | High for route/schema, untested for visual quality. The MCP page's four-direction hint conflicts with the 8-or-2 parameter declaration. |
| `Create character v3` | `POST /create-character-v3`; helper `/enhance-character-v3-prompt` | `create_character(mode="v3")` — the only mode accepting `reference_image_base64`/`reference_image_url`; exact internal route still hidden | Website docs; no exact Aseprite label found besides v3-adjacent rotation/animation | v3 character model/workflow | Public REST; MCP capability mapping inferred | High for REST, medium for MCP exact route. Evidence: API page says create an 8-direction character using v3 model. |
| `Portrait to character` / `Character to portrait` | `POST /portrait-character-pro` | `create_portrait_character`, `get_portrait_character` | None reviewed beyond public docs in this update | Pro portrait-character conversion | Public REST/MCP | High. Evidence: OpenAPI and llms list `/v2/portrait-character-pro`; MCP docs list `create_portrait_character` and `get_portrait_character`. |
| `Set character portrait` | `POST /characters/{character_id}/portrait` | `set_character_portrait` | Stores/replaces the portrait used by vocal animation | Managed character portrait | Public REST/MCP | High. Current OpenAPI and MCP docs agree; replacement is free but destructive. |
| `Vocal animation` / mouth shapes / visemes | `POST /vocal-animation`, then `GET /vocal-animation/{job_id}` | `create_vocal_animation`, `get_vocal_animation` | One paid async call per mood; use the dedicated getter | Talking portrait generation | Public REST/MCP | High. Current OpenAPI, llms, and MCP docs agree. |
| `Talking GIF` | `POST /talking-gif` | `create_talking_gif` | Free synchronous renderer from dialogue and stored/supplied visemes | Talking portrait output | Public REST/MCP | High. Current OpenAPI, llms, and MCP docs agree. |
| `Lip sync` / viseme timing plan | `POST /lip-sync` | `get_lip_sync` for a managed character | REST additionally supports stateless `viseme_count` | Talking portrait timing | Public REST/MCP partial | High. Preserve dialogue exactly; Latin-alphabet text is documented. |
| `Create Object` website page | `POST /create-1-direction-object`, `/create-8-direction-object`, object state/animation/review endpoints | `create_1_direction_object`, `create_8_direction_object`, `get_object`, `list_objects`, `animate_object`, `create_object_state`, `update_object_tags`, `select_object_frames`, `dismiss_review`, `delete_object` | Website `/create-object` chunk uses root `/objects/zip`, `/objects/delete-batch`; page button says `Create Object` | Object workflow | Public REST/MCP for core; website batch routes internal | High for public, medium for website batch helpers. Evidence: API llms object section; MCP docs object tools; website chunk `create-object-94d4405f1f185485.js` route snippets. |
| `Create object (Pro Flash)` | `POST /create-object-pro-flash` | `create_object_pro_flash` | No matching website/editor label established | One or eight directions; can reuse an owned south-facing image | Public REST/MCP | High for route/schema, untested for visual quality. |
| `Create 8-directional object/character (Pro)` | Partial: `/generate-8-rotations-v2`, `/create-8-direction-object`, character endpoints depending intent | `create_8_direction_object` or `create_character` depending asset | Aseprite root `generate-reference-to-8-rotations` | Pro rotation/object-character wrapper | Collision-prone editor wrapper | Medium. Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Create animated object/character (Pro)` | Partial: object animation endpoints, character animation endpoints, or `/animate-with-text-v2` depending source asset | `animate_object` or `animate_character` for managed assets | Aseprite root `generate-animate-with-text` as an extension wrapper | Pro animation wrapper | Collision-prone editor wrapper | Medium. Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Create map object` / `Map Objects` | `POST /map-objects` | `create_map_object`, `get_map_object`, then `place_map_object` to put it on a map | Website Map Workshop object flows are root map/editor routes | Map object generation | Public REST/MCP for generated map object; website map editing internal | High. Evidence: API page `/v2/map-objects`; MCP docs, which as of 2026-09-08 state the object is permanent (the previous 8-hour auto-delete note is gone). |

### Maps, Tiles, Map Workshop, And Pixelorama

| User-facing label | Public REST v2 | MCP tool | First-party label/operation note | Product/model label | Public/internal status | Confidence and evidence |
|---|---|---|---|---|---|---|
| `Map Workshop` / `Maps` | Still no public REST map CRUD or map-export route; REST map-adjacent endpoints remain tilesets, tiles pro, isometric tiles, map objects | Full map CRUD as of 2026-09-08: `create_map`, `list_maps`, `get_map`, `view_map`, `edit_map`, `delete_map`, plus tile-group maps through `create_map(tile_group_id=...)` and `place_map_tiles` (2026-10-19), and `place_map_object`, `move_map_object`, `remove_map_object`, `list_map_objects` | Website `/maps` chunk uses `/maps/save`, `/maps/list`, `/maps`, `/maps/tiles`, imports, exports; Version 0.4.123 announces Godot and Unity export; page says Map Workshop | Website map editor/export | Public MCP map surface; website editor/export internals remain internal | High for public MCP and website surface; medium for exact export options. Evidence: MCP docs map tool section, current `/maps` page/chunk, and the 0.4.123 product notes. |
| `Furnished room` | `POST /create-room`, `GET /rooms`, `GET /rooms/{id}`, `DELETE /rooms/{id}`, `POST /rooms/{id}/cut-out-furniture`, `GET /rooms/{id}/kit.zip` | `create_room`, `get_room`, `list_rooms`, `delete_room`, `cut_out_room_furniture` | Website room editor for furniture arrangement | Tier 1+; 20 generations painted (25 at `tile_size` 48/64) plus optional 10 cutouts; top-down, isometric, or oblique; style room must use the same view; oblique has no furniture | Public REST/MCP | High for current REST/MCP contract; no new quality test |
| `Music` / `Sound effect` | `POST /music` and `/music...`; `POST /sound-effects` and `/sound-effects...` | `create_music`, `make_music_loop`, `improve_music_style`, `write_music_lyrics`, `get/list/rename/delete_music`; `create_sound_effect`, `get/list/rename/delete_sound_effect` | Website music/sound library uses the same tools per the REST docs | Game music (two takes) and WAV sound effects; not the Pip completion chime | Public REST/MCP | High for routes, prices, and lifecycle; tier statements disagree between surfaces (see [audio](../../skills/pixellab-pip/references/audio.md)). |
| `Game Builder` | No dedicated public REST v2 endpoint | Public project/chat/sandbox helpers such as `list_projects`, `add_to_project`, `chat_*`, and `sandbox_*` may provide approved project context; no dedicated Game Builder MCP tool is documented | First-party Game Builder product; official 0.4.123 notes make it available to Tier 1+ subscribers | Game-building workflow | First-party product with public MCP platform context; not a REST contract | Medium. Product availability comes from the 0.4.123 notes; helper availability comes from current MCP docs; exact internal linkage is not documented. |
| `Create top-down tileset` / `Create tileset (high top-down)` | `POST /create-tileset`; async resource `POST /tilesets`; list/get `/tilesets`, `/tilesets/{tileset_id}` | `create_topdown_tileset`, `get_topdown_tileset`, `list_topdown_tilesets`, `delete_topdown_tileset` | Aseprite root `generate-tileset`; website create-tileset root `POST /tilesets/create` | Top-down/Wang tileset | Public REST/MCP plus internal web/editor wrappers | High for public route, medium for web parity. Evidence: API page `/v2/create-tileset`; MCP docs `create_topdown_tileset`; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| Website `Generate Pro` tileset / Create Tileset Pro | No exact public v2 route. Closest public top-down route is `/create-tileset`; `create-tiles-pro` is a different individual-tile variation route | Public REST/MCP Pro top-down mode now documents `raggedness`, `roundness`, `boundary_amplitude`/`boundary_seed`, `step_slope`, and `connect_diagonals`; `spread_x` and `slope_size` have no effect. Exact web Pro route hidden. | Website create-tileset chunk sends root `/tilesets/create` with `use_pro`, `spread_x`, `slope_size`, `raggedness` | Pro tileset mode; current chunk did not contain `Gemini` string | Internal website mode with partial public analogs | Medium/low. The current public controls do not establish that the hidden website route uses the same fields or behavior. Existing repo research says older chunk mentioned Gemini, but the older chunk now 404s and current chunk did not include `Gemini`. |
| `Create sidescroller tileset` | `POST /create-tileset-sidescroller`; async `POST /tilesets-sidescroller` | `create_sidescroller_tileset`, `get_sidescroller_tileset`, `list_sidescroller_tilesets`, `delete_sidescroller_tileset` | Aseprite root `generate-tileset-sidescroller` | Sidescroller/platformer tileset; `mode` (`standard`/`pro`) and `enhance` on both surfaces since 2026-11-25 | Public REST/MCP plus editor wrapper | High. Evidence: API page `/v2/create-tileset-sidescroller`; MCP docs; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Create isometric tile` | `POST /create-isometric-tile`; list/get `/isometric-tiles` | `create_isometric_tile`, `get_isometric_tile`, `list_isometric_tiles`, `delete_isometric_tile` | Aseprite request identifiers use root label `generate-pixelart-flux` for isometric tile behavior | Isometric tile workflow; not a full isometric tileset | Public REST/MCP plus editor wrapper | High for public route, medium for exact Aseprite route. Evidence: API page `/v2/create-isometric-tile`; MCP docs; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Create tiles (Pro)` / `Tiles pro` | `POST /create-tiles-pro`; `GET /tiles-pro/{tile_id}` | `create_tiles_pro`, `get_tiles_pro`, `list_tiles_pro`, `delete_tiles_pro` | Aseprite root `generate-tiles-pro` | Tiles Pro variants: hex, isometric, square top-down, etc. | Public REST/MCP plus editor wrapper | High. Evidence: API page `/v2/create-tiles-pro`; MCP docs `create_tiles_pro`; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| Website `Create tiles` | Public `/create-tiles-pro` is related but not necessarily identical | `create_tiles_pro` likely closest | Website create-tiles/maps chunks use root `/tiles/create`, `/tiles/list`, `/tiles/import` | Website tile workshop | Internal website surface with public partial | Medium. Evidence: maps chunk route snippets `/tiles/create`, `/tiles/list`; API has no root `/tiles/create`. |
| `Create map (pixflux)` | Partial: closest public image route `POST /create-image-pixflux` | None documented | Aseprite root `generate-pixelart-flux`, `model_name = "generate_map_flux"` | PixFlux map-image editor workflow | Editor-specific, public image partial only | Medium/low. Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Extend map (v2)` / `Extend map` / `Extend map (old)` | Partial: `/inpaint`, `/inpaint-v3`, or `/map-objects` depending intent; no exact map-extend endpoint | None documented | Aseprite root `generate-pixelart-flux`, `generate-inpainting`, or `generate-tiles` depending tool | Map/editor inpainting workflow | Editor-specific | Low/medium. Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Create texture` | No exact public REST v2 route found | None documented | Aseprite root `generate-texture` | Texture editor workflow | Internal/editor-specific | Low. Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Pixelorama` / web editor actions | No public v2 replacement endpoints found | None documented | `https://www.pixellab.ai/editor` loads Pixelorama; current editor chunk uses `/creator/images/{id}/replace-png`, `/character/{id}/rotations/replace-png`, `/object-animation/{id}/direction/{dir}/replace-png`, `/ui-assets/{id}/replace-png`, `/maps/{id}/inpainting/replace-png` | Editor save-back actions | Internal website/editor routes | High. Evidence: current editor chunk `editor-654881b385de4277.js`; official docs nav includes `Introduction to Pixelorama`. |

### Inpaint, Edit, And Utility Labels

| User-facing label | Public REST v2 | MCP tool | First-party label/operation note | Product/model label | Public/internal status | Confidence and evidence |
|---|---|---|---|---|---|---|
| `Inpaint` | `POST /inpaint` | None documented | Aseprite root `generate-inpainting` | Base inpaint | Public REST plus editor wrapper | High. Evidence: API llms `/inpaint`; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Inpaint (v3)` / `Inpaint (Pro)` | `POST /inpaint-v3` | `inpaint_image` (preferred target/mask URLs or inline base64; rectangular masks also supported; plus `crop_to_mask`) | Aseprite root `generate-inpainting-v3`; file title says `Inpaint (pro)`, menu says `Inpaint (v3)` | v3/Pro inpaint workflow | Public REST plus editor wrapper | High, with label collision. Evidence: API page calls `/v2/inpaint-v3` `Inpaint (Pro)`; docs nav says `Inpaint v3`; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Inpaint image (Pro Flash)` | `POST /inpaint-image-pro-flash` | `inpaint_image_pro_flash` | No matching website/editor label established | Separate native-size masked-edit workflow | Public REST/MCP | High for route/schema, outside-mask byte-preservation claim untested. |
| `Inpaint M-L (pixpatch v2)` | No exact public v2 `pixpatch` or `M-L` route found; closest public inpaint routes are `/inpaint` and `/inpaint-v3` | None documented | Aseprite root `generate-pixelart-flux`, `model_name = "generate_inpainting_pixpatch_v2"` | PixPatch v2 / M-L inpaint label | Editor/docs label, internal exact route | Low/medium. Evidence: docs nav label; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Edit image` | `POST /edit-image` | None documented | Aseprite root `generate-edit`, `model_name = "generate_edit"` | Base edit | Public REST plus editor wrapper | High. Evidence: API page `/v2/edit-image`; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Edit image (Pro)` / `Edit images (Pro)` | `POST /edit-images-v2` | `edit_image` (preferred target/reference URLs or inline base64) | Aseprite root `generate-edit-image-pro`, `model_name = "edit_image_pro"` | Pro image edit, multi/reference-capable | Public REST plus editor wrapper | High. |
| `Edit image (Pro Flash)` | `POST /edit-image-pro-flash` | `edit_image_pro_flash` | No matching website/editor label established | Separate one-image edit at unchanged native canvas | Public REST/MCP | High for route/schema, untested for output quality. |
| `Multi-image edit` / docs `Multi image` | Partial: closest public route `POST /edit-images-v2` | `edit_image` with several target URLs/base64 images (same edit across frames, not a multi-source composite) | Aseprite root `generate-multi-edit`, `model_name = "generate_multi_edit"` | Multi-image editor workflow | Editor-specific wrapper with public partial | Medium. |
| `Resize` | `POST /resize` | None documented | Aseprite root `generate-resize`, `model_name = "generate_resize"` | Resize utility | Public REST plus editor wrapper | High. Evidence: API page `/v2/resize`; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Remove background` | `POST /remove-background` | `remove_background` | Aseprite root `remove-background`, `model_name = "generate_remove_background"` | Background removal utility; REST caps the source at 400×400 area | Public REST/MCP plus editor wrapper | High. Evidence: API page `/v2/remove-background`; MCP docs; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Reduce colors` / `Quantize Colors` | `POST /reduce-colors` | `reduce_colors` | Aseprite root `quantize-image`; dialog title `Quantize Colors | Reduce colors` | Quantization utility | Public REST/MCP plus editor wrapper | High. Evidence: OpenAPI `/v2/reduce-colors` and MCP docs `reduce_colors`, both first seen in the 2026-09-08 refresh; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Unzoom pixel art` | `POST /unzoom` | `unzoom_image` | Aseprite root `unzoom-pixelart`, `model_name = "unzoom_pixelart"` | Unzoom utility | Public REST/MCP plus editor wrapper | High. Evidence: OpenAPI `/v2/unzoom` and MCP docs `unzoom_image`, both first seen in the 2026-09-08 refresh; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Pixel correction` | `POST /correct-pixelart` | `correct_pixelart` | Aseprite root `correct-pixelart`, `model_name = "generate_correct_pixelart"` | Pixel correction utility | Public REST/MCP plus editor wrapper | High. Evidence: OpenAPI `/v2/correct-pixelart` and MCP docs `correct_pixelart`, both first seen in the 2026-09-08 refresh; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Try-on image` / docs `Try on` | No exact public v2 single-image try-on endpoint found; `POST /transfer-outfit-v2` is animation outfit transfer, not same output | None documented | Aseprite root `generate-try-on`, `model_name = "generate_try_on"` | Try-on editor workflow | Editor/internal only | Low. Evidence: docs nav `Try on`; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Reshape` | No exact public v2 endpoint found | None documented | Aseprite exposes a deprecated or extra reshape action; website docs nav includes `Reshape` | Editor reshape workflow | Editor/internal only | Low. Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Canny`, `Pose to image`, `Depth` | No exact public v2 Canny/Pose/Depth routes found, except `estimate-skeleton` for skeleton estimation | None documented | Aseprite root `generate-general-canny`, `generate-style` pose, `generate-pixelart-flux` depth | Editor-guided image workflows | Editor/internal with partial public alternatives | Low/medium. Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |

### Auth, Account, And Platform Labels

| User-facing label | Public REST v2 | MCP tool | First-party label/operation note | Product/model label | Public/internal status | Confidence and evidence |
|---|---|---|---|---|---|---|
| `Secret`, `API token`, `API key`, bearer token | Public REST uses `Authorization: Bearer YOUR_API_TOKEN` | MCP config uses `Authorization: Bearer YOUR_API_TOKEN` | Aseprite menu has `Secret`; website account exposes account token/secret label | Auth credential label, not model/tool | Public auth concept, labels differ by surface | High. Evidence: `https://api.pixellab.ai/v2/llms.txt`; `https://api.pixellab.ai/mcp/docs`; Aseprite terminology evidence informs this row; source filenames are intentionally omitted. |
| `Balance` | `GET /balance` | `get_balance` | Website account data routes are separate; Aseprite no direct balance tool found | Account utility | Public REST/MCP | High. Evidence: OpenAPI `/balance`; MCP docs `get_balance`. |
| `Background job status` | `GET /background-jobs/{job_id}`; cancel with `DELETE /background-jobs/{job_id}` | MCP uses resource-specific `get_*` tools and `cancel_job` | Website/editor use their own status and replacement flows | Async status and cancellation | Public REST/MCP for cancellation; status model differs | High. Evidence: current llms/OpenAPI and MCP docs. |
| `Vibe Coding` / `MCP` | Not a REST path; REST fallback is v2 API | Hosted server URL `https://api.pixellab.ai/mcp` with tools | Website setup page `https://www.pixellab.ai/mcp` lists tool examples | MCP product surface | Public MCP setup and docs | High. Evidence: `https://www.pixellab.ai/mcp`, `https://api.pixellab.ai/mcp/docs`. |
| `Agent`, `Sandbox`, `Projects`, `Chat` | No public art REST endpoint found | `list_projects`, `chat_*`, `sandbox_*`, `agent_*`, `agent_feedback`, `search_help` | Website agent/platform pages not deeply mapped in this reference | MCP platform helpers | MCP-public, not REST v2 art API | High for tool availability, low for backend implementation. Evidence: MCP docs lines for chat/sandbox/agent tools. |

## Product And Model Term Dictionary

| Term | Meaning in user-facing docs | Public selector or terminology note | Provider disclosure | Confidence |
|---|---|---|---|---|
| Pixen | New/S-XL image generation label | REST `/create-image-pixen`; Aseprite terminology evidence includes `model_name = "pixen"` and root label `generate-image-pixen` | PixelLab-branded, provider undisclosed | High |
| PixFlux / Pixflux | M-XL image generation label; also reused in several editor workflows through `generate-pixelart-flux` | REST `/create-image-pixflux`, `/create-image-pixflux-background`; Aseprite terminology evidence includes root label `generate-pixelart-flux` | PixelLab-branded, provider undisclosed | High |
| PixMiniMax | Raw animation route plus a managed-character animation mode | Raw REST `/animate-pixminimax` / MCP `animate_image_pixminimax`; managed REST `/animate-character` and `/characters/animations` / MCP `animate_character(mode="pixminimax")` | The public API catalog identifies the raw REST operation as powered by MiniMax H3 and lists plugin label “Animate with text (PixMiniMax)”. The MCP guide does not repeat the attribution, and the managed provider is undisclosed | High |
| PixelArt Workbench | MCP command tool for model-authored pixel operations | MCP `pixelart_workbench`; no REST route | PixelLab feature/tool label; no provider disclosure | High for MCP contract; token-saving estimate is an announcement claim |
| BitForge / Bitforge | S-M image/style generation label | REST `/create-image-bitforge`; Aseprite terminology evidence includes the `generate-style` family | PixelLab-branded, provider undisclosed | High |
| Pro | Quality/tier/mode label across many unrelated tools | Endpoint suffixes and paths such as `/generate-image-v2`, `/animate-with-text-v2`, `/edit-images-v2`, `/create-character-pro`, `/create-tiles-pro`; website `use_pro` | Product/mode, provider undisclosed | High |
| Pro Flash | Separate beta one-image/character/object/edit/inpaint family, not an alias for older Pro | Six paid `*-pro-flash` REST paths and seven MCP tools including capability lookup; REST has a dedicated `/pro-flash/cost`; MCP capabilities provide a free price split. MCP now quotes the 5/6/9 size ladder plus rotations; OpenAPI retains its provisional five-generation first-image prose | Live `/pro-flash/capabilities` metadata captured 2026-09-28 reported `provider_model=gpt-image-2.5-flare` | High for public route existence; model is PixelLab-reported capability metadata, not independently verified backend identity |
| v3 | Version/workflow label | REST `/create-character-v3`, `/animate-with-text-v3`, `/generate-8-rotations-v3`, `/inpaint-v3`; Aseprite v3 source terminology is evidence only | Product/version, provider undisclosed | High |
| Skeleton v3 | Keypoint-guided raw animation or managed custom/preset animation, distinct from legacy `/animate-with-skeleton` | REST `/animate-with-skeleton-v3` ↔ MCP `animate_with_skeleton_v3`; managed `animate_character(mode="skeleton-v3")` (MCP humanoid poses/scale, tool-described quadruped move lists, or REST action-generated shared motion); add `template_animation_id` for an explicit preset | Product/version, provider undisclosed | High for public routing; beta status from current docs, with no current REST/MCP Tier 1 gate stated |
| new | UI/status label, not a backend selector | Maps to Pixen for S-XL images and v3 for animation/rotation/interpolation | Product/status, provider undisclosed | High |
| S-XL, M-XL, S-M, M-L | Size/tool labels, not endpoint names | Must map to a concrete public endpoint, documented tool, or first-party terminology note | Not provider terms | High |
| PixPatch v2 | M-L inpaint label in docs/Aseprite | Aseprite terminology evidence includes `generate_inpainting_pixpatch_v2` and root label `generate-pixelart-flux`; no exact public v2 PixPatch path found | PixelLab-branded/workflow label, provider undisclosed | Low/medium |
| Gemini | Existing repo research observed Gemini text in an older create-tileset website chunk | Current 2026-06-26 create-tileset chunk did not contain `Gemini`; older chunk URL now 404s | External provider named only in prior observed website copy | Low until reverified |

## Confusing Collisions

1. `new` vs `Pro`
   - `Create image S-XL (new)` maps to Pixen and `/v2/create-image-pixen`.
   - `Create S-XL image (Pro)` maps to `/v2/generate-image-v2`.
   - `Animate with text (new)` maps to `/v2/animate-with-text-v3`.
   - `Animate with text (PixMiniMax)` maps to `/v2/animate-pixminimax`; the public API catalog and REST operation description identify it as powered by MiniMax H3. The catalog also lists that plugin label, while the MCP guide does not repeat the provider attribution.
   - `Animate with text (Pro)` maps to `/v2/animate-with-text-v2`.
   - Do not route by `new` or `Pro` alone. Route by the full label and asset intent.

2. `S-XL`, `M-XL`, `S-M`, `M-L`
   - These are user-facing size/tool labels.
   - They do not appear as public REST endpoint slugs.
   - `S-XL` collides between Pixen/v3/new and Pro image generation.
   - `M-L` currently points to PixPatch v2 inpaint in docs/Aseprite but has no exact public v2 path found.

3. Website root routes vs public REST v2 paths
   - Website Map Workshop uses root `/maps/save`, `/maps/list`, `/tiles/create`, `/tilesets/create`, etc.
   - Public REST uses `/v2/create-tileset`, `/v2/tilesets`, `/v2/create-tiles-pro`, etc.
   - Same host does not imply same auth, schema, or support contract.

4. MCP tool names vs REST paths
   - MCP docs warn that tools like `create_character` are not REST endpoints.
   - A REST fallback should use `https://api.pixellab.ai/v2/...`, not guessed `/mcp/...` or `/v2/create_character` paths.

5. Pixelorama/editor labels vs API endpoints
   - Pixelorama save-back routes such as `/creator/images/{id}/replace-png` and `/ui-assets/{id}/replace-png` are website/editor integration routes.
   - No public v2 `replace-png` equivalents were found.

6. `Create tiles (Pro)` vs website Create Tileset Pro
   - Public `/v2/create-tiles-pro` and MCP `create_tiles_pro` generate individual tile variants.
   - Website create-tileset Pro uses root `/tilesets/create` with `use_pro` and Pro controls. It is not the same public contract.

7. Character/object/rotation wrappers
   - Aseprite `Create 8-directional object/character (pro)` can be a raw rotation workflow, object workflow, or character workflow depending the source image and user intent.
   - Public REST splits these into `/generate-8-rotations-v2`, `/create-8-direction-object`, and character create endpoints.

8. `Inpaint (v3)` vs `Inpaint (Pro)`
   - Public REST summary for `/inpaint-v3` says `Inpaint image (Pro)`.
   - Docs/Aseprite menu also label it `Inpaint v3`.
   - Treat v3/Pro as labels on the same public endpoint here, but do not generalize that equivalence to other tools.

9. Local `model_name` vs product model
   - Aseprite `model_name` values such as `generate_image_new`, `generate_pixelart_flux`, `generate_style`, and `generate_inpainting_v3` are local request identifiers.
   - They are not guaranteed provider/model names.

10. Root API redirect
   - `https://api.pixellab.ai/` redirecting to v1 docs is not evidence that website root routes are v1 REST endpoints.
   - Website and Aseprite root operations are separate first-party runtime surfaces.

11. PixMiniMax versus raw MiniMax H3
    - `PixMiniMax` is PixelLab's wrapper label, not a promise that PixelLab accepts MiniMax H3's full audiovisual prompt schema.
    - PixelLab exposes a motion description, first/end image anchors, frame controls, and optional enhancement/direction fields. H3's standalone prompt guides also describe audio, reference labels, and shot/timeline fields; those are not public PixMiniMax request fields.

## Recommended Progressive-Disclosure References

Create small, task-routed references under `skills/pixellab-pip/references/` rather than one giant mapping file. Suggested split:

1. `user-facing-term-router.md`
   - Purpose: one-page alias table from common labels to the correct reference file.
   - Contents: `Create image S-XL (new)` -> Pixen REST; `Create S-XL image (Pro)` -> Pro image REST; `Map` -> clarify whole map vs tileset vs map object; `Tiles` -> clarify terrain tileset vs tile variants.

2. `image-model-labels.md`
   - Purpose: image/user-size labels only.
   - Contents: Pixen/PixFlux/BitForge, S-XL/M-XL/S-M, Pro image, style reference, image-to-pixel-art, prompt enhancement.
   - Rule: never infer provider internals from label alone.

3. `animation-rotation-labels.md`
   - Purpose: text animation, skeleton, interpolation, rotation, outfit transfer.
   - Contents: `new` -> v3 where documented, `Pro` -> v2/pro routes, Aseprite terminology crosswalk, MCP managed-asset alternatives.

4. `character-object-labels.md`
   - Purpose: route character/object/map-object requests.
   - Contents: character v3/pro/4/8 directions, object 1/8 directions, managed MCP asset lifecycle, review-state object tools, state/animation follow-ups.

5. `map-tiles-editor-labels.md`
   - Purpose: separate Map Workshop/editor from public map/tile APIs.
   - Contents: top-down tileset, sidescroller tileset, isometric tile, tiles pro, map object, whole-map Map Workshop, Pixelorama/editor replace routes.
   - Warning block: root `/tilesets/create` and `/tiles/create` are website routes, not public REST v2.

6. `editor-only-utilities.md`
   - Purpose: document unsupported public API utilities.
   - Contents: try-on, reshape, create texture, Canny/pose/depth distinctions. (Reduce colors/quantize, unzoom, and pixel correction moved to public REST/MCP routes in the 2026-09-08 refresh and no longer belong here.)
   - Recommended response: route to visible Aseprite/Pixelorama flow or local fallback only after explaining it is not PixelLab public REST/MCP.

7. `auth-token-terminology.md`
   - Purpose: normalize `Secret`, `API token`, `API key`, bearer token, and website browser-auth context.
   - Contents: REST/MCP bearer token from account/MCP setup; website browser auth is not an API token; Aseprite Secret label.

8. `surface-boundaries.md`
   - Purpose: short guardrails for public, internal, and observed surfaces.
   - Contents: MCP tools are not REST; website routes are not REST v2; Aseprite root operations are internal; public OpenAPI wins when endpoint names conflict.

Recommended lookup flow:

1. Match the full user phrase against `user-facing-term-router.md`.
2. If it contains image size/model terms, load only `image-model-labels.md`.
3. If it contains map/tiles/editor words, load only `map-tiles-editor-labels.md`.
4. If it contains unsupported utilities, load `editor-only-utilities.md`.
5. Only fetch current upstream OpenAPI/MCP docs when a route, field, model/mode, or support status is missing or could have changed.

## Open Questions And Uncertainties

- `Gemini`: existing repo research observed the word in an older website create-tileset Pro chunk, but the current chunk fetched on 2026-06-26 did not include it and the old chunk URL returned 404. Treat `Gemini` as stale/low-confidence unless a current page or bundle reintroduces it.
- Website Create Tileset Pro: current chunk confirms `use_pro`, `spread_x`, `slope_size`, `raggedness`, and root `/tilesets/create`; public REST does not expose an exact equivalent. REST/MCP Pro controls also include `roundness`, `boundary_amplitude`/`boundary_seed`, `step_slope`, and `connect_diagonals`; `spread_x` and `slope_size` have no effect. Do not infer that the hidden website controls behave identically; exact backend mapping is not public.
- UI labels still collide: `generate-ui-v2` is loose/raw UI image generation, while `create-ui-asset` and MCP `create_ui_asset` are structured saved UI asset workflows with `pieces`/`elements`. See `pixellab-ui-generation-surfaces-research.md`.
- `M-L PixPatch v2`: docs/Aseprite expose the term, but public v2 has only base/pro inpaint endpoints. Do not invent `/v2/pixpatch` or `/v2/inpaint-pixpatch-v2`.
- Pixelorama/editor replacement routes: observed in the current editor chunk, but they are website-session routes and may change independently of public REST/MCP.
- Aseprite local source is rich but not a public API contract. It is excellent terminology evidence, but routing should prefer REST v2 or MCP when building code.

## Bottom Line

For automation and code, route to REST v2 or MCP first:

- Pixen/v3/new S-XL image -> `POST /v2/create-image-pixen`.
- PixFlux/M-XL image -> `POST /v2/create-image-pixflux`.
- Pro S-XL image -> `POST /v2/generate-image-v2`.
- Explicit Pro Flash -> its separate `*-pro-flash` REST path or MCP tool; check size/cost and do not infer a quality or speed advantage.
- BitForge/S-M image -> `POST /v2/create-image-bitforge`.
- UI Pro/raw image -> `POST /v2/generate-ui-v2`; UI asset/layout/pieces -> prefer `POST /v2/create-ui-asset`, or use MCP `create_ui_asset` for MCP-first workflows.
- Pixel-level model-authored operations -> MCP `pixelart_workbench`; it has no REST endpoint.
- PixelLab-generated caption or visual answer from an image -> REST `POST /v2/image-to-text`; it returns text and has no MCP equivalent. For enhancing existing text for a known generator, use the matching `enhance-*` route instead.
- Animation new/v3 -> `POST /v2/animate-with-text-v3`.
- Explicit raw Skeleton v3 animation -> MCP `animate_with_skeleton_v3` or REST `POST /v2/animate-with-skeleton-v3`; managed humanoids default to custom Skeleton v3 when that engine is explicitly requested, while named presets remain explicit choices. Follow [the surface-specific contract](../../skills/pixellab-pip/references/preset-skeleton-template-animation.md#skeleton-v3-custom-motion-managed).
- PixMiniMax animation -> for an existing managed character use REST `/animate-character` or `/characters/animations` with `mode="pixminimax"`, or MCP `animate_character(mode="pixminimax")`; for supplied raw frames use `POST /v2/animate-pixminimax` or MCP `animate_image_pixminimax`. The public catalog's provider attribution is scoped to the raw REST route; managed provider is undisclosed. See `references/animation.md` for frame and prompt details.
- Animation Pro -> `POST /v2/animate-with-text-v2`.
- Character/object/tileset managed workflows -> MCP tools when available, otherwise corresponding REST v2 endpoints.
- MCP-first raw image work -> `create_image_pixflux` / `create_image_pixen` / `create_image_pro` / `create_image_pro_from_style` / `image_to_pixelart_pro` / `image_to_pixelart_pro_flash` + `get_image`, then `edit_image_pixen`, `edit_image`, `edit_animation`, `inpaint_image`, `remove_background`, `rotate_image`, `animate_image`, `animate_image_pixminimax`, `image_to_pixelart`, `unzoom_image`, `correct_pixelart`, or `reduce_colors`. BitForge, freeform UI generation, and `resize` stay REST-only; the Pro converter and background removal now have MCP tools.
- Quantize/reduce colors, unzoom, and pixel correction -> public `POST /reduce-colors`, `/unzoom`, `/correct-pixelart` or their MCP tools (first seen in the 2026-09-08 refresh).
- Tile-based maps -> MCP `create_map`/`edit_map`/`place_map_tiles`/`view_map`/`get_map` and the map-object placement tools; there is no REST equivalent.
- Website Map Workshop editing, Pixelorama save-back, try-on, reshape, and root website routes -> visible editor/website surfaces or explicitly labeled unsupported/internal paths, not public REST contracts.
