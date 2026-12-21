# PixelLab Terminology

Last reviewed: 2026-10-19.

Purpose: prevent agents from over-interpreting PixelLab labels such as `Pro`, `v3`, `new`, `Pixen`, `PixFlux`, `BitForge`, `tiles`, and `tileset`.

PixelLab product labels, endpoint names, editor labels, and SDK method names can use related but different terms. Pip should map the user's plain-language request to the concrete documented surface instead of treating labels as universal model selectors.

## Product And Endpoint Labels

| Term | Public handling |
|---|---|
| `Pro` | Treat as a product/mode label scoped to a specific tool or endpoint. Do not treat it as one global model. |
| `Pro Flash` | A separate beta image/character/object/edit/inpaint family, not a faster alias for the older Pro endpoints. MCP documents size-based 5/6/9-generation creation/edit/inpaint prices plus separate rotation charges; REST retains a provisional five-generation first-image estimate. Exact operation costs and quote limits are in the [Pro Flash reference](../../skills/pixellab-pip/references/pro-flash.md). Creation gives one image; REST character creation always gives eight views, while MCP `create_character_pro_flash` also accepts `n_directions=2` for an east/west sidescroller character. Its speed, visual quality, and price advantage have not been independently tested here. |
| `Skeleton v3` | A distinct raw-keypoint and managed-animation family. Managed humanoids support custom shared motion (MCP written poses after free instructions; REST action-generated motion) or explicit named presets. It is separate from text animation `mode="v3"`. |
| `v3` | Treat as a workflow/version label scoped to endpoints such as character creation, animation, rotation, or inpainting. |
| `new` | Treat as a UI or workflow label. Map to the concrete endpoint/tool before giving technical advice. |
| `Pixen` | Public image-generation product/endpoint label. Verify exact endpoint fields in REST v2 docs. |
| `PixFlux` | Public image/background-generation product/endpoint label. Verify exact endpoint fields in REST v2 docs. |
| `PixMiniMax` | PixelLab's public raw-animation route (MCP `animate_image_pixminimax`, REST `/animate-pixminimax`) and managed-character mode (MCP `animate_character`, or `mode="pixminimax"` on REST `/animate-character`/`/characters/animations`). The raw REST operation says it is powered by MiniMax H3; that disclosure is not made for the managed mode. Both are beta; the raw MCP tool and REST state no Tier 1 gate, and MCP managed mode explicitly says every tier. This wrapper is not the full standalone H3 prompt or audio contract. |
| `BitForge` | Public image-generation product/endpoint label. Verify exact endpoint fields in REST v2 docs. |
| `S-XL`, `M-XL`, `S-M`, `M-L` | User-facing size/tool labels. Do not use them as standalone technical route selectors. |
| `create tiles` | Usually individual tile variants or tile-pro workflows. Clarify when the user might mean a full terrain tileset. |
| `create tileset` | Usually terrain/platformer tileset workflows. Clarify when the user might mean individual tile variants. |
| `map` | Could mean a generated map image, map object, tilemap, terrain tileset, an MCP-managed map (`create_map`/`edit_map`/`place_map_tiles`/`view_map`), or a website Map Workshop project. Map Workshop also exports for Godot and Unity. Ask only when context is insufficient. |
| `Game Builder` | A Tier 1+ first-party product workflow. Keep it separate from the public REST v2 API: visible Game Builder may use project/chat/sandbox context, but no dedicated public REST Game Builder endpoint is documented. |
| `object` vs `character` | Infer character for people, NPCs, creatures, body templates, or identity/state animation. Infer object for props, items, furniture, and weapons. |

## Model Identity Disclosures

This table records the model names PixelLab documents or returns. A returned name confirms PixelLab's disclosure at that time; it does not independently audit backend routing or guarantee that the mapping will not change.

| PixelLab term | Model disclosed | Evidence and scope |
|---|---|---|
| `Pro` | Unknown; no single model is disclosed | `Pro` labels many different endpoints, and the [public API catalog](https://www.pixellab.ai/pixellab-api) does not identify their underlying models. |
| `Pro Flash` | `gpt-image-2.5-flare` (PixelLab-reported) | The live `GET /v2/pro-flash/capabilities` response captured 2026-09-28 returned `provider_model=gpt-image-2.5-flare` and `provider_quality=medium`. This confirms the capability metadata returned then, not an independent backend audit. See the [new-tool study report](pixellab-inline-negative-prompting-new-tool-results.md#interface-and-model-identity). OpenAI identifies this model ID as GPT Image 2.5 Flare in its [model documentation](https://developers.openai.com/api/docs/models/gpt-image-2.5-flare). |
| `PixMiniMax` | MiniMax H3 (PixelLab-disclosed) | The [public API catalog](https://www.pixellab.ai/pixellab-api) says “Powered by MiniMax H3” for `POST /v2/animate-pixminimax`. This disclosure applies to that animation route, not other PixelLab tools. |
| `Pixen`, `PixFlux`, `BitForge` | Unknown; no provider model disclosed | These are PixelLab product/endpoint labels in the public REST/MCP docs reviewed. |
| `v3`, `new`, size/tool labels | No single model implied | These identify a workflow, version, UI status, or size/tool class rather than an underlying model. |

## Provider Claims

Do not infer provider identity, proprietary model details, or backend ownership from product labels. PixelLab publicly discloses MiniMax H3 for `animate-pixminimax` and its live Pro Flash capability metadata reported `gpt-image-2.5-flare` in the 2026-09-28 capture; scope each claim to that evidence and route. If no disclosure is listed above, say the provider/model is unknown from the docs reviewed.

## Recommended Agent Behavior

- Classify the asset intent first.
- Choose MCP, REST v2, or a visible editor workflow second.
- Refresh official docs before exact schema, enum, pricing, model/mode, or SDK claims.
- Avoid repeating internal or observed website strings as official API terminology unless they appear in PixelLab's public REST v2 docs/OpenAPI or MCP docs as supported programmatic endpoints/tools.
