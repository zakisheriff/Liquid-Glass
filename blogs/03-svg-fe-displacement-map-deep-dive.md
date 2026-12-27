---
title: "Inside feDisplacementMap: Encoding 2D Vector Fields into 8-Bit RGBA Channels"
slug: "svg-fe-displacement-map-deep-dive"
date: "2026-12-01"
category: "Optical Physics"
track: "Track 1: Optical Physics & Refraction Engine"
readingTime: "2 min read"
summary: "How Liquid Glass packs signed 2D refraction vectors into 8-bit PNG data URLs for SVG feDisplacementMap without clipping or quantization banding."
tags: ["svg", "feDisplacementMap", "rgba", "shaders", "displacement"]
author: "Zaki Sheriff"
---

SVG's `<feDisplacementMap>` filter is one of the oldest and most underused primitives in web graphics. Given a source graphic `in` and a displacement map `in2`, it shifts every pixel $(x, y)$ by:

$$P'(x, y) = P\left(x + \text{scale} \cdot \left(X(x, y) - 0.5\right),\; y + \text{scale} \cdot \left(Y(x, y) - 0.5\right)\right)$$

where $X(x, y)$ and $Y(x, y)$ are normalized $[0, 1]$ values read from two color channels (typically `R` and `G`).

Because `R` and `G` are 8-bit integers ($0\text{–}255$), neutral zero displacement sits at `128` (or `127.5` in continuous space, which rounds to `128`). In `src/engine/refraction.ts`, encoding the ray-traced `(dx, dy)` field cleanly into 8-bit channels requires careful normalization and precision control.

## Normalization by `max`

During `bake()`, we track the largest absolute displacement across the entire shape:

```ts
if (Math.abs(vx) > max) max = Math.abs(vx);
if (Math.abs(vy) > max) max = Math.abs(vy);
```

Why track `max` dynamically instead of hardcoding `scale = 50`?
- If `scale` is too small, strong rim vectors get clipped at `0` or `255`, flattening the refraction.
- If `scale` is too large, gentle interior magnification only uses a tiny range around `128 ± 5`, causing visible 8-bit quantization steps ("stair-stepping").

By setting `scale = max` on `<feDisplacementMap>` and mapping each pixel via `128 + (dx[i] / max) * 127`, we use the full 8-bit dynamic range `[1, 255]` for every shape.

## Separate `maxX` and `maxY` for Anisotropic Lenses

A custom lens can magnify differently on each axis (`zoomX` vs. `zoom`). When `box` units are used (for lenses drawn from a copy in Safari and Firefox), `bake()` tracks `maxX` and `maxY` independently and maps them to normalized box-fraction scales (`scaleX = maxX / W`, `scaleY = maxY / H`).

## Why Neutral `128` Matters

Every interior pixel that isn't displaced must be filled with `rgb(128, 128, 0)` (or `rgba(128, 128, 0, 255)`). Remember `128 / 255 ≈ 0.50196`, which is `+0.00196 * scale`—a sub-pixel bias of less than `0.1 px` for typical `scale < 40`. When `feDisplacementMap` runs on `SourceGraphic` or `BackgroundImage`, `fillPixels()` initializes the buffer in one `Uint32Array.fill()` pass so the interior is guaranteed uniform and zero-cost to compute.

## The `color-interpolation-filters="sRGB"` Requirement

By default, SVG filters operate in `linearRGB` color space! If you encode `128` into a PNG and the browser converts it from sRGB to linearRGB before reading `R` and `G`, `0.5` becomes `0.214`—shifting your entire image diagonally!

Setting `color-interpolation-filters="sRGB"` on the `<filter>` element is mandatory so the browser reads the raw byte values linearly as vector components.
