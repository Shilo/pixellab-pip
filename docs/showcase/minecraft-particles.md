# Minecraft-Style 8×8 Particles

Last reviewed: 2026-12-11.

<table>
  <tr>
    <td><a href="minecraft-particles/pro-flash-32px-variety.png"><img src="minecraft-particles/pro-flash-32px-variety-preview.png" alt="Sixteen different Minecraft-style particles on a 4×4 sheet."></a></td>
    <td><a href="minecraft-particles/pro-flash-32px-padded.png"><img src="minecraft-particles/pro-flash-32px-padded-preview.png" alt="Sixteen Minecraft-style particles with a one-pixel transparent inset around every cell."></a></td>
  </tr>
  <tr>
    <td><a href="minecraft-particles/pro-flash-16px-lineless.png"><img src="minecraft-particles/pro-flash-16px-lineless-preview.png" alt="Four lineless Minecraft-style particles: orange cinder, cyan spark, gray smoke, and blue splash."></a></td>
    <td><a href="minecraft-particles/create-image-pro-16px-named.png"><img src="minecraft-particles/create-image-pro-16px-named-preview.png" alt="One selected Pro candidate with amber ember, cyan spark, violet smoke, and sea-green droplet."></a></td>
  </tr>
</table>

Use **Pro Flash at 32×32** for sixteen varied particles, **Pro Flash at 16×16** for one set of four named particles, or **Create Image Pro at 16×16** to choose among many takes of four named particles. Every particle cell is 8×8. The gallery images are nearest-neighbor enlargements. Select an image to open its native transparent PNG.

## MVP prompts

Copy one prompt below and use the model and canvas size in its heading. Enable `no_background: true` for every route. Each cell is 8×8.

### Pro Flash 32×32 · Open variety

```text
4x4 sheet of 8x8 original Minecraft-style particles. Different silhouettes, colors and densities. Tiny unoutlined flat pixel clusters with transparent padding.
```

### Pro Flash 32×32 · Full one-pixel padding

```text
Original Minecraft-style particle sprites. 4x4 sheet of separate 8x8 cells. Every particle has a different shape, color and density, never a recolor of another. Draw each as a tiny unoutlined cluster of a few flat square pixels, with one clear pixel of transparent padding. Avoid repeating crosses or diamond bursts. Transparent background, no text, no glow.
```

### Pro Flash 16×16 · Four lineless particles

```text
16x16 particle texture, four 8x8 cells in a 2x2 layout. Top left orange cinder, top right pale cyan spark, bottom left gray smoke puff, bottom right pale blue splash. Unoutlined clusters of solid square pixels on alpha. At most four flat colors per cluster. Separate cells with transparent space.
```

### Create Image Pro 16×16 · Four named particles

```text
Four separate tiny pixel particles in a 2 by 2 sprite sheet on a 16 by 16 pixel canvas. Each 8 by 8 cell holds one centered particle with a clear 1 pixel border. Top left amber ember, top right cyan electric spark, bottom left violet smoke puff, bottom right sea green droplet. Flat colors, hard pixel edges, transparent background. No labels or lines.
```

## Replay details

Create original Minecraft-style particle sprites with varied silhouettes, colors, and densities. The examples use short or specified prompts on transparent sheets. The source input for every call was text. No reference images, palettes, or explicit seeds were sent.

### Pro Flash 32×32 · Short variety prompt

Use this prompt when the model can choose the effects. It sets the 4×4 layout, asks for different silhouettes, colors, and densities, and requests lineless art. The selected sheet has 16 distinct silhouettes with no seam contacts. Twelve cells have a full one-pixel transparent inset.

[Native PNG](minecraft-particles/pro-flash-32px-variety.png) · [Replay blueprint](minecraft-particles/pro-flash-32px-variety.blueprint.json)

```json
[
  {
    "POST /v2/create-image-pro-flash": {
      "description": "4x4 sheet of 8x8 original Minecraft-style particles. Different silhouettes, colors and densities. Tiny unoutlined flat pixel clusters with transparent padding.",
      "image_size": {
        "width": 32,
        "height": 32
      },
      "no_background": true
    }
  },
  {
    "TASK": {
      "instruction": "Poll the job and inspect the processed PNG output. Verify sixteen populated 8×8 cells, transparent space, distinct silhouettes, and no orthogonal or diagonal contacts across interior cell boundaries. Save the selected sheet unchanged as pro-flash-32px-variety.png. Create pro-flash-32px-variety-preview.png by enlarging the PNG 8× with nearest-neighbor sampling and retaining its alpha.",
      "outputs": [
        "pro-flash-32px-variety.png",
        "pro-flash-32px-variety-preview.png"
      ],
      "verify": "The native PNG is 32×32 with exact 8×8 cells and matches the API PNG byte for byte. The display PNG is an integer enlargement that preserves every source pixel and transparency."
    }
  }
]
```

### Pro Flash 32×32 · One-pixel inset

Use this prompt when every particle needs clearance inside its cell. It explicitly requests one transparent pixel and discourages repeated crosses and diamond bursts. All 16 selected cells have distinct silhouettes and a full one-pixel inset. Thirteen cells use four or fewer visible colors.

[Native PNG](minecraft-particles/pro-flash-32px-padded.png) · [Replay blueprint](minecraft-particles/pro-flash-32px-padded.blueprint.json)

```json
[
  {
    "POST /v2/create-image-pro-flash": {
      "description": "Original Minecraft-style particle sprites. 4x4 sheet of separate 8x8 cells. Every particle has a different shape, color and density, never a recolor of another. Draw each as a tiny unoutlined cluster of a few flat square pixels, with one clear pixel of transparent padding. Avoid repeating crosses or diamond bursts. Transparent background, no text, no glow.",
      "image_size": {
        "width": 32,
        "height": 32
      },
      "no_background": true
    }
  },
  {
    "TASK": {
      "instruction": "Poll the job and inspect the processed PNG output. Verify sixteen populated 8×8 cells with distinct silhouettes and one fully transparent pixel along every edge of every cell. Save the selected sheet unchanged as pro-flash-32px-padded.png. Create pro-flash-32px-padded-preview.png by enlarging the PNG 8× with nearest-neighbor sampling and retaining its alpha.",
      "outputs": [
        "pro-flash-32px-padded.png",
        "pro-flash-32px-padded-preview.png"
      ],
      "verify": "The native PNG is 32×32 with exact 8×8 cells and matches the API PNG byte for byte. The display PNG is an integer enlargement that preserves every source pixel and transparency."
    }
  }
]
```

### Pro Flash 16×16 · Four named lineless particles

Name one effect per quadrant when you need four specific sprites. The phrase “Unoutlined clusters of solid square pixels on alpha” guided the style. The original PixelLab PNG already had no visible near-black pixels. All four effects fit a 6×6 visible footprint within their 8×8 cells. The prompt's four-color limit was exceeded.

[Native PNG](minecraft-particles/pro-flash-16px-lineless.png) · [Replay blueprint](minecraft-particles/pro-flash-16px-lineless.blueprint.json)

```json
[
  {
    "POST /v2/create-image-pro-flash": {
      "description": "16x16 particle texture, four 8x8 cells in a 2x2 layout. Top left orange cinder, top right pale cyan spark, bottom left gray smoke puff, bottom right pale blue splash. Unoutlined clusters of solid square pixels on alpha. At most four flat colors per cluster. Separate cells with transparent space.",
      "image_size": {
        "width": 16,
        "height": 16
      },
      "no_background": true
    }
  },
  {
    "TASK": {
      "instruction": "Poll the job and inspect the processed PNG output. Verify four populated transparent 8×8 cells, the requested quadrant order, and no orthogonal or diagonal contacts across cell boundaries. Inspect the silhouettes for unwanted dark outlines. Save the selected sheet unchanged as pro-flash-16px-lineless.png. Create pro-flash-16px-lineless-preview.png by enlarging the PNG 16× with nearest-neighbor sampling and retaining its alpha.",
      "outputs": [
        "pro-flash-16px-lineless.png",
        "pro-flash-16px-lineless-preview.png"
      ],
      "verify": "The native PNG is 16×16 with exact 8×8 cells and matches the API PNG byte for byte. The display PNG is an integer enlargement that preserves every source pixel and transparency."
    }
  }
]
```

### Create Image Pro 16×16 · Named effects batch

Use Create Image Pro when you want to choose among variations of four named effects. One call returned 64 candidate sheets, and all passed the structural seam check. Some candidates rendered the smoke or droplet ambiguously. The shown candidate was selected by visual inspection. The requested full one-pixel inset did not hold across all cells.

[Native PNG](minecraft-particles/create-image-pro-16px-named.png) · [Replay blueprint](minecraft-particles/create-image-pro-16px-named.blueprint.json)

```json
[
  {
    "POST /v2/generate-image-v2": {
      "description": "Four separate tiny pixel particles in a 2 by 2 sprite sheet on a 16 by 16 pixel canvas. Each 8 by 8 cell holds one centered particle with a clear 1 pixel border. Top left amber ember, top right cyan electric spark, bottom left violet smoke puff, bottom right sea green droplet. Flat colors, hard pixel edges, transparent background. No labels or lines.",
      "image_size": {
        "width": 16,
        "height": 16
      },
      "no_background": true
    }
  },
  {
    "TASK": {
      "instruction": "Poll the job and inspect the processed PNG output. Check every candidate for four populated transparent 8×8 cells and no orthogonal or diagonal contacts across cell boundaries. Select one sheet that clearly depicts the four requested effects in quadrant order. Save the selected sheet unchanged as create-image-pro-16px-named.png. Create create-image-pro-16px-named-preview.png by enlarging the PNG 16× with nearest-neighbor sampling and retaining its alpha.",
      "outputs": [
        "create-image-pro-16px-named.png",
        "create-image-pro-16px-named-preview.png"
      ],
      "verify": "The native PNG is 16×16 with exact 8×8 cells and matches the API PNG byte for byte. The display PNG is an integer enlargement that preserves every source pixel and transparency."
    }
  }
]
```

## Reuse the prompts

- For the short 32×32 Pro Flash example, replace `Minecraft-style` with your style while keeping the 4×4 grid and 8×8 cells. Use the padded prompt when all four cell edges need clearance.
- For either 16×16 route, replace the four named effects and keep the quadrant assignments. To build a varied atlas from Create Image Pro, name a different set of four effects in each batch, then select sheets that clearly match those assignments.
- Check the 8×8 seams and silhouettes before exporting. Crop on the 8-pixel grid for standalone PNGs so the original sprite pixels and cell padding are preserved. All showcased PNGs were verified as textures. In-game rendering was untested.

See the [research spike](../pixellab/minecraft-8px-particles.md) for the Minecraft asset audit, candidate counts, and larger-canvas experiments.
