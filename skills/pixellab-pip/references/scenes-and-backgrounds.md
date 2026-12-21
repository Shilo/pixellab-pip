# Scenes, Backgrounds and Buildings

Read this for a battle/level background, hub/menu backdrop, story picture, region map, furnished room with a floor plan, or building with upgrade tiers. The Intent Router selects the surface/model; this page supplies composition decisions. Apply saved appearance only under `project-style.md`.

## Furnished rooms

Use MCP `create_room` (or REST `POST /create-room`) for a room asset with planned floor cells and doorways. It requires Tier 1 (Pixel Apprentice) or higher. A normal room backdrop remains an image request. Room tools choose their own transparency: rock outside the walls is transparent, so the image-route `no_background` settings below do not apply. Use `list_rooms`/`GET /rooms` only when the user asks to find or choose an existing room; `get_room`/`GET /rooms/{room_id}` returns the selected room's image, door anchors, and walkable rectangles. REST also exposes HTTP DELETE on `/rooms/{room_id}`, HTTP GET on `/rooms/{room_id}/kit.zip`, HTTP POST on `/rooms/{room_id}/add-furniture-to-objects`, and HTTP GET on `/rooms/{room_id}/pack.zip`; MCP `get_room` returns the matching kit and room-pack download links. A room always comes furnished; for walls and floor only, take the `-no-furniture.png` from the room pack (top-down or isometric, free). For kit-built rooms, check the ZIP layout JSON before assembly: top-down uses a tileset-15 sheet, oblique and isometric each supply 16 corner tiles. Check actual cell sizes against the returned JSON: the REST export describes 72px oblique frames on a 32px grid and 32×64px isometric frames. Door sprites and baked door tiles come with placement metadata; side and front openings use floor pixels. The first export can take up to half a minute.

- Supply a concise `theme` (MCP 3–300 characters) and 1–8 `doors`: each has `side` (`n`, `e`, `s`, `w`), `col` 0–6 and `row` 0–5. Doors must lie on the floor boundary. East/west doors are two cells tall (`row` is the upper cell) and need two wall cells before an inner corner below them.
- Optional `cells` is six strings of seven characters: `#` floor, `.` solid rock, with one connected floor region. Omit for the full 7×6 floor. Each floor cell is 32px; top-down output is 256×256. Confirm door positions against the actual plan.
- `view` defaults to `top-down`. `isometric` uses the same plan in 2:1 projection, about 248×176 for a full room; north/west walls are tall and south/east walls are low curbs. `oblique` uses a tilted square floor grid, the same wall-height layout, and is about 272×240 for a full room; it draws only walls, doors, and floor, so `pieces` must be false.
- `style_room_id` can reuse the walls, wall tops, doors, lights/hangings and, by default, floor from a completed room in the same view. The new room keeps its own shape and furniture; `style_room_floor=false` lets its theme choose a different floor. For an existing room, use the id returned by `list_rooms`/`get_room`, not a guessed id.
- A completed painted room costs 20 generations (documented estimate ~4 minutes; about 1 in 10 takes over 8); `tile_size` 48 or 64 costs 25, and movable furniture pieces cost another 10 and ~5–8 minutes. Leave `pieces=false` unless movable furniture is requested. Pieces can be requested at creation or later with `cut_out_room_furniture(room_id=...)` or `POST /rooms/{room_id}/cut-out-furniture`; do not request both for the same work. After cutout, put any or all pieces in Objects free on every plan with MCP `cut_out_room_furniture(add_to_objects=true, pieces=[...])` or REST `POST /rooms/{room_id}/add-furniture-to-objects` (omit `pieces` for all): each becomes a 1-direction object you can rotate, animate, or edit; `piece_objects` on `get_room`/`Room` records them. A piece over 256px including its shadow is reported with its size and stays only in the room pack. The pack is available from MCP `get_room`'s no-auth room-pack link or from REST `GET /rooms/{room_id}/pack.zip` (bearer-authenticated like the other REST routes) and contains the room picture, `<name>-no-furniture.png` (not oblique), `<name>-walls-up.png` where walls can go up, `furniture/` cut pieces over their shadows plus `furniture.json` (`{name, file, x, y, foot}`, top-left positions back to front), and the building kit in `kit/`; it returns 409 while the room is being made or failed. In the `layers:` JSON, a piece's `shadow.f` is how much the floor is darkened: draw black at alpha `1 - f/255` where `f > 0`, not as a picture.
- Optional `tile_size` (16, 24, 32, 48, 64) sets the top-down building-kit tile size or the isometric/oblique drawing scale; the room picture stays on 32px cells for a top-down room. Optional `project_id` files the finished room in the selected project; if omitted, PixelLab uses the account's auto-add setting. Pass a project only when the user requested that context.
- Poll `get_room(room_id=...)`/`GET /rooms/{room_id}` through completion. It returns progress, painted art/downloads and, after extraction, named movable pieces and a website room-editor link. Verify requested floor shape, doors, view and output stage; a painted room does not prove cutouts are ready. Use the returned links rather than constructing room/map endpoints or promising automated map placement of room pieces. Deleting a room is destructive: it is refused while a cut is running or a saved arrangement uses its pieces, and needs explicit approval.

## Shared settings

- `no_background: false` for every scene and background; `true` for a building sprite.
- Match a set using the selected route's supported style/reference fields (`style-reference.md`); distinguish appearance from layout references. For Pro sizes/candidate bands see `create-image-pro.md` rather than assuming every canvas is supported.
- For an approved PixFlux pass matching a set's palette, use its approved palette image in `color_image_url` (or `color_image_base64` for a local image). A Pro output can supply that palette when Pro was already selected; creating one is not required.
- Several requested regions/screens may share their approved anchor and palette. Seed selection remains the global workflow's decision.
- Add only exclusions that fit the request: a subjectless game backdrop may exclude figures/UI/text; a story scene containing a party keeps that party; a requested sign, labeled map or framed vignette keeps those elements.

## Battle and level backgrounds

- Fighters need somewhere to stand: `open flat <ground type> along the bottom third for fighters` naming the ground (street, marble floor, cave floor, stone ledge). Without it they stand on clutter; put clutter in the middle and back.
- A few landmarks and one light story (moonlight, torches, a portal) help readability. Palette contrast and horizon height should fit the requested foreground/game view.
- Review requested standing space, subjects/text, and landmark edges against the actual brief.
- For unwanted seams or mirrored artefacts in wide images, propose a supported scoped inpaint on the selected surface. Use `no reflections, no mirrored shapes` only when the scene does not require them. If Pro Flash was selected, its `context_image` and `bounding_box` requirements are in `pro-flash.md`.

## Backdrops, story pictures and maps

- **Hub or menu backdrop:** say where the empty space must be and keep UI and button areas calm. If separately clickable props require a clean plate, propose that additional output and its cost. A supported edit of the approved furnished room can request `the same room, empty, without <props>` while preserving its layout; use the selected route's actual image/reference fields.
- **Story picture:** one moment, one focal subject, foreground/midground/background, warm light against cold shadow.
- **Region map:** name the requested projection and readable paths; exclude labels/UI only when an unlabeled map is wanted.
- **Independently placeable buildings:** a shared panorama can merge their silhouettes. If separate sprites are required, plan an empty backdrop and individual building outputs; a requested city panorama remains one scene.
- **Dark scenes read as mud.** Add a named light that picks out the main shapes (`pale moonlight through a tall window, a few candles on the table, so the table, chairs and pillars read clearly`).
- **Unwanted fake letters on banners/signs:** for an unlabeled backdrop, offer blank cloth/signs; preserve requested writing and disclose failures to render it accurately.
- **Framed vignettes:** `straight-on front view of a room filling the whole frame edge to edge, no borders`.

## Buildings

- For independently placeable buildings use one building per call; candidate behavior/review follows `create-image-pro.md` and `reviewable-candidates.md`.
- Side-view projection drifts to isometric, even with PixFlux `view: "side"`: start with `front view pixel art, flat side elevation, not isometric, sitting on a flat ground line`.
- For an isolated building ask for transparent empty margins, excluding people/text only when absent from the brief. A cropped roof can be corrected with a supported edit naming a smaller fit and preserved design/ground position.
- Give it materials plus one signature feature (a forge glow, a sign shape without letters).
- **Requested upgrade tiers** can use the previous approved tier as the selected supported edit's source so the silhouette carries over: `grow this <tier N> into <tier N+1>: <changes>, same pixel art style and palette`. Independent text-only generations risk unrelated buildings; inspect continuity before using a tier as the next source.
- A hard-projection top-down or south-facing building follows `style-reference.md` instead.
