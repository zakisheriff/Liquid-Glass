---
title: "Curl Physics: How a Lens Rim Wraps Icons Around Its Edge"
slug: "curl-physics-for-tab-bar-lenses"
date: "2026-12-01"
category: "Optical Physics"
track: "Track 1: Optical Physics & Refraction Engine"
readingTime: "2 min read"
summary: "How the rim of a lifted tab bar lens bends an icon in two stages, and the baked curl option for your own lenses."
tags: ["curl", "tab-bar", "lens", "refraction", "ios26"]
author: "Zaki Sheriff"
---

Drag the pill in `GlassNav` slowly over an icon and watch the edge. The icon does not simply get bigger. It bends along the rim, squeezes, and wraps round the end of the droplet before it appears in the middle.

A single magnification cannot do that. It takes a rim that bends light hard, close to the edge.

## Two Bends, One After the Other

The lens shader bends each point twice. First it steps inward along the edge, then it looks at where that landed and bends again:

```glsl
vec2 a = q - f.yz * bendAt(inside, uBody.y, uBody.x);
vec3 g = roundBox(a, uHalf, uHalf.y);
vec2 b = a + leaning(g, a) * bendAt(max(-g.x, 0.0), uWarp.y, uWarp.x);
```

The second bend pushes the other way, along a direction that leans toward the lens's centre. The two together produce the wrap: near the rim the picture folds back on itself, and a few pixels further in it is calm again.

## The Items Bend Separately

What sits behind the lens and what is drawn on the bar are bent by different amounts. The page and the bar go through one bend. The icons and labels go through another, with their own magnification, so an icon keeps its shape in the middle of the lens while the bar behind it curves away at the sides.

That separation is also what keeps the selected icon sharp. It is drawn from a copy made at twice the pixel density or more, not enlarged from the screen.

## Curl for Your Own Lenses

If you build a lens with `useRefraction`, the baked SVG path has a `curl` option with a similar effect. It is described by three functions in `src/engine/refraction.ts`:

- `curlPull` decides how far inward a point near the rim looks, using a quarter-circle falloff.
- `curlReach` looks slightly outward in the band just inside the rim, so an icon that is half covered does not lose a slice.
- `curlRay` combines them, and offsets red and blue for the colour split.

No built-in component uses this path any more, but it is still there for custom work.
