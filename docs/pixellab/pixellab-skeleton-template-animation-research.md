# PixelLab Skeleton And Template Animation Research

Generated: 2026-06-30.

> **2026-12-21 contract update:** managed template clips now default to `mode="skeleton-v3"`; REST removed `template` from the mode enum and marks `text_guidance_scale`, `outline`, `shading`, and `detail` as legacy ignored, while MCP still lists `template` and marks `ai_freedom` as legacy ignored. Template clips cost 2–4 generations per direction by clip length. The dated observations and examples below remain historical; use the [preset workflow](../../skills/pixellab-pip/references/preset-skeleton-template-animation.md) and [cost routing](../../skills/pixellab-pip/references/cost-routing.md) for current routing.

Scope: developer-facing research on PixelLab preset skeleton/template character animations and the REST-first auto-rig/keypoint pipeline for estimating, exporting, and animating skeleton data. This document focuses on observed website behavior, public REST v2/MCP equivalents, and the Aseprite extension's local skeleton/template evidence. It does not cover a full custom skeleton authoring UI beyond the current estimate/export/animate surfaces.

## 2026-10-03 Contract Addendum

The 2026-10-03 docs refresh confirms Skeleton v3 as a distinct route: REST `POST /animate-with-skeleton-v3` matches MCP `animate_with_skeleton_v3`, and managed character animation adds `mode="skeleton-v3"`. The beta accepts 3–15 per-frame keypoint sets from a reference image up to 256×256; the refreshed REST/MCP descriptions no longer state a Tier 1 gate. The release also lists Character Creator, Aseprite, and Pixelorama as product surfaces for Skeleton v3. This is newer than the legacy `/animate-with-skeleton` workflow documented below; the earlier text-animation recommendation and three-pose limits apply only to those older routes. For the current v3 contract, workflow comparisons, pros/cons, and video transcript findings, see the [Skeleton v3 research spike](pixellab-skeleton-v3-research-spike.md). The research and visual observations below remain dated findings; this update did not run paid generation tests.

## 2026-10-05 Contract Addendum

The managed character animation schema now documents `mode="pixminimax"` on REST `/animate-character` and `/characters/animations`, with MCP `animate_character` exposing the same mode. It accepts 4–40 frames in multiples of four; the shared schema defaults to 8. REST still exposes `mode="pro"` at 10/15/25 generations per direction by output size, which the current MCP mode list does not. Managed v3 and PixMiniMax both accept optional custom start/end frames and `keep_first_frame`; PixMiniMax also accepts `subject_description` and `initial_pose`. REST prompt enhancement remains v3-only. These are contract updates only; no managed PixMiniMax jobs were run.

## 2026-10-08 Contract Addendum

Routing note: the preferences in this dated addendum are historical. Current [character routing](../../skills/pixellab-pip/SKILL.md) uses Pro Flash for text-only quadrupeds and matching v3 for suitable supplied sprites, with approved Pro available when it fits; Standard is excluded from automatic character routing even on a budget.

The refreshed MCP guide lists text-only quadrupeds for standard and Pro character creation, while v3 without a reference image is humanoid-only. Pip defaults quadruped creation to v3 with a supplied reference; text-only Pro is an opt-in after the user accepts its size-based cost. Since 2026-10-25 the MCP guide also recommends `create_character_pro_flash(template_id=...)` for a text-only quadruped (6 generations at 64px), which Pip offers as a second opt-in. V3 reference creation supports quadrupeds with matching `body_type`/`template` and 4 or 8 directions. REST v3 accepts a matching `template_id` for quadruped references. MCP `direction_images` preserves supplied views on the same canvas as the south-facing reference. When the south-facing reference and `direction_images` cover every requested direction, PixelLab imports the supplied views for 0.25 generation total. REST managed Pro animation now costs 10/15/25 generations per direction by image size. These are public-contract changes only; no character or animation jobs were run.

## 2026-10-15 Contract Addendum

The 2026-10-05 refreshed REST docs and MCP guide then retained template mode's nominal cost of 1 generation per direction, while clarifying that canvases over about 100px were billed per rendering batch (superseded by the 2026-12-21 update above). REST `/animate-character` documents up to 3 batches at 128px, 5 at 180px, and one per clip frame at 256px; MCP says the receipt gives the batch ceiling. MCP managed `animate_character` v3 also documents `width × height × frame_count ≤ 8 × 256 × 256` (at most 8 frames on a 256px canvas; 16 frames fit up to about 180px). The REST managed-animation schema does not publish this pixel budget. These are public-contract changes only; no animation jobs were run.

## 2026-10-29 UTC Contract Addendum

The public MCP guide now gives all 49 humanoid template ids with exact frame counts and examples of rejected invented ids; the unchanged id set matches the existing humanoid catalog. The [operational template reference](../../skills/pixellab-pip/references/preset-skeleton-template-animation.md#preset-animation-ids) owns the frame table and motion-name mappings. Template mode has no frame-count override; managed Skeleton v3 uses that same pose count for its frame-based price. MCP `create_character` explicitly has no seed, and its `direction_images` description permits a JSON-encoded string when the client cannot send an object. Quadruped option lists below remain dated website findings. No paid tests were run.

## 2026-11-02 UTC Custom Motion Addendum

Managed Skeleton v3 now supports custom humanoid motion (3–15 frames), alongside the presets described below. MCP `animate_character` uses free instruction discovery then caller-authored `poses`, optional per-frame `scale`, or a documented `move`. REST `/animate-character` and `/characters/animations` share a schema with none of those fields: the server writes one 3D motion from `action_description`, reused by later directions in the same group. The outer schema now permits 3 frames, but other modes retain their own even/multiple-of-four restrictions. Pip defaults an explicit Skeleton v3 request on a managed humanoid to custom motion; ordinary animation remains PixMiniMax when constraints fit. This is routing policy, not a quality ranking. See [the canonical operational reference](../../skills/pixellab-pip/references/preset-skeleton-template-animation.md#skeleton-v3-custom-motion-managed); older website and template findings below remain dated evidence.

## 2026-11-06 UTC Move List Clarification

The current MCP `animate_character` description separately lists `move` values for dog, cat, horse, bear, and lion templates. Use the tool's body-specific allowlist and controls for those quadruped moves; `poses` and `scale` remain the humanoid authoring path. REST's managed schema still accepts action text rather than MCP's `poses`, `scale`, or `move`. This updates the current public route summary without changing the dated website/template evidence below.

## Executive Summary

PixelLab has two broad animation categories with four related but distinct workflows:

| Concept | Meaning | Best supported automation surface |
| --- | --- | --- |
| Managed template animation | Animate an existing managed character by applying a named preset motion template such as `walk-8-frames`, `idle`, or `bark`. The output frames are generated per character and per direction. | MCP `animate_character`; REST v2 `POST /characters/animations` or `POST /animate-character`. |
| Managed Skeleton v3 | Animate a humanoid from one shared custom motion, use a documented MCP move for a supported quadruped template, or apply a requested named preset through Skeleton v3. | MCP `animate_character(mode="skeleton-v3")` discovers instructions then takes humanoid written poses or a tool-described move; REST generates the motion from action text. Add `template_animation_id` only for a preset. |
| Raw Skeleton v3 | Generate 3–15 frames from a reference image and per-frame keypoints. | MCP `animate_with_skeleton_v3`; REST v2 `POST /animate-with-skeleton-v3`. |
| Legacy raw skeleton animation | Generate an animation from the older three-frame payload, with optional init/inpaint/mask images and camera settings. | REST v2 `POST /animate-with-skeleton` when that exact legacy contract is required. |

The built-in website Add Animation buttons for a created character are managed template animations, not a public "download pre-generated walk sprites" feature. The selected template animation id is used as a motion guide, while the character's existing rotation image is used as the identity/style/first-frame anchor.

At the time this research was generated (2026-06-30), PixelLab documentation recommended **Animate with text (new)** — REST `POST /v2/animate-with-text-v3` — over the then-documented managed template and legacy raw-skeleton routes. That recommendation does not compare the current Skeleton v3 model; see the 2026-09-25 addendum and the linked current research spike above.

For the website example:

```text
Template: dog
Selected option: Walk (8 frames)
Template animation id: walk-8-frames
Character size: 92x92
Directions: 4 cardinal directions in the observed UI
```

The closest supported programmatic equivalent is:

```text
MCP:  animate_character(character_id, template_animation_id="walk-8-frames", mode="template")
REST: POST /v2/characters/animations with mode="template" and template_animation_id="walk-8-frames"
```

## Evidence Sources

Official/public sources checked:

- `https://api.pixellab.ai/v2/llms.txt`
- `https://api.pixellab.ai/v2/openapi.json`
- `https://api.pixellab.ai/mcp/docs`
- `https://www.pixellab.ai/docs/tools/animate-with-text-new`
- `https://www.pixellab.ai/docs/tools/animate-with-text-pro`
- `https://www.pixellab.ai/docs/tools/animate-with-skeleton`
- `https://www.pixellab.ai/docs/tools/create-animations-automatic`

First-party UI/editor observations:

- Website Add Animation UI, observed 2026-06-30.
- Installed Aseprite extension UI labels and behavior, observed 2026-06-30.

Per the docs publication rules, local extension sources are used only as uncited terminology and behavior evidence. This document intentionally avoids local file paths, source filenames, source snippets, credentials, and automation instructions for undocumented first-party routes.

## Website Add Animation Behavior

The website Add Animation page is a client-rendered first-party flow. Observation of that flow shows the important behavior:

1. The page fetches the managed character using the signed-in website session.
2. The loaded character object includes `template_id`, `rotation_urls`, `size`, `view`, `style_settings`, `bone_scaling`, `guidance`, `ai_freedom`, and existing `animations`.
3. Built-in animation options are selected from a template-specific list keyed by the character template id.
4. When a built-in option is submitted, the website uses an undocumented first-party background job route.
5. The website polls that first-party job until frames are ready.

The first-party website request is not the recommended automation contract. Treat this as observed first-party behavior only: it wraps a nested generation request that includes the managed character id, the selected `template_animation_id`, template-family information, the selected animation id, and the existing direction frame as an identity/style/first-frame anchor.

Important interpretation:

- `template_id` identifies the character/motion family, such as `dog`, `cat`, `horse`, `lion`, `bear`, or `mannequin`.
- `template_animation_id` identifies the preset motion, such as `walk-8-frames`.
- `extra_frozen_first_frame` and calibration image anchor the generated output to the existing character direction.
- The returned animation is generated output. The preset is not merely a static pre-rendered spritesheet being copied into the user's account.

### Managed Template Rendering Artifacts

A 2026-06-30 live humanoid horse `walking-8-frames` north test showed an important behavior boundary: the preset moved arms and legs according to the humanoid walk, but the generated frames gained consistently heavy dark leg shadows and a rigid, upright gait. Frame inspection showed the dark-pixel share stayed high across all eight frames, which indicates a persistent generation/style interpretation rather than a single bad frame.

The practical model is skeleton-guided frame generation, not a clean composite of prebuilt limb sprites over an unchanged character. PixelLab uses the managed character, stored body/template family, selected `template_animation_id`, direction frame, and style settings to generate new frames. Because the frames are generated, template mode can re-interpret shading, contrast, joint detail, and body stiffness even when the skeleton motion itself is correct.

Public template-mode tuning is limited to generation controls such as `action_description`, `text_guidance_scale`, `outline`, `shading`, `detail`, `color_image`, `force_colors`, `seed`, and explicit `directions`. These can help with style artifacts such as excessive shadows or palette drift, but they are soft controls rather than deterministic animation-rig parameters.

No public managed-template field currently exposes direct 3D depth maps, per-bone easing, stride curves, secondary motion, limb IK, shadow-strength controls, editable keyframes, or `bone_scaling` as an animation-generation input. When the gait itself is too robotic, use managed v3/pro custom animation or raw skeleton/Aseprite keypoint authoring rather than expecting `walking-8-frames` to be a full rig editor.

### Humanoid Horse Walk Template Batch Study

A focused 2026-06-30 batch tested the humanoid/mannequin `walking-8-frames` template on a horse-headed bipedal character. The test character was an upright humanoid horse with a horse head, arms, legs, and a relaxed idle stance. The character was intentionally treated as a humanoid/mannequin body plan rather than a quadruped horse, because the sprite walks on two feet and has arms.

The source setup used a single south/down-facing idle frame as the visual reference for managed character creation. The managed character was created with a mannequin/humanoid template family, low top-down RPG view, transparent background, and 92x92 output size. The animation tests then used the same managed character and the same south direction unless noted otherwise.

The purpose of the batch was not to find a final production animation. It was to isolate which public inputs affected three observed failure modes:

- Direction/head instability: some generated frames turned the head or upper body toward the back-facing/north pose even though the requested direction was south.
- Shading artifacts: the legs received hard, dark shadow bands that looked unnatural for the character style.
- Motion quality: arms and legs moved consistently, but the gait remained rigid and robotic, with limited organic weight transfer.

Manifest-style trial summary:

| Row | Route | Mode | Template id | Direction | Seed | Action text | Style fields | Returned frames | Observed result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | MCP `animate_character` after REST managed character creation | `template` | `walking-8-frames` | `south` | Not set | None | None | 8 | Severe direction/head flip in the final frames; some frames showed a back-facing head/body interpretation despite the south request. |
| 1 | REST `POST /v2/characters/animations` | `template` | `walking-8-frames` | `south` | Fixed seed | None | None | 8 | Head stayed south/front-facing. Motion remained stiff and leg shading remained high-contrast. This suggests the row 0 flip was generation variance rather than a wrong direction request. |
| 2 | REST `POST /v2/characters/animations` | `template` | `walking-8-frames` | `south` | Same fixed seed | None | `shading="flat shading"` | 8 | Head/back flip returned in some frames. Hard leg shadows were not reliably fixed. For this character, `shading="flat shading"` by itself was not a stable correction. |
| 3 | REST `POST /v2/characters/animations` | `template` | `walking-8-frames` | `south` | Same fixed seed | Direction-lock wording only | None | 8 | Head stayed south/front-facing. Arm and leg cycling remained consistent but still rigid. |
| 4 | REST `POST /v2/characters/animations` | `template` | `walking-8-frames` | `south` | Same fixed seed | Direction-lock wording plus shadow/naturalness wording | None | 8 | Similar to row 3. The additional wording about shoulder sway, weight shift, flat colors, and avoiding heavy shadows did not materially improve gait quality. |
| 5 | REST `POST /v2/characters/animations` | `v3` | None | `south` | Same fixed seed | Custom natural walk wording | `frame_count=8` | 9 | Head stayed stable and dark pixels were lower, but output returned nine images and the pose read more like arms-spread stepping than a clean walk. |

The exact user-facing visual description used when creating the managed character was:

```text
a horse-headed humanoid character standing in a relaxed idle pose, bipedal upright body, RPG pixel art, transparent background
```

Rows 0, 1, and 2 did not provide animation action text. They relied on the template id and the managed character's stored description/settings. Rows 3 and 4 tested whether template mode would follow additional action text while still using the preset motion. Row 5 tested non-template v3 custom animation as a control.

Row 3 action text:

```text
A front-facing south/down-facing walking cycle. Keep the horse head, face, chest, and belly facing the camera in every frame; do not turn around or show the back of the head. Natural relaxed arm swing and subtle weight shift.
```

Row 4 action text:

```text
A front-facing south/down-facing walking cycle. Keep the horse head, face, chest, and belly facing the camera in every frame; do not turn around or show the back of the head. Natural relaxed arm swing, subtle shoulder sway, and gentle weight shift. Keep flat colors and avoid heavy dark leg shadows.
```

Row 5 v3 control action text:

```text
A front-facing south/down-facing natural relaxed walk cycle. The horse head, face, chest, and belly stay facing the camera every frame. Subtle shoulder sway, gentle weight shift, relaxed arm swing, soft flat colors, no heavy dark leg shadows.
```

Quantitative inspection supported the visual reading. The original MCP-default output had a high opaque-pixel count and a high dark-pixel share. Template rows 1-4 had similar dimensions and frame counts, but rows 3 and 4 were the most stable for head direction. The `flat shading` row did not reduce dark-pixel share reliably and reintroduced orientation instability. The v3 row reduced the average dark-pixel share but did not preserve the requested eight-frame count and did not produce a better walk cycle.

Interpretation:

- Explicit `directions=["south"]` is necessary but not sufficient. The template renderer can still reinterpret individual frames if the prompt and random seed allow direction ambiguity.
- A fixed seed can remove a bad stochastic head flip in one run, but it should not be treated as a universal quality fix.
- Direction-lock `action_description` is the strongest observed mitigation for head flipping in south-facing humanoid template walks.
- Additional action wording about subtle shoulder sway, weight shift, and natural motion did not materially change the preset gait. The built-in template appears to dominate limb timing and body mechanics.
- `shading="flat shading"` is a soft style control, not a deterministic shadow-removal control. It may be appropriate to try when hard shadows are unacceptable, but this batch showed it can interact with generation variance and destabilize orientation.
- Preset template mode is useful for cheap, consistent arm/leg cycling and quick managed-character motion. It should not be presented as a reliable route for natural locomotion on characters where organic weight transfer, nuanced easing, or authored acting quality matters.

Recommended routing consequence:

- If the user asks for a cheap/simple managed walk, use template mode and include explicit direction-lock text when the character is front-facing or direction-sensitive.
- If the user asks for a natural, polished, or less robotic walk, warn that preset template mode is likely insufficient. Prefer raw animation routes such as `animate-with-text-*`, pro/custom managed animation when appropriate, or a custom Skeleton v3 keypoint workflow.
- If the user specifically wants pose ownership or editable choreography, estimate or author keypoints, build a complete 3–15-frame sequence, then use MCP `animate_with_skeleton_v3` or REST `animate-with-skeleton-v3`. Use legacy `animate-with-skeleton` only when its exact three-frame payload or optional controls are required.
- Do not assume that adding naturalness language to a preset template will meaningfully alter the preset's gait mechanics. Treat it mainly as a style/orientation hint.

### Public API Boundary

The website and Aseprite extension expose useful evidence about PixelLab product behavior, but their private request shapes, session behavior, and editor operation channels are not public automation contracts. Use them only as terminology and behavior evidence. Programmatic integrations should use official REST v2 routes or MCP tools unless PixelLab publishes a first-party route in public docs.

## Public REST v2 Managed Character Animation

Current OpenAPI documents two managed character animation paths:

| Endpoint | Notes |
| --- | --- |
| `POST /v2/characters/animations` | Current documented managed character animation endpoint. The shared schema describes `template`, `skeleton-v3`, `v3`, `pixminimax`, and `pro` modes. |
| `POST /v2/animate-character` | Also documented with the same request schema. Older descriptive text remains here, but the schema is current. |

Both use `CreateCharacterAnimationRequest`.

Key request fields:

| Field | Role |
| --- | --- |
| `character_id` | Existing managed character id. Required. |
| `mode` | `template`, `skeleton-v3`, `v3`, `pixminimax`, or `pro`. Auto-detected as `template` when `template_animation_id` is provided; otherwise `v3`. |
| `template_animation_id` | Preset skeleton/template animation id. Required for template mode. |
| `action_description` | Required for custom `v3`, `pixminimax`, or `pro`; optional customization/description in template mode. |
| `animation_name` | Name stored for this animation; defaults from action when omitted. |
| `directions` | Directions to animate. Template mode defaults to all available character directions. Custom mode defaults to south only. |
| `frame_count` | v3 mode: even 4–16; PixMiniMax: multiple of 4 from 4–40; default 8. Ignored by template, Skeleton v3, and pro. |
| `outline`, `shading`, `detail` | Template-mode style overrides. Defaults to character settings. |
| `text_guidance_scale` | Template-mode prompt following strength. |
| `custom_start_frame`, `end_frame` | Optional in v3 and PixMiniMax; require exactly one direction, end dimensions must match the start, and neither is compatible with template or pro. |
| `keep_first_frame` | v3 and PixMiniMax only, default `true`; set false to store exactly `frame_count` generated frames. Not compatible with template or pro. |
| `subject_description`, `initial_pose` | PixMiniMax only; each REST string is 1–300 characters. |
| `enhance_prompt` | Only valid for `mode="v3"`; not for template, PixMiniMax, or pro. |

Secondary request fields include `description`, `color_image`, `force_colors`, `isometric`, and `seed`. These can matter for exact API integrations, especially when trying to reduce template-mode style drift, but they should not be confused with the primary preset contract: `character_id`, `mode="template"`, `template_animation_id`, and explicit `directions`.

Response:

```json
{
  "background_job_ids": ["job id per direction"],
  "directions": ["south", "east"],
  "status": "processing"
}
```

`CreateCharacterAnimationResponse` can also include `enhanced_prompt` and `enhance_usage`, but only when `enhance_prompt=true` is used in `mode="v3"`. Prompt enhancement is not valid for template/pro mode.

Poll with:

```text
GET /v2/background-jobs/{job_id}
```

Related managed character lifecycle routes:

```text
POST /v2/characters/animations
POST /v2/animate-character
GET /v2/background-jobs/{job_id}
GET /v2/characters
GET /v2/characters/{character_id}
GET /v2/characters/{character_id}/zip
PATCH /v2/characters/{character_id}/tags
DELETE /v2/characters/{character_id}
```

At the time of this spike, template-mode cost was documented as lower than custom/pro in both REST descriptions and MCP docs: nominally one generation per direction with additional batch charges on canvases over about 100px. Since 2026-12-21 template clips default to `skeleton-v3` at 2–4 generations per direction by clip length (3 frames = 2, 4–14 = 3, 15 = 4); see [cost routing](../../skills/pixellab-pip/references/cost-routing.md) and returned usage.

### REST Example: Dog Walk 8 Frames

```bash
curl -X POST "https://api.pixellab.ai/v2/characters/animations" \
  -H "Authorization: Bearer $PIXELLAB_SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "character_id": "ab3dd5a1-a78e-46d2-b297-112d05cb3aaf",
    "mode": "template",
    "template_animation_id": "walk-8-frames",
    "animation_name": "walk",
    "directions": ["south", "east", "north", "west"]
  }'
```

For an 8-direction character:

```json
[
  "south",
  "south-east",
  "east",
  "north-east",
  "north",
  "north-west",
  "west",
  "south-west"
]
```

## MCP Managed Character Animation

The MCP docs describe managed asset workflows as the preferred agent surface when MCP tools are visible:

```python
create_character(description="wizard", n_directions=8)
animate_character(character_id, "walk")
animate_character(character_id, "idle")
```

Relevant tools:

| MCP tool | Role |
| --- | --- |
| `create_character` | Creates managed humanoid or quadruped characters. |
| `animate_character` | Queues managed character animation jobs. |
| `get_character` | Polls/reads character status, rotation URLs, animations, and download link. |
| `delete_animation` | Deletes character animations by type/direction. |
| `get_balance` | Checks available account balance/credits. |

`animate_character` parameters documented in MCP:

| Parameter | Notes |
| --- | --- |
| `character_id` | Existing character id. |
| `template_animation_id` | Preset animation id such as `walk-8-frames`; optional for custom mode. |
| `action_description` | Custom motion text; optional in template mode. |
| `animation_name` | Stored name. |
| `directions` | Requested directions. |
| `mode` | `template`, `skeleton-v3`, `v3`, or `pixminimax`; the current MCP schema does not expose `pro`. |
| `frame_count` | Default 8; v3 uses even 4–16, PixMiniMax uses multiples of four from 4–40. |
| `custom_start_frame_*`, `end_frame_*` | Optional v3/PixMiniMax anchors; custom start is capped at 256×256. Prefer URL forms for large images. Require one direction; end frame dimensions must match the start. |
| `keep_first_frame` | v3 or PixMiniMax only; defaults to true. |
| `subject_description`, `initial_pose` | PixMiniMax-only captions; REST accepts 1–300 characters per field. Omit to infer from the character image. |

Recommended MCP flow for preset skeleton/template animations:

1. Use `get_character(character_id)` to confirm template id, directions, size, and current animations.
2. Pick a template animation id compatible with the character template/body type.
3. Use `animate_character` with `template_animation_id` and explicit `directions`.
4. Poll with `get_character` until the new animation appears, or use any returned job ids if the client exposes them.
5. Download the character ZIP or frame URLs from the managed character details.

## MCP vs REST Feature-Richness

For managed preset template animations, MCP and REST v2 expose essentially the same core capability:

| Requirement | MCP | REST v2 |
| --- | --- | --- |
| Create managed characters | Yes, simpler agent-facing schema. | Yes, fuller exact schemas across multiple endpoints. |
| Animate existing character with preset id | Yes, `animate_character`. | Yes, `POST /characters/animations` / `POST /animate-character`. |
| Select directions | Yes. | Yes. |
| Select mode `template` / `skeleton-v3` / `v3` / `pixminimax` | Yes when the connected tool schema exposes the mode; refresh a stale connection if it does not. | Yes in OpenAPI schema, plus REST-only `pro`. |
| Exact schema introspection | Limited to MCP tool schema/docs visible in client. | Strong, via OpenAPI. |
| Managed polling/download helpers | Strong, through `get_character`. | Available via background jobs and character endpoints. |
| Raw Skeleton v3 keypoints | MCP `animate_with_skeleton_v3` accepts caller-supplied per-frame keypoints; it now has `estimate_skeleton`/`estimate_custom_skeleton` estimators. | `POST /animate-with-skeleton-v3` accepts the matching raw v3 sequence; `POST /estimate-skeleton` and `POST /estimate-custom-skeleton` estimate one pose or a custom rig. |
| Legacy raw skeleton payload | No equivalent MCP tool. | `POST /animate-with-skeleton` remains REST-only for its older three-frame payload and optional controls. |

Recommendation:

- For agents with visible PixelLab MCP tools, use MCP first for managed preset character animations because it is the intended managed-agent workflow and handles IDs, polling, and character resources naturally.
- Use raw `animate_with_skeleton_v3` through MCP when visible; use REST v2 when MCP is unavailable or exact request-schema control is needed. The legacy `/animate-with-skeleton` is only for its exact three-frame payload or optional legacy controls.
- Do not call undocumented website/editor operation routes from automation unless PixelLab publishes them in REST v2 or MCP docs later.

## Aseprite Extension Findings

The installed Aseprite extension contains both private editor workflows and useful local evidence about skeleton/template concepts.

Observed extension capabilities:

| Capability | Role |
| --- | --- |
| Template animation flow | Local editor workflow for applying a named skeleton/template motion to a reference frame. |
| Local template catalog | Editor-side catalog of classic/realistic body templates, display names, and frame counts. |
| New skeleton animation flow | Editor workflow for generating frames from authored or estimated skeleton keypoints. |
| Older pose animation flow | Editor workflow for template skeleton setup, animation-to-animation skeleton setup, and pose-guided generation. |
| Skeleton setup dialog | UI for template skeleton insertion, rescaling, export, and animation-to-animation tabs. |
| Skeleton export | Exports normalized pose/skeleton keypoint JSON for API use. |
| Pose editing | Estimates, stores, overlays, and edits skeleton keypoints inside Aseprite. |

### Aseprite Skeleton Feature Parity

The Aseprite extension exposes a richer interactive skeleton editor than MCP or public REST because it combines PixelLab calls with local Aseprite state. The important split is:

| Aseprite feature | What the extension does | Public MCP equivalent | Public REST v2 equivalent | Automation guidance |
| --- | --- | --- | --- | --- |
| Estimate skeleton | Sends one or more sprite frames through the editor's private estimation channel, receives normalized keypoints, maps them back onto the canvas, repairs duplicates, and writes them into local pose data. | `estimate_skeleton` (added 2026-11-25; not present when this research was written). | `POST /v2/estimate-skeleton` returns `keypoints` for an image. | Use MCP or REST for programmatic estimation. Use Aseprite only when the user wants interactive overlay/editing in the editor. |
| Edit skeleton | Toggles an Aseprite editing mode over a local pose layer, lets the user move keypoints, redraws the skeleton overlay, and persists points in cel/layer properties. | None. | No edit endpoint; editing is client-side manipulation of `Point[]`/keypoint JSON before another call. | Implement local JSON/keypoint editing in our tooling if needed; do not call extension internals. |
| Replace/insert template skeleton | Loads a local skeleton reference and inserts it into the current Aseprite frame. | Managed template animations exist via `animate_character`; raw v3 animation accepts caller keypoints but does not insert an Aseprite rig into an asset. | No public catalog endpoint for these local Aseprite skeletons. Map edited poses to the v3 18-joint schema for raw animation; the legacy route remains for its exact payload. | Treat local references as editor assets/research, not public template ids. |
| Export skeleton for API | Exports selected/all frame keypoints as normalized JSON shaped as `{ "pose_keypoints": [[...], ...] }`. | `animate_with_skeleton_v3` accepts raw per-frame keypoints, but exported labels/frames may need mapping to its current schema. | Skeleton v3 uses `first_frame_keypoints` plus 3–15 full `keypoints` poses; legacy `animate-with-skeleton` expects exactly 3 nested arrays under `skeleton_keypoints`. `create-image-bitforge` accepts a single keypoint array. | Map/export pose data to the selected public schema; do not assume the editor JSON and API payload are interchangeable. |
| Template animation for an Aseprite character | Applies a local template animation catalog to a sprite/template name through a private editor generation route. | Managed `animate_character` uses public managed character ids and `template_animation_id`, not Aseprite `template_name` values. Skeleton v3 mode is available when exposed by the connected schema. | No public endpoint for Aseprite's local template-name catalog. Use managed character animation for a PixelLab managed character; use raw Skeleton v3 only when the caller has a full keypoint sequence. | Treat as a separate private Aseprite flow. Do not map its local `template_name` values to public `template_id` or MCP `body_type`. |
| Animate with skeleton (new) | Builds keypoint arrays per frame, derives depth from bundled 3D reference skeletons, builds inpainting/freeze masks, injects a reference image, then uses a private editor generation route. | MCP `animate_with_skeleton_v3` accepts raw per-frame keypoints. | REST `POST /v2/animate-with-skeleton-v3` accepts the same 3–15-frame sequence; legacy `POST /v2/animate-with-skeleton` remains for the older three-frame payload and its optional controls. | Use v3 for a full authored sequence. Local Aseprite mask/depth preparation is extra editor logic and is not implied by the raw API contract. |
| Re-pose (skeleton) | Uses a reference frame skeleton and a target frame skeleton with pose/reference/init/inpainting images, then uses a private editor generation route. | `create_character_state` can make a managed character state, but it is not raw keypoint reposing. `animate_with_skeleton_v3` can approximate it when a complete 3–15-frame sequence can be authored. | No direct public `re-pose` endpoint documented. Approximate with Skeleton v3 when its pose sequence fits, the legacy route when its exact three-frame contract fits, or `edit-animation-v2`, image edit, or managed state depending on the output. | Treat exact Aseprite re-pose as editor-only unless PixelLab publishes a public route. |
| Pose-guided style generation | Sends pose keypoints with a style/image request. | None documented. | `create-image-bitforge` has `skeleton_keypoints` and `skeleton_guidance_scale`; some image/edit routes have init/reference controls. | Use public skeleton-guided image generation only where OpenAPI exposes keypoint fields. |
| Local skeleton preview/3D controls | Projects bundled 3D skeletons into 2D, supports direction/tilt controls, and previews overlays. | None. | None as a hosted endpoint. | Local/editor functionality only. |

Current public MCP exposes raw `animate_with_skeleton_v3`, `estimate_skeleton`, `estimate_custom_skeleton`, and managed `animate_character` Skeleton v3 mode, but not the legacy `animate_with_skeleton` endpoint, `edit_skeleton`, `export_skeleton`, or local skeleton-template insertion tools. It also exposes managed character workflows that store skeleton/template metadata: `create_character`, `create_character_state`, `get_character`, and `delete_animation`.

Current public REST v2 exposes these skeleton-related primitives:

| REST route/schema | Public role |
| --- | --- |
| `POST /v2/estimate-skeleton` | Estimate keypoints from an image. OpenAPI response is `keypoints: Keypoint[]`. Since 2026-10-25 it accepts any image up to 256×256 (padded internally, coordinates returned as fractions of the sent image), costs 0.1 generation, and refuses a fully transparent image with 422. |
| `POST /v2/animate-with-skeleton-v3` | Generate 3–15 frames from `first_frame`, its 18-joint `first_frame_keypoints`, and a full 18-joint `keypoints` sequence; up to 256×256, beta. The refreshed REST/MCP descriptions no longer state a Tier 1 gate. |
| `POST /v2/animate-with-skeleton` | Legacy three-frame route with `reference_image`, `image_size`, nested `skeleton_keypoints`, and optional `init_images`, `inpainting_images`, `mask_images`, `color_image`, `view`, `direction`, and `guidance_scale`. |
| `POST /v2/create-image-bitforge` | Skeleton-guided single-image generation via `skeleton_keypoints` and `skeleton_guidance_scale`. |
| `GET /v2/characters/{character_id}` | Managed character details can include `skeletons`, but this is returned metadata, not an edit surface. |
| `POST /v2/characters/animations` / `POST /v2/animate-character` | Managed preset/template/custom/pro/Skeleton v3 character animation. Managed `skeleton-v3` mode applies a named `template_animation_id`, not raw keypoints. |

The practical conclusion: Aseprite has an interactive rigging/pose-authoring workflow. Public REST has estimation, raw Skeleton v3 generation, and the legacy three-frame route. MCP has raw Skeleton v3 generation, both estimators, and managed-character Skeleton v3 mode, but not Aseprite's local rigging/editor primitives.

The installed extension exposes local skeleton reference families labeled `bipedal realistic`, `bipedal semi-chibi`, and `quadrupedal tiny`. It also exposes local walk references for those families. The local keypoint data uses labeled body points such as neck, face, shoulder, hip, and knee points. That supports the conclusion that PixelLab preset animation is skeleton/keypoint-guided under the hood. However, the extension's private editor channels are not stable public REST contracts.

## Proposed Auto-Rig Skeleton Pipeline

The useful product abstraction for Pip is an "auto-rig skeleton pipeline": accept a simple user intent, produce or use a reference sprite, estimate keypoints, save those keypoints as reusable API data, and then route to the public generation path that actually accepts skeleton data.

Recommended current implementation:

```text
source sprite/reference frame
  -> MCP estimate_skeleton (or REST /estimate-skeleton)
  -> normalize/save keypoints and metadata
  -> map the starting pose and author a complete 3–15-frame sequence
  -> MCP animate_with_skeleton_v3 or REST /animate-with-skeleton-v3
  -> optional Aseprite import/export/tagging after generation
```

Current route choice:

| Step | Preferred surface now | Reason |
| --- | --- | --- |
| Create a prompt-only humanoid reference | MCP `create_character` or REST `create-character-v3` when a managed character is useful; REST image/character route when only a raw reference frame is needed | The skeleton estimator requires an image. Simple humanoid prompts need a reference frame before raw keypoint work can begin. |
| Auto-rig an existing sprite | MCP `estimate_skeleton` or REST `POST /v2/estimate-skeleton` | Public routes that return keypoints from an image; MCP `estimate_custom_skeleton` handles a non-humanoid rig. |
| Store/export the rig | Local sidecar JSON and optional Aseprite export/import | Editing/export is client-side data handling, not a hosted MCP/API edit endpoint. |
| Animate from an authored raw pose sequence | MCP `animate_with_skeleton_v3` or REST `POST /v2/animate-with-skeleton-v3` | Current 3–15-frame route; the legacy `/animate-with-skeleton` is only for its exact older payload. |
| Create a single skeleton-guided image | REST `POST /v2/create-image-bitforge` | Public route that accepts one keypoint array plus `skeleton_guidance_scale`. |
| Built-in walk/idle/jump on managed character | MCP `animate_character` or REST managed character animation | Prefer this when the user wants a managed preset, not raw keypoint ownership. |

MCP priority should be conditional:

- Use MCP first for managed character creation and managed preset animation.
- Use MCP `animate_with_skeleton_v3` for raw 3–15-frame pose sequences when visible; use REST `POST /animate-with-skeleton-v3` for API/code or when that MCP tool is unavailable. MCP `estimate_skeleton`/REST `estimate-skeleton` remains the one-pose estimator (MCP also has `estimate_custom_skeleton` for a custom rig).
- Use REST `POST /animate-with-skeleton` only when the legacy three-frame payload or its optional controls are specifically required; do not route new custom sequences there by default.
- Inspect the visible MCP runtime schema before depending on mode-specific fields, cost confirmation fields, or the absence/presence of raw-skeleton tools.

Important limitation: `estimate-skeleton` auto-rigs one supplied pose. It does not automatically create a full walk/run skeleton sequence. To animate with skeleton data, the pipeline needs the complete 3–15-frame sequence required by Skeleton v3, or the exact three poses required by the legacy route. For a single estimated pose plus a generic "walk" request, Pip should route to managed template animation, author the remaining poses, or use text animation when skeleton ownership is not required.

Humanoid defaults:

- Map human/person/player/NPC/robot/humanoid monster/upright two-legged animal prompts to humanoid/mannequin.
- For down-facing RPG sprites, default the raw skeleton animation call to `view="low top-down"` and `direction="south"` rather than relying on REST defaults.
- For side-view sprites, use `view="side"` and the visible facing direction.
- Persist a sidecar manifest with body plan, source image, image size, view, direction, estimated keypoints, payload-ready skeleton keypoints, route used, and timestamp.

## Template Character Families

Public MCP docs expose these high-level managed character template families:

| Family | Use |
| --- | --- |
| `mannequin` | Humanoid/mannequin-style preset animation family. |
| `bear` | Quadruped animal family. |
| `cat` | Quadruped animal family. |
| `dog` | Quadruped animal family. |
| `horse` | Quadruped animal family. |
| `lion` | Quadruped animal family. |

The website Add Animation UI currently keys available animation lists by:

```text
mannequin
bear
cat
dog
horse
lion
```

The Aseprite extension also has older/classic and realistic local editor template labels across bipedal, quadrupedal, winged, floating, amorphous, and humanoid categories. Treat the website/MCP public families as the stable current managed-character route. Treat Aseprite-only labels as local editor/template evidence unless they appear in current REST/MCP docs for the surface being automated.

## Website Preset Animation IDs

The current website Add Animation bundle exposes the following template-specific animation ids.

### `dog`

| Category | Group | IDs |
| --- | --- | --- |
| Movement | Walking | `walk-4-frames`, `walk-6-frames`, `walk-8-frames`, `fast-walk` |
| Movement | Running | `running-4-frames`, `running-6-frames`, `running-8-frames` |
| Movement | none | `sneaking` |
| Idle | none | `idle` |
| Activities | none | `bark` |

### `cat`

| Category | Group | IDs |
| --- | --- | --- |
| Movement | Walking | `walk-4-frames`, `walk-6-frames`, `walk-8-frames` |
| Movement | Running | `running-4-frames`, `running-6-frames`, `running-8-frames`, `slow-run` |
| Movement | none | `jump` |
| Idle | none | `idle`, `seated-on-belly-idle` |
| Transitions | none | `sitting`, `sitting-on-belly`, `standing`, `standing-from-belly` |
| Activities | none | `drinking`, `eating`, `licking`, `yawning` |
| Emotions | none | `angry` |

### `bear`

| Category | Group | IDs |
| --- | --- | --- |
| Movement | Walking | `walk-4-frames`, `walk-6-frames`, `walk-8-frames` |
| Movement | Running | `running-4-frames`, `running-6-frames`, `running-8-frames` |
| Movement | none | `jump`, `stand-on-hind-legs` |
| Combat | none | `attack-left`, `attack-right`, `jump-attack` |
| Idle | none | `idle-long`, `idle-resting`, `idle-sitting` |
| Activities | none | `drinking`, `eating` |
| Sleeping | none | `going-to-sleep`, `waking-getting-up` |
| Transitions | none | `sitting-down`, `standing-up` |
| Emotions | none | `angry` |

### `horse`

| Category | Group | IDs |
| --- | --- | --- |
| Movement | Walking | `walk-4-frames`, `walk-6-frames`, `walk-8-frames`, `walk-turn-left`, `walk-turn-right` |
| Movement | Running | `running-4-frames`, `running-6-frames`, `running-8-frames`, `running-turn-left`, `running-turn-right`, `running-headbutt` |
| Movement | none | `swimming` |
| Combat | none | `attack`, `attack-back`, `hit-left`, `hit-right`, `dying` |
| Idle | none | `idle-shaking-head`, `rest-idle` |
| Eating | none | `eat-start`, `eating`, `eat-end` |
| Sleeping | none | `start-sleep`, `sleep-cycle`, `rest-cycle`, `wake-up` |
| Transitions | none | `lie-down`, `stand-up` |

### `lion`

| Category | Group | IDs |
| --- | --- | --- |
| Movement | Walking | `walk-4-frames`, `walk-6-frames`, `walk-8-frames` |
| Movement | Running | `running-4-frames`, `running-6-frames`, `running-8-frames` |
| Movement | none | `jump` |
| Combat | none | `attack`, `jump-attack` |
| Idle | none | `idle`, `idle-sitting` |
| Activities | none | `drinking`, `eating` |
| Transitions | none | `sitting`, `standing` |

### `mannequin`

| Category | Group | IDs |
| --- | --- | --- |
| Movement | Walking | `walk`, `walk-1`, `walk-2`, `walking`, `walking-2`, `walking-3`, `walking-4`, `walking-5`, `walking-6`, `walking-7`, `walking-8`, `walking-9`, `walking-10`, `walking-4-frames`, `walking-6-frames`, `walking-8-frames`, `crouched-walking`, `sad-walk`, `scary-walk` |
| Movement | Running | `running-4-frames`, `running-6-frames`, `running-8-frames`, `running-slide` |
| Movement | Idle | `breathing-idle`, `fight-stance-idle-8-frames` |
| Movement | Jumping | `jumping-1`, `jumping-2`, `running-jump`, `two-footed-jump` |
| Movement | none | `crouching`, `backflip`, `front-flip`, `getting-up` |
| Combat | Punching | `cross-punch`, `lead-jab`, `surprise-uppercut` |
| Combat | Kicking | `hurricane-kick`, `roundhouse-kick`, `high-kick`, `flying-kick`, `leg-sweep` |
| Combat | Reactions | `taking-punch`, `falling-back-death` |
| Combat | none | `fireball` |
| Interactions | none | `drinking`, `picking-up`, `pull-heavy-object`, `pushing`, `throw-object` |

Notes:

- The website also appends custom choices to every template list: `custom-v3` and `custom`.
- Quadruped walk ids use `walk-*`; mannequin walk ids include both older variants such as `walk-1` and explicit frame-count ids such as `walking-8-frames`.
- Use the exact id value, not the display label.

## Frame Count Semantics

Frame count behavior depends on route/mode:

| Route/mode | Frame count behavior |
| --- | --- |
| Managed `template` mode | Determined by `template_animation_id`; `frame_count` is not the control surface. |
| Managed `skeleton-v3` mode | Determined by the selected `template_animation_id`; the mode does not take caller-authored per-frame keypoints. |
| Managed `v3` mode | `frame_count` is even 4-16, default 8. |
| Managed `pixminimax` mode | `frame_count` is a multiple of four from 4–40, default 8; cost depends on size and count (64×64 at 8 frames = 1 generation per direction, 40 = 6); multiply by the requested direction count. |
| Managed `pro` mode | REST-only custom/pro route, labeled legacy since 2026-10-19 (prefer v3 or PixMiniMax); higher cost. Direction generation may use completed sides as reference. |
| `animate-with-text-v3` | Raw first-frame animation, even 4-16, default 8, pixel budget `width * height * frame_count <= 524288`. |
| `animate-with-text-v2` | Pro/raw route; frame count depends on size bands in docs/tool behavior. |
| `animate-with-skeleton-v3` | Raw Skeleton v3 route; 3-15 full keypoint sets, one per returned frame. |
| Legacy `animate-with-skeleton` | Exactly 3 keypoint frames; retain only for its specific older payload and controls. |

The website preview logic accounts for `requested_frame_count`, `generation_model`, and odd/even reductions for v3 outputs. Do not infer template frame count by post-processing the returned frame array into a different length.

## Raw Skeleton API

Use MCP `animate_with_skeleton_v3` or REST `POST /animate-with-skeleton-v3` for a current 3–15-frame custom pose sequence; see the [Skeleton v3 research spike](pixellab-skeleton-v3-research-spike.md) for its full contract. The `/animate-with-skeleton` request below is the legacy three-frame route.

Public REST v2 exposes:

```text
POST /v2/estimate-skeleton
POST /v2/animate-with-skeleton-v3
POST /v2/animate-with-skeleton
```

`estimate-skeleton` takes a character image and returns keypoints for an initial pose. Legacy `animate-with-skeleton` accepts:

| Field | Role |
| --- | --- |
| `image_size` | Required output size. |
| `reference_image` | Required reference image. |
| `skeleton_keypoints` | Array of keypoint arrays. |
| `view` | Camera view. |
| `direction` | Subject direction. |
| `guidance_scale` | How closely to follow the reference and skeleton. |
| `init_images` | Optional initial images. |
| `inpainting_images` | Optional skeleton-connected inpainting/reference frames. |
| `mask_images` | Optional masks. |
| `color_image`, `seed` | Palette/seed controls. |

OpenAPI currently defaults raw `animate-with-skeleton` to `view="side"` and `direction="east"`. Website managed-character examples may use different values, such as low top-down/south, depending on the character and UI flow. Do not infer raw skeleton API defaults from website managed-character examples.

The endpoint prose lists supported sizes `16`, `32`, `64`, `128`, and `256`, while the schema allows integer width/height from 16 to 256. Verify current OpenAPI/schema behavior before writing exact production code for nonstandard dimensions.

The legacy route is the right public choice only when its exact three-frame payload or optional controls are needed. Current custom sequences use Skeleton v3; neither raw workflow is the same as selecting a managed preset animation id on a character.

Current skill support separates managed custom/preset animation from raw keypoint pipelines:

```text
Managed preset: managed character id + template_animation_id + directions
Managed Skeleton v3 preset: managed character id + requested template_animation_id + mode="skeleton-v3"
Managed Skeleton v3 custom: managed humanoid id + mode="skeleton-v3"; MCP instructions then poses/scale or REST action text
Managed Skeleton v3 quadruped move: supported dog/cat/horse/bear/lion template + tool-described move allowlist
Raw Skeleton v3: reference image + first pose + 3–15 complete per-frame keypoint sets
Legacy raw skeleton: reference image + exactly 3 keypoint arrays + optional legacy fields
```

## Aseprite Workflow Boundary

Aseprite should be treated as a local editor/workspace surface after PixelLab generation, not as the primary automation contract for preset template animation.

The Aseprite extension includes local skeleton reference folders and a private template-animation catalog for editor workflows. These names are useful research evidence for pose/keypoint concepts, but they are not documented managed-character `template_animation_id` values and they do not cover every managed website preset id. Keep them separate from the public preset animation ID list unless PixelLab publishes them in REST v2 or MCP docs.

Recommended Aseprite workflow for a requested preset:

1. Use MCP or REST v2 to animate the managed character with `template_animation_id`.
2. Download the generated frames or character ZIP.
3. Use Aseprite CLI/Lua to create or update an `.aseprite` file, add frames, create a `walk` tag, and export spritesheets/GIFs.

Avoid:

- Calling private extension operation channels directly.
- Reusing extension secrets or browser session tokens.
- Driving the extension UI invisibly to spend credits.
- Treating local extension template JSONs as public API-stable contracts.

## Practical Routing Guidance

Use this decision tree:

```text
User wants built-in/preset walk/idle/jump/bark/etc. for an existing managed character
  -> Prefer MCP animate_character with template_animation_id.
  -> Fall back to REST v2 /characters/animations with mode="template".

User wants a new managed character and preset animations
  -> Prefer MCP create_character, then MCP animate_character.
  -> Fall back to REST v2 create-character-* then /characters/animations.

User explicitly wants Skeleton v3 on an existing managed humanoid, without a preset
  -> Custom motion via the current MCP instruction/pose workflow or REST action-text workflow in the operational reference.
  -> Preserve explicit presets and raw keypoint requests; use an MCP tool-described move for its supported quadruped templates, and establish a supported plan for other body types or incompatible counts.

User wants exact raw skeleton keypoints or exported COCO-18 pose JSON
  -> REST v2 estimate-skeleton, author a full 3–15-frame keypoint sequence, then use MCP animate_with_skeleton_v3 or REST animate-with-skeleton-v3.
  -> Aseprite can export or organize keypoints, but do not automate private extension calls.

User wants "auto-rig this humanoid" from an image
  -> REST v2 estimate-skeleton.
  -> Save the starting pose and author the remaining keypoints into a complete Skeleton v3 sequence.
  -> Animate with MCP animate_with_skeleton_v3 or REST animate-with-skeleton-v3.
  -> Use legacy REST animate-with-skeleton only when its exact three-frame contract is required.

User wants "auto-rig this humanoid" from only a prompt
  -> Create or request a base reference frame first.
  -> Then estimate/export keypoints from that generated/reference frame.

User wants only to import/export/edit frames in Aseprite
  -> Generate with MCP/REST first, then use Aseprite CLI/Lua for workspace operations.
```

## Open Questions And Risks

1. Public docs do not expose a dedicated template catalog endpoint. Since the 2026-10-29 UTC refresh, MCP documents the complete humanoid id/frame-count set; quadruped lists below remain dated website evidence and should be checked with `get_character` for the selected template.
2. `/v2/animate-character` prose contains an older frame-count note, while the current schema and `/v2/characters/animations` description say v3 custom mode supports even 4-16 frames. Prefer schema over stale prose.
3. The website first-party animation flow has richer internal fields such as calibration images and frozen first-frame anchors, but it is not a public automation contract.
4. Aseprite extension local skeleton references strongly imply skeleton-guided presets, but those files can be updated by the extension updater and are not public API guarantees.
5. `bone_scaling` appears in website character objects and UI constraints, but current public managed animation schema does not expose it as a direct animation-generation control. It should be treated as character metadata unless current docs later expose a stable field.
6. A single estimated skeleton pose is not a motion template. Pipeline UX must distinguish "rig this pose" from "author a skeleton animation sequence."

## Original Implementation Recommendations For `pixellab-pip` (2026-06-30; status updated 2026-09-25)

1. **Complete:** add a dedicated agent-facing reference for preset skeleton/template animation.
2. **Complete:** trigger that reference on explicit skeleton, preset/template/built-in animation, and auto-rig requests. Ordinary named actions follow the current animation engine policy.
3. Prefer MCP for managed preset animations when MCP tools are visible.
4. Fall back to REST v2 only when MCP is unavailable, exact schema control is needed, or the user explicitly asks for API/code.
5. **Complete:** add the auto-rig path for existing images: use REST `estimate-skeleton` for one pose, author the remaining poses in a 3–15-frame sequence, then call MCP `animate_with_skeleton_v3` or REST `animate-with-skeleton-v3`.
6. Keep raw Skeleton v3 sequences separate from managed custom motion and named templates. Reserve REST legacy `animate-with-skeleton` for callers who need its exact three-frame contract or optional legacy controls; do not automate hidden Aseprite/website internals.
7. Preserve template frame counts and returned frame order. Do not locally stretch, duplicate, trim, ping-pong, or reorder generated template frames unless the user explicitly asks for an alternate playback package.
