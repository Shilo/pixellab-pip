# Style Reference Generation

Read this for MCP `create_image_pro`/`create_image_pro_from_style` style-image input, REST `generate-with-style-v2`, website/Aseprite "Create image from style reference (pro)", or any request where a supplied image should define visual style, pixel size, palette, rendering, or sheet layout without preserving the exact subject identity.

## REST `generate-with-style-v2` Size Handling

REST `POST /generate-with-style-v2` and MCP `create_image_pro_from_style` share the 1–4 style-image workflow and square output behavior; above a 170px canvas MCP returns one candidate and accepts exactly one style image. REST additionally exposes the exact OpenAPI schema and deprecated `image_size` property. For REST `POST /generate-with-style-v2`, do not send `image_size`. The current schema retains it only as an optional deprecated property marked as removed; it is not a supported output-size control. The endpoint always derives a square output from the supplied style images:

- Inspect all style images and use the largest dimension across them as the effective output size, bounded to `16`–`512` pixels.
- Non-square style images are centered on the square output canvas. Do not scale, stretch, crop, or redraw them to choose a different output size.
- If the desired asset occupies a non-square region inside the square output, state that usable region in the prompt and require the remaining area to stay transparent.
- If the user asks for an output size that differs from the style images, this endpoint cannot honor an independent size; preserve the supplied references and choose a route with an explicit size control, or ask for replacement references at the desired scale.

For `generate-image-v2` / MCP `create_image_pro` style inputs, do not apply the 1024px downscale rule published for `reference_images` entries. The `style_image` / `style_image_base64` input has no published size cap; it passes through at its own size and, when smaller than the output, is only centered on a transparent square of the output's longer side. Prefer a style reference at least as large as the desired output.

For website/Aseprite workflows, or a local preparation task that explicitly requires a square style image, pad a copy of each non-square reference to its native largest dimension with transparent pixels and keep the original pixels centered. This local preparation rule does not create a REST `image_size` field.

## Reference Count And Batch Size

Do not maximize the number of generated subjects by enlarging the canvas. For style fidelity, preserve the style reference's scale first.

For `generate-with-style-v2` and `create_image_pro_from_style`, output count follows the refreshed `generate-image-v2` ladder through `170px`; `171–512px` returns one image. See [Create Image Pro](create-image-pro.md#native-size-multi-output-batches) for the current size-to-count bands. The output size is still derived from the style images.

When the style reference's target size yields one image, generate one output asset, or one requested sheet/atlas, per request unless the user explicitly accepts a packed multi-asset atlas. A packed atlas competes with scale, layout, and style fidelity.

## Prompting

The prompt should preserve observed style facts from the reference without introducing conflicting generic style labels. Inspect the style image before writing the prompt and describe what is visible: subject proportions or form factor, pose/view when relevant, silhouette shape, bounds inside each cell or canvas region, palette, outline treatment, texture/material cues, and shading.

For sheet references, include exact structural facts: canvas footprint, cell size, row/column meaning, subject bounds inside each cell, perspective, and transparent padding.

Never add inferred style labels such as `chibi`, `super-deformed`, `RPG Maker`, `front-facing`, `large readable sprite`, or `panel` just because the image is small pixel art. Use those words only when the user says them or the reference visibly supports them. If the reference shows realistic or elongated proportions in a tiny sprite, say that instead.

State when the supplied image is only a style/layout reference and not a subject/identity reference. If the user says not to recreate the reference subject, include a concise negative subject constraint in `description`.

For managed character or eight-direction object style reuse, MCP `create_character(mode="pro", style_character_id=...)` / REST `create-character-pro.style_character_id` and MCP `create_8_direction_object(style_object_id=...)` / REST `create-8-direction-object.style_object_id` can reuse a completed four- or eight-direction character or eight-direction object as the style source. The requested output size must fit the visible reference sprite. MCP character style-ID mode cannot be combined with a rotation reference. REST supports the style ID with `create_with_style` or `create_from_concept`, and its south sprite is the center reference unless `reference_image` is supplied. Object style-ID mode uses the styled object's south view unless an explicit reference/style image overrides it.

## Verification

After generation, verify:

- Style-based output dimensions equal the square size deduced from the style images, not a separately requested `image_size`.
- Transparency was preserved in unused padded areas.
- Visible content remains at the reference-relative footprint and scale.
- For sheet outputs, rows, columns, and cell occupancy match the requested structure.
- Requested palette, outline, detail, and shading visibly match the reference; accepted options alone
  do not prove adherence.
- The generated subject does not copy a style-only reference subject when the user prohibited it.

## Hard projection or orientation requirements

When a view or facing direction is a hard requirement, preserve the user's subject and category.
Use the shortest useful description that names the requested subject and required view or
orientation; do not substitute a familiar category or add unrequested details.

If text-only output misses the requirement, use a neutral guide that visibly demonstrates the
required view, facing cue, and framing. With MCP, pass it as `style_image_url` or
`style_image_base64`; with REST, use `generate-image-v2` for a `style_image` or
`generate-with-style-v2` for `style_images`. A guide can preserve the structural cue while
pulling output toward its own geometry, so do not use a distinctive generated asset as a guide
when novel geometry matters.

Verify the hard requirement before judging style: requested subject/category; requested
view/orientation and its defining cues (for example, a building's front facade and entrance on the
requested side); one whole centered asset with expected size/transparency; no clear text or
watermark; and no unwanted copy of a style-only reference. Change route after a structural failure
instead of repeatedly adding prompt exclusions.

Keep guides role-specific when their visual cues could bias a different asset class. Do not reuse an
architecture-specific building guide for characters; use a character-appropriate guide when a
character's view or pose needs anchoring.

### High-oblique Tibia-style item perspectives

For a steep, side-turned inventory camera, prefer MCP `create_image_pro` with an
accepted sprite that already has the desired composition in `style_image_base64`.
Add two native-size square style references for palette, outline, detail, and
shading context. Keep the request at the target size with `no_background: true`,
and describe the plane relationship directly: a dominant tall near-facing plane,
a narrow side plane receding down-right, a thin upper/lid edge, and the front
detail on the near plane. Exclude top-down, bird's-eye, visible-top,
conventional three-quarter, isometric, and front-only interpretations.

Treat descriptive `reference_images` roles as contextual guidance, not a hard
camera lock. If the camera must be preserved exactly, use `edit_image` with the
geometry source and a separate appearance reference. Review every returned
alternative because Pro can still mix projections. See the [Tibia high-oblique
research spike](../../../docs/pixellab/pixellab-tibia-high-oblique-perspective-mvp-research-spike.md)
for the experiment matrix and universal MVP prompt.
