---
title: "Why Circular Arcs Look Cheap: The Math of Convex Squircle Bevels"
slug: "convex-squircle-bevel-math"
date: "2026-12-01"
category: "Optical Physics"
track: "Track 1: Optical Physics & Refraction Engine"
readingTime: "2 min read"
summary: "Why Liquid Glass uses a fourth-power squircle height profile h(t) = (1 - (1 - t)^4)^(1/4) instead of circular or parabolic bevels."
tags: ["squircle", "bevel", "geometry", "optics", "refraction"]
author: "Zaki Sheriff"
---

If you model a glass button's edge as a simple circular arc or a linear chamfer, the refraction looks artificial immediately. A linear chamfer produces a harsh, faceted kink where the bevel meets the flat face. A circular arc has a gentler transition, but its curvature is constant—meaning the refraction bends abruptly at the inner boundary where the flat center begins.

Apple's hardware and iOS 26 Liquid Glass surfaces rely on **curvature continuity** ($G^2$ and $G^3$ smoothness). For baked glass, `bevelProfile()` in `src/engine/refraction.ts` models the bevel height as a **convex squircle** (a superellipse of exponent $4$):

$$h(t) = \left(1 - (1 - t)^4\right)^{1/4}$$

where $t \in (0, 1]$ is the normalized distance inward from the outer edge ($t = d / \text{bezel}$).

## Comparing the Derivative

Let's look at the slope $h'(t)$ of this curve:

```ts
const t = Math.max(0.002, i / (N - 1));
const q = 1 - t;
const base = 1 - q ** 4;
const height = base ** 0.25;
const slope = q ** 3 / Math.max(1e-4, base ** 0.75);
```

At the two endpoints of the bevel:
- **At the outer edge ($t \to 0$, $q \to 1$)**: `base` approaches `0`, so `slope` shoots steeply upward. Grazing rays hit the rim at a high incident angle $\theta_i$, producing a crisp, bright compression of the background right at the silhouette.
- **At the inner shoulder ($t \to 1$, $q \to 0$)**: $q^3$ approaches `0` cubically! Not only does the slope hit zero, its *first and second derivatives* also hit zero. That means there is no visible seam where the curved bevel meets the flat glass face.

## Why `t` Starts at `0.002`

Notice `Math.max(0.002, i / (N - 1))`. At exact $t = 0$, $1 - (1 - 0)^4 = 0$, which would divide by zero in `q ** 3 / base ** 0.75`. Clamping `t` to `0.002` keeps the edge ray finite while preserving a near-vertical tangent for maximum rim refraction.

## Where the Library Uses a Rounded Shoulder Instead

A squircle bevel concentrates its bending near the outer rim. The built-in components bend more gradually, so they pass `dome: true` to `useRefraction` and are drawn by the WebGL2 engine. There the shoulder is a quarter circle:

```glsl
float bendAt(float inside, float bevel, float amount) {
  float u = 1.0 - clamp(inside / bevel, 0.0, 1.0);
  return amount * (1.0 - sqrt(max(1.0 - u * u, 0.0)));
}
```

The bend is strongest at the edge and reaches zero where the flat face begins, so there is no seam. The outline is smoothed too: `roundBox()` blends the corner into the straight side instead of switching from one to the other, which keeps highlights from kinking as they travel round a corner.

Use the baked squircle for a small shape that needs a crisp, tight rim in Chromium. Use `dome: true` for everything else.
