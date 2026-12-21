# Image Input Roles

Read this to classify image input roles when the user supplies attachments or file paths, or when an endpoint has `reference`, `style`, `concept`, `init`, `color`, mask, inpainting, or frame parameters.

Image input role is endpoint-specific. Do not map every supplied image to `reference_image`. Some inputs are references; others are edit targets, init/source images, masks, palettes, terrain style guides, or animation frame anchors. Classify the goal first, then pick the field.

When consistency matters, identify which input constrains identity, style, palette, source edit, or frames; if none is provided, note that results may vary across a batch.

When images are visible, inspect them and write task-relevant facts into the chosen natural-language parameter (`description`, `edit_description`, `action`, `style_description`), keeping observed facts separate from requested output changes.

For style-reference generation, also read `style-reference.md`.

## Unzoom Upscaled Sources First

Inspect pixel scale first. Use `POST /unzoom` (MCP `unzoom_image`, 0.1 generations) only for actually upscaled pixel art, not native sprites, photographs or paintings; it always finds some grid and can damage non-pixel inputs. It requires an area of 65,536–4,194,304 pixels with each side at least 32px, and flattens transparency onto white. Include any necessary background recovery and its preservation risk in the approved plan; do not promise lossless alpha recovery.

## MCP Inline Image Transport

Large base64-only MCP inputs can be truncated by the client. When exact pixels matter and no URL field
exists, use the equivalent REST route; never silently shrink or quantize a user image.

## REST Upload References

When a public PixelLab tool accepts an image URL and the source has no usable URL, REST `POST /uploads` accepts a PNG, JPEG, or image Pillow reads as multipart `file` and returns a temporary `ref`. Pass that `ref` only to fields documented to accept an image URL. The bearer-authenticated upload runs no generation and is not charged; it is hidden after three days and deleted a day later. Do not use it for fields that specifically require a base64 image.

For a local image without a PixelLab API token, MCP `get_upload_url` returns a user-bound upload URL valid for 15 minutes; upload the file with multipart `file` to its `POST /uploads/{ticket}` destination, then use the returned `upload:<id>` only in documented image-URL fields. This is a separate short-lived ticket flow: an expired ticket answers 401, so get a new URL for each upload rather than reusing one. When `curl` is unavailable or blocked, send the same multipart POST with the language's standard HTTP library.

## Goal Router

| User goal | Use this role | Meaning | Common fields/endpoints |
|---|---|---|---|
| "Use this as the subject" | Subject reference | The output should depict the same object, character, or subject, while text still guides details. | `reference_images` in MCP `create_image_pro` / REST `generate-image-v2` (up to 4 labelled entries on both — MCP entries accept a preferred `url` or inline base64 plus a `usage` note; REST uses an array with `usage_description`); `reference_image` in some character routes. |
| "Use this exact character" | Identity/character reference | Preserve the existing character identity and rotate, animate, or derive states from it. | MCP `create_character(mode="v3", reference_image_url=...)` (prefer the URL form — MCP clients truncate large inline base64; with a reference, `n_directions` may be 4 or 8) / REST `create-character-v3.reference_image`; `reference_image` with `method=rotate_character` in `create-character-pro` (REST-only — MCP `mode="pro"` rejects `reference_image_base64`); `directions` in REST 4-direction character route (the former 8-direction route was removed); MCP `create_character(mode="v3")` accepts `direction_images` alongside a south-facing reference sprite. |
| "Turn this portrait into a character" | Portrait conversion input | The supplied bust/face portrait is the source image to convert into a full-body character sprite. | `image` in `portrait-character-pro` with `direction=portrait_to_character`; MCP `create_portrait_character.image_url` (preferred — clients can alter or truncate inline base64) or `image` when visible. |
| "Make a portrait from this character" | Character conversion input | The supplied full-body character sprite is the source image to convert into a bust portrait. | `image` in `portrait-character-pro` with `direction=character_to_portrait`; MCP `create_portrait_character.image_url` (preferred) or `image` when visible. |
| "Make this portrait talk" | Vocal portrait input | Generate mouth shapes from a portrait, either statelessly or stored on a managed character. | Raw portrait `portrait` in REST `vocal-animation` / `image` in MCP `create_vocal_animation`, or attach it first with `POST /characters/{id}/portrait` / `set_character_portrait`. |
| "Make it look like this" | Style reference | Copy visual style, pixel size, palette feel, rendering, or tile shape, not the exact subject identity. | MCP `create_image_pro.style_image_url` (preferred) or `style_image_base64`, plus `style_copy`; MCP `create_image_pro_from_style` or REST `generate-with-style-v2` for 1–4 `style_images` with optional `style_description`; REST `generate-image-v2.style_image`+`style_options`; `reference_image` in `create-character-pro` style methods; managed `style_character_id` / `style_object_id` per `style-reference.md` for eligible saved assets. |
| "Use this rough design" | Concept image | Use the image as a design idea or sketch; text can reinterpret it. For MCP Pro characters, concept art may be in any pose or angle; the result keeps its look, not its pose or canvas. | `concept_image` in `generate-ui-v2`; `concept_image` with `method=create_from_concept` in REST `create-character-pro`; MCP `create_character(mode="pro").concept_image_url` or `.concept_image_base64`. |
| "Make an equipment item from this picture" | Item reference | Draw the item alone, using the supplied picture of the item for design and colours. | `reference_image` in MCP `character_equipment(action="make_item", reference_image=...)` / REST `POST /characters/{id}/equipment/items` (`MakeItemRequest.reference_image` accepts PNG/JPEG/WebP); cut to visible pixels and fitted into 512px if over 512px a side. Distinct from `use_palette` (default true; inherits the character's palette). |
| "Use this UI style" | UI style reference | Copy visual styling for a structured UI asset, not necessarily the layout. Only the art style is copied — never the reference's content or layout. | `style_image` in `create-ui-asset` or MCP `create_ui_asset.style_image_base64`; if the user needs layout guidance instead, use `concept_image` in `generate-ui-v2` or shape `pieces`/`elements` in `create-ui-asset`. |
| "Start from this and transform it" | Init/source image | The supplied image is the starting state to modify, not merely inspiration. | MCP `create_image_pixflux.init_image_url` (preferred) or `init_image_base64`, plus `init_image_strength`; REST `init_image` in `create-image-pixflux`; REST-only `init_image` in BitForge and map-object routes (MCP `create_map_object` uses `background_image`+`inpainting` instead, not an init image). |
| "Edit/convert this image" | Target image | This is the image being edited, converted, resized, pixelated, or inpainted. | `image` in `edit-image`, `edit-image-pixen`, `image-to-pixelart`, `image-to-pixelart-pro`, `image-to-pixelart-pro-flash`; `edit_images` in `edit-images-v2`; `inpainting_image` for BitForge/inpaint targets; pair with `mask_image` only when the user supplies an edit-area mask. MCP prefers `image_urls` / `reference_image_url` in `edit_image`, `image_url` in `edit_image_pixen` and `image_to_pixelart`, and `image_url` / `mask_image_url` in `inpaint_image`; the corresponding base64 fields remain alternatives. |
| "Describe this pixel art" / ask PixelLab a visual question | Prompt source image | Request PixelLab's generic 1–3 sentence image description or a custom image-grounded answer; no image is generated. | REST `POST /image-to-text` requires `image` and accepts an optional `prompt`; there is no MCP equivalent. See the SKILL.md Intent Router for route choice. |
| "Add a static effect/trail/aura to this sprite" | Target image | The supplied image is the canvas to preserve and augment; edit it only when the user wants a still composite. Edit routes return the whole edited image, not an isolated effect layer. | `image` in `edit-image`; `edit_images` in `edit-images-v2` for multi-image edits; MCP `edit_image.image_urls` (preferred) or `images_base64`. |
| "Add an animated effect/trail/aura to this sprite" | Composition subject | Use the supplied sprite as the VFX Workbench `--sprite` anchor, not as an edit target. If the moving object is a separate supplied projectile, pass that image with `--projectile`; these roles are independent. Review the rendered subject and any front-layer overlap. | MCP `vfx_workbench` `--sprite`/`--projectile`, or REST `POST /vfx` `sprite` (no projectile input); see [VFX Workbench](vfx-workbench.md). |
| "Match these colors" | Palette reference or exact palette | Use a supplied image as a color reference when the route offers `color_image`; for exact hex colors use the palette fields of that route. Do not treat a color-reference image as a hard palette constraint. | MCP `palette`/`palette_name`/`max_colors` or REST `target_palette` on the routes listed in `create-image-pro.md`; palette-reference fields such as MCP `create_image_pixflux.color_image_url` or `color_image_base64`. |
| Normal map from a sprite or animation | Normal-map source | Preserve the supplied sprite/animation geometry and requested normal convention. | MCP `create_normal_map(image=...)` accepts a managed animation reference, GIF or PNG strip; REST `POST /normal-map` takes a PNG sprite or equal-frame horizontal strip plus `frames`. Shared limits: 8–512 px per frame, up to 32 frames. Preserve convention (`directx` for Unreal, otherwise the requested convention/default). Read `normal-maps.md` for modes and optional preparation; do not impose lossy format conversion. |
| "Animate from/to these frames" | Frame reference | The image is an animation boundary or motion anchor. | `first_frame`, `last_frame`, character south frame for animation prompt enhancement. MCP prefers `first_frame_url`/`last_frame_url`; inline base64 remains available. |
| "Match this terrain/tile" | Terrain/tile reference | Use Pro REST `lower_reference_image` or `upper_reference_image` to make the shared terrain match an existing tileset tile exactly; use `transition_reference_image` as a style reference. These are REST-only fields — MCP tileset tools take only `lower_base_tile_id`/`upper_base_tile_id`. For tile-variant style references, use `style_images` in MCP `create_tiles_pro` (prefer `{"image": "<URL or PixelLab reference>"}` entries over inline base64) / REST `create-tiles-pro` (also `style_images` on `create_1_direction_object`, `style_image_base64` on `create_8_direction_object`). See `references/tileset.md` for route behavior. |

## Endpoint Semantics

These are REST v2 field contracts; MCP `edit_image`/`inpaint_image`/`edit_animation`/`remove_background`/`animate_image`/`animate_image_pixminimax` cover the same edit/inpaint/frame-edit/cutout/animate roles directly (fields noted above or in their references) and need no managed asset — do not route supplied-image edits to *managed* MCP tools (`create_*_state`) just because MCP is configured; those regenerate a managed asset, not an in-place edit. PixMiniMax-specific frame and prompt rules live in `animation.md`. Only counter-intuitive or collision-prone fields are listed; where the field name plainly matches the role (`remove-background.image` = target, `resize.reference_image` = image to resize, `edit-image.image` = edit target), take it at face value.

- `create-character-v3`
  - `reference_image`: front-on, south-facing character to rotate into 8 directions (else generates from text); whichever way the source faces is treated as south. A three-quarter view offsets all direction labels by 45°, and there is no facing override; use a front-on frame or re-pose it before a paid call. `outline` and `detail` are ignored when it is set.
  - Inspect source bounds and carried props before rotation. If there is insufficient room, propose transparent padding in the approved plan without scaling or changing source pixels; respect fixed requested dimensions and verify every returned view for clipping. Padding changes canvas/cost and does not guarantee containment.
- `create-character-pro` (image role depends on `method`)
  - `method=create_with_style`: `reference_image` is a style reference.
  - `method=create_from_concept`: `concept_image` seeds the design; `reference_image` adds style guidance.
  - `method=rotate_character`: `reference_image` is the existing character to rotate.
- 4-direction character route
  - `directions`: per-direction REST references (provided used as-is, missing generated). MCP v3 also accepts additional views through `direction_images`; see `preset-skeleton-template-animation.md` for preservation, matching, body-plan, and import-cost rules.
- `portrait-character-pro`
  - `image` is the source to convert, not a style reference.
  - `direction=portrait_to_character`: source must be a bust portrait; output is a full-body sprite. Use `view` and `result_size` to control the sprite.
  - `direction=character_to_portrait`: source must be a full-body sprite; output is a bust portrait.
- `create-tiles-pro`
  - `style_images`: reference tiles. Style tiles define their drawn shape and dimensions. MCP records `tile_type` for the map grid (default `square_topdown`), so send the shape the tiles already have. REST ignores `tile_type` with `style_images`.
- `edit-images-v2`
  - `edit_images`: targets to edit.
  - `reference_image`: used only with `method=edit_with_reference`, never with `method=edit_with_text`. No mask input or layer output is documented.
- `image-to-pixelart` / `image-to-pixelart-pro` / `image-to-pixelart-pro-flash`
  - `image`: target to convert, not a style reference. Pro Flash also accepts MCP URL/base64/source-image-ID forms and saves its completed output in the gallery.
  - Base route sizes: input `image_size` up to 2048×2048, output `output_size` up to 512×512. `fixer` (MCP `faithful`) keeps the source rather than reinterpreting it — pair it with `init_image_strength` 100-300. Above roughly 300 the model stops transforming and hands back the source instead of pixel art, so do not raise it further to be "more faithful".
  - Treat "same size", "exact size", "exact resolution", and similar as a fixed output-size request; inspect the input dimensions when the size is implied.
  - No output size requested: use MCP `image_to_pixelart_pro` (20 generations at any source size; transparent source areas become white, so verify alpha and recover it before calling the result final) or REST `image-to-pixelart-pro`, which detect native pixel scale and choose the output automatically; REST publishes no separate generation price, so quote from the response. Pro Flash is documented as the same conversion at 6 generations per image and is an explicit alternative; its output quality has not been tested here.
  - Fixed size within `image-to-pixelart` `output_size` limits: use normal `image-to-pixelart`.
  - Fixed size outside those limits: warn that the Pro route cannot guarantee exact dimensions before spending credits; if the user proceeds, use Pro, verify dimensions, then ask before PixelLab `resize` or local resize/pad/crop.

For animation frame anchors (`first_frame`, `last_frame`) and idle-loop risk, see `animation.md`. Uploaded animations report `n_frames`; values above 1 mean the animation remains intact.

For explicit Pro Flash work, read `pro-flash.md`: an owned `source_image_id` or supplied south-facing first frame anchors character/object rotations; the pixel converter is a separate six-generation conversion route; `style_image` guides appearance, while `edit_image_pro_flash`/`inpaint_image_pro_flash` take a target image or MCP-owned source ID. The inpaint mask is a separate same-size black/white image, not a style reference.

MCP `inpaint_image` accepts a grayscale (`L`) PNG mask and converts it, but only pure 0/255 values have defined meaning; its dimensions must match the source exactly and it is never rescaled. Pro Flash additionally rejects gray/colored pixels and masks with no white; its context/reference rules are in `pro-flash.md`.

For exact-mask edits, MCP `inpaint_image` documents frozen pixels outside the mask; do not generalize this to other surfaces or assume every execution meets it. Choose a supported masked route, then compare dimensions, alpha and visible RGBA outside the mask and inspect whether the requested edit occurred inside it. Treat RGB differences under fully transparent pixels separately. Report failures without silently retrying or repairing. Exact local recoloring still needs the user's explicit non-PixelLab fallback approval under SKILL.md; “change only this” specifies preservation, not processing authority.

## Clarify When Ambiguous

Infer roles from explicit wording for low-risk setup. Before a credit-spending call, ask one short question when a file could serve more than one role and the choice would change the endpoint, field, or output — never guess between identity, style, concept, edit target, mask, palette, and frame:

- "Should this image define the exact subject/character, only the style, or just the color palette?"
- "Is this the image to edit, or a reference for what the edit should look like?"
- "For this character image, should PixelLab rotate this exact character, use it as a style guide, or treat it as concept art?"
- "For this UI image, should it guide the layout/concept, visual style, or only the color palette?"
- "For animation, is this the first frame, last frame, or a style/reference image?"
