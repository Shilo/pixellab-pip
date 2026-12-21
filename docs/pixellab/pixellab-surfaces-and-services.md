# PixelLab Surfaces And Services

Last reviewed: 2026-12-21 (UTC snapshot).

Purpose: explain how PixelLab's public APIs, agent tools, website/editor surfaces, SDKs, and local integrations differ so Pip can choose the right automation boundary.

PixelLab is not one API surface. It has public REST endpoints, hosted MCP tools, product websites, editor workflows, SDKs, and local editor integrations. Pip works because it treats those as related but distinct services and chooses the right one for the user's intent.

For exact current schemas and tool lists, verify against the official [REST v2 docs](https://api.pixellab.ai/v2/docs), [REST v2 OpenAPI](https://api.pixellab.ai/v2/openapi.json), and [MCP docs](https://api.pixellab.ai/mcp/docs). For the full official resource list, see [Resources](../resources.md#official-pixellab).

## Surface Map

| Surface | What it is | Best use | Automation stance |
|---|---|---|---|
| Hosted MCP | A managed PixelLab tool server for agents. Tools create and manage PixelLab assets by task names. | Agent workflows with managed assets, raw-image primitives, animated VFX (`vfx_workbench`), game music/sound effects, Creator gallery/save-back, PixelArt Workbench, Skeleton v3, talking portraits/lip sync, IDs, polling, lifecycle helpers, tile-based maps, furnished rooms and furniture cutouts, pixel-art cleanup, Game Builder project/chat/sandbox context, projects, sandboxes, job control, and balance checks. | Use directly when the agent has PixelLab MCP tools configured. MCP tool names are not REST endpoints. |
| REST v2 | The current public HTTP API under `https://api.pixellab.ai/v2`. | Code, scripts, batch jobs, server integrations, direct endpoint control, exact schemas, image-to-text, Skeleton v3, and features not exposed by MCP. | Preferred programmatic fallback when MCP is unavailable or insufficient. |
| REST v1 | Older public HTTP API under `https://api.pixellab.ai/v1`. | Existing legacy code or SDK compatibility. | Avoid for new work unless the user explicitly needs v1. |
| Website and account UI | Human product surfaces such as the account page, creation pages, Map Workshop, Game Builder, and asset libraries. | Visual/manual workflows, account token setup, Creator queue, Tier 1+ Game Builder workflows, Godot/Unity Map Workshop export, browsing existing assets, and website-only features. | Use as a visible user-guided surface. Do not treat undocumented internal website routes as public REST. |
| Pixelorama/editor | Pixelorama/editor integrations and website editor workflows. | Visible editor assistance, manual edits, and save-back flows when supported and permission-gated. | Ask before browser use and again before login, generation, spending credits, save/download/edit/delete actions. |
| Aseprite extension | Local editor integration for users working inside Aseprite. | In-editor asset creation or editing when the user is actively using Aseprite. | Treat as an editor integration, not as a public REST/MCP contract. |
| Official SDKs | Public client libraries under [pixellab-code](https://github.com/pixellab-code). | Convenience wrappers when installed SDK coverage matches the needed operation. | Verify installed SDK coverage before claiming a method exists. Use REST v2 directly when unsure. |

## Service Boundaries

The same asset type can appear across multiple surfaces. A character, object, tile, path tile, building kit, UI asset, font, portrait-character conversion, talking portrait, or raw image (generate/edit/inpaint/animate) may have:

- A hosted MCP tool name.
- A REST v2 endpoint path.
- A website/editor workflow.
- An SDK wrapper, depending on SDK version.

Do not assume these names are interchangeable. Hosted MCP tools are called through MCP. REST v2 endpoints are HTTP paths under `/v2`, and legacy REST v1 endpoints are HTTP paths under `/v1`. First-party website/editor/Aseprite operations can share the `https://api.pixellab.ai/` root host or similar operation names without being public REST endpoints.

## Route Selection

Use this order for most agent work:

1. If PixelLab MCP tools are configured and the task maps to a managed asset workflow, use MCP.
2. If the user asks for code, batch generation, server integration, exact request fields, or a route not exposed by MCP, use REST v2.
3. If the task requires visual editing, website libraries, account setup, Map Workshop, Game Builder, Pixelorama, or Aseprite, use a visible user-guided workflow.
4. If existing code is explicitly v1 or old-SDK based, use REST v1 compatibility.

## Important Distinctions

- `https://api.pixellab.ai/mcp` is the MCP endpoint, not a REST endpoint family.
- `https://api.pixellab.ai/v2` is the current public REST API base.
- `https://api.pixellab.ai/v1` is the legacy public REST API base.
- Undocumented root or unversioned endpoints under `https://api.pixellab.ai/` that are used by first-party surfaces such as the website or Aseprite extension are not public REST v1/v2 just because they share a host or operation name.
- Website login/session credentials are not the same thing as the public REST/MCP bearer token.
- Product labels such as `Pro`, the separate `Pro Flash` family, `v3`, `new`, `Pixen`, `PixFlux`, `PixMiniMax`, and `BitForge` need to be interpreted in the context of the selected surface. The public API catalog and REST operation description identify raw `POST /v2/animate-pixminimax` as powered by MiniMax H3; the MCP guide does not repeat that attribution, and the managed mode's provider remains undisclosed. This does not make website/editor transports or standalone H3 fields public.
- Version 0.4.123 product additions do not expand the documented REST v2 inventory: Creator queueing, Tier 1+ Game Builder, and Godot/Unity export from Map Workshop are product/UI behavior. Use the visible surface for those features; keep map CRUD on the public MCP map tools and do not invent REST routes for Game Builder or map export.
- Version 0.4.125 adds the MCP-only `pixelart_workbench`, matched REST/MCP Skeleton v3 routes, and REST-only `POST /image-to-text`. Skeleton v3 is also available in Character Creator, Aseprite, and Pixelorama. The release announcement reports roughly 70% lower token consumption from PixelLab testing; it is an estimate, not an independently verified result here.
- The 2026-11-25 UTC refresh added public game music and sound effects on both surfaces, REST room CRUD and kit export, REST `POST /save-to-asset`, REST UI split/states/ZIP, and stored character/object management/import/export routes. MCP added matching tools plus `create_image_pro_from_style`, `image_to_pixelart_pro`, `remove_background`, `rotate_image`, `edit_animation`, `estimate_skeleton`, `estimate_custom_skeleton`, and the map helpers `inpaint_map`/`edit_map_areas`. That snapshot had 140 REST paths (164 operations), 347 schemas and 156 MCP tools.
- The 2026-12-10 UTC refresh documents experimental managed character equipment on MCP and REST. Both surfaces cover outfit items, animation layers and exports. The website MCP overview also lists equipment visibility in Character Creator. See [route parity](pixellab-mcp-vs-rest-route-parity.md) for the current inventory.
- The 2026-12-21 UTC refresh records 150 REST paths (175 operations), 355 schemas and 159 MCP tools. REST removes the 8-direction character creation route and adds room furniture-to-Objects and room pack ZIP routes; MCP adds `get_project_style` and `download_project`. Both surfaces extend character creation with `paperdoll_base`, equipment `make_item` with reference image/palette controls, `save_to_asset` with equipment layers, loop audio with OGG loop files, and Pro top-down tilesets with `extended` 30-tile sets.
- The 2026-11-02 UTC refresh adds MCP room painting/status/furniture cutouts (Tier 2+, later revised to Tier 1+ and extended to REST on 2026-11-25), and managed custom Skeleton v3: MCP authors poses after free discovery while REST writes shared motion from action text. Exact differences are in [route parity](pixellab-mcp-vs-rest-route-parity.md).
- The 2026-10-03 public-contract refresh adds REST `DELETE /background-jobs/{job_id}` and the two animation-group/direction delete routes, plus MCP `list_images`, `save_to_asset`, and `transfer_outfit`. `transfer_outfit` matches REST `POST /transfer-outfit-v2`; at that snapshot gallery browsing/save-back were MCP-only (since 2026-11-25 `save_to_asset` has REST `POST /save-to-asset`, while listing remains MCP-only). The refreshed Skeleton v3 descriptions retain beta status and limits but no longer state a Tier 1 gate.
- The 2026-10-05 public-contract refresh adds temporary REST `POST /uploads` references and managed PixMiniMax mode on REST `/animate-character` and `/characters/animations` plus MCP `animate_character`. MCP replaces `agent_help` with `search_help`; no net tool-count change. Raw PixMiniMax remains a separate route, and its MiniMax H3 disclosure does not apply to managed mode. See [REST/MCP parity](pixellab-mcp-vs-rest-route-parity.md) and [animation routing](../../skills/pixellab-pip/references/animation.md) for exact behavior.
- **Version 0.4.128:** REST adds `POST /image-to-pixelart-pro-flash` and `POST /uploads/{ticket}`; MCP adds `image_to_pixelart_pro_flash` and `get_upload_url`. Character v3 now accepts supplied directions and quadruped references on MCP; Pro Tools cost 10/15/25 generations by image size. The release announced the experimental Create VFX page and said MCP support was planned. The 2026-10-11 MCP snapshot later listed `vfx_workbench` for animated effects, without establishing that it shares an implementation with the website page. The subsequent 0.4.130 API claim and current REST-doc status are summarized below. Aseprite and Pixelorama pricing changes are also forthcoming, but no new visual prices were supplied.
- **Version 0.4.130 announcement:** reports Pro tileset updates for top-down and sidescroller, cross-tileset connections, target palettes for Create Image Pro, VFX in MCP/API, and normal maps in Creator/MCP/API. Current REST/MCP docs expose top-down Pro controls, palette fields, normal-map routes, and base-tile chaining; MCP `create_sidescroller_tileset` gained `mode="pro"` in the 2026-10-25 refresh; the REST sidescroller schema added the same selector on 2026-11-25. MCP documents `vfx_workbench`; REST published no VFX route until `POST /vfx` appeared in the 2026-10-19 refresh. Creator normal-map availability is announced, but the current docs do not specify its UI flow.
- **2026-10-19 public-contract refresh:** MCP adds `place_map_tiles`, and `create_map` can start from a tiles-pro, path, or building tile group. MCP `vfx_workbench` gains a partial REST counterpart, `POST /vfx`: PixelLab's description-driven effects artist, documented as the same artist as the website VFX creator. Hex palette fields now span most Pro-family routes on both surfaces. The raw MCP and REST PixMiniMax descriptions no longer state a Tier 1 gate, and REST labels managed character `pro` animation legacy. See [REST/MCP parity](pixellab-mcp-vs-rest-route-parity.md).
- **2026-10-11 public-contract refresh:** REST remained at 100 paths and 270 schemas; MCP grew to 116 tools with `vfx_workbench`. The REST `CreateTilesetRequest` description clarified Pro border controls, upper-terrain `transition_size`, and exact matching with lower/upper reference tiles. The seven-source docs refresh completed without failures; website artifacts changed only in raw build/hash data, with visible text unchanged.
