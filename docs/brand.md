# PixelLab Pip brand assets

Use these files to link to PixelLab Pip, feature it in a project, or write about it.

## Logos

The logo has its own plum background, so it works on light and dark pages.

| Preview | Best for | Download |
| --- | --- | --- |
| <img src="brand/pixellab-pip-logo.png" alt="PixelLab Pip logo" width="128"> | Marketplace listings, avatars and square links | [PNG 512 px](https://raw.githubusercontent.com/Shilo/pixellab-pip/main/docs/brand/pixellab-pip-logo.png) · [256 px](https://raw.githubusercontent.com/Shilo/pixellab-pip/main/docs/brand/pixellab-pip-logo-256.png) |

## Icons

The mascot sprites have transparent backgrounds.

| Preview | Best for | Download |
| --- | --- | --- |
| <img src="showcase/pip/pip.gif" alt="Pip mascot idle animation" width="68"> | README headers and project pages | [Animated GIF, 34 × 54 px](https://raw.githubusercontent.com/Shilo/pixellab-pip/main/docs/showcase/pip/pip.gif) |
| <img src="showcase/pip/pip.png" alt="Pip mascot" width="68"> | Places that need a still image | [PNG, 34 × 54 px](https://raw.githubusercontent.com/Shilo/pixellab-pip/main/docs/showcase/pip/pip.png) |

## Social preview

The GitHub repository uses this 1280 × 640 image. [Download PNG](https://raw.githubusercontent.com/Shilo/pixellab-pip/main/docs/brand/og.png).

<img src="brand/og.png" alt="Pip the corgi beside the name PixelLab Pip and the line An unofficial agent skill for PixelLab" width="640">

## Colors

| Name | Hex | Use |
| --- | --- | --- |
| Plum | `#742C56` | Logo and social preview backgrounds |
| Dark Plum | `#461632` | Logo and social preview borders |
| Honey Tan | `#C28C50` | Pip's fur |
| Cream | `#E4D2B5` | Pip's muzzle and chest, and the description on the social preview |
| Collar Blue | `#3F9ABE` | Pip's collar |

## Link to PixelLab Pip

Save the 256 px logo in your site's `/brand/` folder.

```html
<a href="https://github.com/Shilo/pixellab-pip">
  <img src="/brand/pixellab-pip-logo-256.png" alt="PixelLab Pip" width="128" height="128">
</a>
```

For a compact link, use the mascot and keep its edges sharp.

```html
<a href="https://github.com/Shilo/pixellab-pip">
  <img src="/brand/pip.png" alt="PixelLab Pip" width="34" height="54" style="image-rendering: pixelated">
</a>
```

## Usage guidelines

- Write **PixelLab Pip** for the full name and **Pip** for the mascot. Use `pixellab-pip` for the skill and repository.
- Leave at least the width of one of Pip's ears clear around the artwork.
- Keep the proportions and colors intact. Don't stretch, rotate, recolor or add effects to the artwork.
- Enlarge the sprites by whole numbers without smoothing so the pixels stay sharp.
- Don't use the artwork as your own mark or suggest that PixelLab Pip endorses or sponsors your project. Pip is unofficial, so don't present it as PixelLab's own product either.

PixelLab Pip uses the [MIT license](../LICENSE). For questions about the artwork, [open an issue](https://github.com/Shilo/pixellab-pip/issues/new).

---

## Maintaining the brand artwork

Pip is a small corgi scout. The [mascot design note](pip-mascot.md) covers the character, and the [showcase page](showcase/pip-mascot.md) covers how the sprite was made.

The logo places the mascot sprite on a plum square with a dark plum border. Keep the 512 px and 256 px files in [brand/](brand/) in step.

The social preview's master is [brand/og.svg](brand/og.svg), with its lettering converted to paths. After editing it, export the PNG from the repository root.

```sh
npx @resvg/resvg-js-cli docs/brand/og.svg docs/brand/og.png
```

Then upload that exact PNG under **Settings → General → Social preview** on GitHub.
