# Minecraft 8×8 Particle Generation Research Spike

Last reviewed: 2026-12-11.

Minecraft Bedrock uses 8×8 cells for many small particles. In Java 1.21.8, 8×8 was the most common size among the shipped particle PNGs, with 106 of 253 files. Use 8×8 for compact sprites such as sparks, droplets, embers, and smoke puffs. The dimensions of the source texture, the visible cluster inside it, and the size of the rendered particle in the world are separate choices.

Pro Flash at 32×32 gave the best balance of grid consistency and open-ended variety in this spike. Use Pro Flash at 16×16 to get one four-particle sheet, or Create Image Pro at 16×16 to choose from variations on four named effects. The showcase has [copy-ready MVP prompts](../showcase/minecraft-particles.md#mvp-prompts), native PNGs, and replay blueprints for each workflow.

## What Minecraft ships

### Java Edition

The [Java 1.21.8 client archive](https://piston-data.mojang.com/v1/objects/a19d9badbea944a4369fd0059e53bf7286597576/client.jar) was downloaded from Mojang and checked against the SHA-1 in its [version metadata](https://piston-meta.mojang.com/mc/game/version_manifest_v2.json). The audit decoded every PNG under `assets/minecraft/textures/particle/` and resolved selected `assets/minecraft/particles/*.json` texture references against those files.

| PNG dimensions | Files |
| --- | ---: |
| 8×8 | 106 |
| 32×32 | 53 |
| 16×16 | 51 |
| 5×5 | 26 |
| 3×3 | 12 |
| 8×7 | 3 |
| 13×13 | 1 |
| 18×126 | 1 |

These counts describe texture files. Multiple particle definitions can reuse the same texture or frame sequence. All 106 8×8 files used binary alpha, and 101 used four or fewer visible RGB colors.

| Particle definition | Texture size | What the files show |
| --- | --- | --- |
| Flame and small flame | 8×8 | Share one flame sprite with a 4×8 visible cluster, 22 opaque pixels, and four colors |
| Smoke, large smoke, and poof | 8×8 | Share eight single-color frames, listed from the denser puff to the smallest speck |
| Critical hit | 8×8 | One sprite with a 7×7 visible cluster and two colors |
| Electric spark | 8×8 | Uses the glow sprite, with 17 opaque pixels |
| Rain | 8×8 | References four splash sprites, each with one to three visible pixels |
| Cozy campfire smoke | 16×16 | References 12 frames |
| Explosion | 32×32 | References 16 frames. The first frame occupies only 6×6 visible pixels |

Java loads particle sprites into an atlas. The particle JSON names the textures, and the client particle implementation determines how to use them. For a resource-pack replacement, use the existing sprite IDs and check for shared references before replacing a file. For a new Fabric particle, register the type and its client provider, then supply the texture list and PNGs. [Mojang's atlas documentation](https://www.minecraft.net/en-us/article/minecraft-java-edition-1-19-3), [Fabric particle guide](https://docs.fabricmc.net/develop/rendering/particles/creating-particles)

### Bedrock Edition

Mojang's [sample particle atlas](https://github.com/Mojang/bedrock-samples/blob/main/resource_pack/textures/particle/particles.png) decodes to 128×128 RGBA. Microsoft's torch-flame example samples an 8×8 rectangle at `(0, 24)` and changes the camera-facing billboard size over the particle's life. Basic smoke uses eight 8×8 frames from the top row, starting at `(56, 0)` and stepping left by 8 pixels. Reading that row in playback order gives 29, 20, 14, 11, 8, 4, 2, and 1 nontransparent pixels. The smoke definition stretches the sequence across each particle's lifetime and tints the sprite at runtime. [Flame example](https://learn.microsoft.com/en-us/minecraft/creator/reference/content/particlesreference/particlesintroduction?view=minecraft-bedrock-stable), [Smoke definition](https://learn.microsoft.com/en-us/minecraft/creator/reference/content/particlesreference/examples/smoke_particle?view=minecraft-bedrock-stable)

For a custom effect, the resource-pack JSON under `particles/` points to the texture and defines emission, motion, lifetime, tint, and billboard orientation. For an original packed strip of four 8×8 frames, use a 32×8 texture, an 8×8 UV rectangle, and a horizontal flipbook step of 8 texels. Use the actual texture dimensions in JSON. The Snowstorm tutorial shows a scaled view of the vanilla atlas. [Microsoft's resource-pack and Snowstorm guide](https://learn.microsoft.com/en-us/minecraft/creator/documents/particleeffects?view=minecraft-bedrock-stable)

For original sprites at this scale, use a readable cluster, a small palette, and transparency. Use the emitter to handle travel and timing. Use ordered sprite frames when the shape itself needs to change as the particle ages.

## PixelLab workflow

Start with Pro Flash, `POST /v2/create-image-pro-flash`, at `image_size: {"width": 16, "height": 16}` and `no_background: true`. Ask for four tiny effects in four quadrants. Check the processed `images` PNG, then split along x=8 and y=8 if you need standalone textures. Each crop is exactly 8×8 and keeps the original pixel grid. [PixelLab REST v2 schema](https://api.pixellab.ai/v2/openapi.json)

> 2x2 sheet, four 8x8 pixel particles. Amber ember top left, cyan spark top right, violet smoke bottom left, sea green droplet bottom right. Transparent gaps, flat hard pixels.

Inspect at integer zoom and at native size. Check that every quadrant contains its requested effect and transparent pixels, that no effect crosses a quadrant boundary, and that no labels, lines or stray pixels were introduced. An effect can touch its cell edge and still be valid. PixelLab's canvas settings control the total canvas. The prompt guides placement, so a visually bad sheet still fails even when the dimensions match.

The image routes compared here document a 16×16 minimum for BitForge, Pixen, Create Image Pro and Pro Flash. Pro Flash lists 16×16 as experimental. PixFlux documents a minimum area of 32×32. The procedural `/vfx` route targets finished animated effects and exposes no fixed 8×8 output canvas. No vanilla textures or other image inputs were sent in these trials. [PixelLab REST v2 schema](https://api.pixellab.ai/v2/openapi.json)

### Live comparison

All 11 calls asked for transparent 16×16 PNGs. The first comparison gave each of four routes the same single-spark description and the same longer four-particle layout description. Pixen used low detail and a lineless style. BitForge used the same options plus flat shading and 18% coverage on the single-spark call. Three follow-up Pro Flash calls repeated the original layout, shortened the prompt, and changed the four subjects in the shortened prompt. Calls used fresh random seeds.

| Route | Single-spark trial | 2×2 sheet trials |
| --- | --- | --- |
| BitForge | One spark occupied 13×14 pixels | One large shape crossed the quadrant boundaries |
| Pixen | One spark occupied 12×11 pixels | One large ember crossed the quadrant boundaries |
| Pro Flash | One spark exceeded the 8×8 box | Four calls returned one processed sheet each. All four put the requested motifs in separate quadrants |
| Create Image Pro | 15 of 64 candidates fit an 8×8 box, including seven that fit 6×6 | All 64 candidates in one call passed the quadrant separation check. Visual review showed variations of the same four motifs, with some ambiguous smoke or droplet shapes |

The longer layout requested a one-pixel transparent border around every particle. None of the compared sheets met that extra clearance condition in all four cells. The shorter prompt asks for transparent gaps, which is enough for this crop-and-verify workflow. The eight selected Pro Flash cells all use binary alpha and contain between 18 and 30 opaque pixels.

Use Pro Flash for a small set with one result to review. It cost about $0.024 per sheet in this run. Use Create Image Pro with the same 2×2 structure for a batch of variations and budget time to curate them. The Pro sheet call returned 64 options for about $0.081. The single-spark approach requires rejecting most candidates or accepting a larger texture. Across all routes the experiment spent about $0.316 in API-reported credit charges. These are observed results for the tested inputs. The output sheets were verified as PNGs and were not tested inside Minecraft.

### Candidate pass counts across all sheet trials

The pass check requires the exact canvas size, visible art and transparency in every 8×8 cell, and no orthogonal or diagonal pixel contact across an interior cell boundary. It measures grid consistency independently of style and semantic variety. Counts are successful sheets divided by returned sheet candidates. Repeated candidates in one call share the same prompt, so these figures should not be read as rates from independent calls. A dash indicates an untested combination.

| Route | 16×16 canvas | 32×32 canvas | 128×128 canvas | 256×256 canvas |
| --- | ---: | ---: | ---: | ---: |
| Pro Flash | 7/8 | 2/2 | 0/1 | 0/1 |
| Create Image Pro | 135/192 | 0/64 | 0/4 | 0/2 |
| Pixen | 0/1 | — | 0/1 | — |
| PixFlux | — | — | 0/1 | — |
| BitForge | 0/1 | — | — | — |

The three 16×16 Create Image Pro calls passed 64/64 with named effects, 63/64 with short open-variety wording, and 8/64 with longer open-variety wording. The short open-variety call often repeated one motif across all four quadrants. For a larger varied set, change the four named effects between calls and verify both placement and identity before packing.

## Unspecified variety and larger atlases

For a short prompt that lets the model choose the motifs, the best small-sheet route in this test was Pro Flash with a 32×32 canvas and `no_background: true`. This prompt produced 16 occupied 8×8 cells, 16 distinct alpha silhouettes, and no orthogonal or diagonal contacts across seams. Twelve cells had a one-pixel transparent inset.

> 4x4 sheet of 8x8 original Minecraft-style particles. Different silhouettes, colors and densities. Tiny unoutlined flat pixel clusters with transparent padding.

A second Pro Flash prompt requested a clear pixel of padding and explicitly discouraged repeating crosses or diamond bursts. All 16 cells in that result had the one-pixel inset. On Create Image Pro, the same longer 4×4 instruction produced 64 candidates at 32×32 and none populated all 16 cells. A short 2×2 Create Image Pro prompt produced 63 usable grids out of 64, but tended to repeat one motif within each sheet. Inspect visual variety as well as the grid.

The best larger result came from Create Image Pro, `POST /v2/generate-image-v2`, on a 256×256 canvas with `no_background: true` and this text-only prompt.

> 256x256 transparent sprite sheet of original Minecraft-style particle textures. Pack exactly 32 columns by 32 rows of 8x8 cells, edge to edge. Each cell contains one different isolated particle, at most 6x6 visible pixels. Vary silhouette, color, texture, and pixel density freely across the sheet. Use tiny unoutlined square-pixel clusters with a few flat colors. Transparent gaps between particles. No frames, labels, drawn grid, or glow.

| Route and canvas | Occupied cells | Orthogonal contacts across 8px seams |
| --- | ---: | ---: |
| Create Image Pro, 256×256 | 1,005 of 1,024 | 0 |
| Create Image Pro, 256×256 with shorter wording | 903 of 1,024 | 3,113 |
| Pro Flash, 256×256 | 731 of 1,024 | 935 |
| Create Image Pro, 128×128, four candidates | 254–255 of 256 | 1,158–1,486 |
| Pro Flash, 128×128 | 256 of 256 | 1,065 |
| Pixen, 128×128 | 248 of 256 | 1,736 |
| PixFlux, 128×128 | 186 of 256 | 555 |

An occupied cell merely contains visible pixels. It can still cut through a particle. The stronger 256×256 Create Image Pro result also had two diagonal contacts, 19 blanks, and 495 exact alpha silhouettes among the occupied cells, after ignoring position within the cell. The shorter prompt lost the intended grid, so the large result should be inspected each time.

To produce a clean 128×128 atlas from that result, 256 whole 8×8 source cells were selected and packed losslessly. Every selected cell had a distinct tight alpha silhouette, binary alpha, a one-pixel transparent inset, between 3 and 36 opaque pixels, and at most four visible RGB colors. All exported cells matched their source pixels. This process preserves small, readable textures and removes exact silhouette duplicates. Some related forms remain.
