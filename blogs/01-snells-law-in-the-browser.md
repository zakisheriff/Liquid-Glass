---
title: "Ray-Tracing Snell's Law in the Browser: How Liquid Glass Computes Displacement Maps"
slug: "snells-law-in-the-browser"
date: "2026-12-01"
category: "Optical Physics"
track: "Track 1: Optical Physics & Refraction Engine"
readingTime: "3 min read"
summary: "How @zakisheriff/liquid-glass ray-traces a 2D displacement field through a curved bevel using Snell's law and bakes it into an SVG feDisplacementMap."
tags: ["snells-law", "refraction", "svg-filters", "optics", "refraction-engine"]
author: "Zaki Sheriff"
---

Most "glassmorphism" on the web is just `backdrop-filter: blur(20px)` with a translucent white fill and a 1-pixel border. It frosts what sits behind it, but it never bends light. Real glass—especially the thick, sculpted UI surfaces introduced in iOS 26—acts like a physical lens. Straight lines behind a button curve inward at the rim; icons under a lifted tab bar pill magnify and swirl around the edges.

`@zakisheriff/liquid-glass` has two ways to do it. The built-in components are drawn by a shared WebGL2 engine (covered in post 25). For shapes you build yourself, `useRefraction` can also bake the bend ahead of time, and that is the path this post follows: `src/engine/refraction.ts` ray-traces a 2D displacement field using **Snell's law**, bakes the resulting `(dx, dy)` vectors into an RGBA image, and hands that image to an SVG `<feDisplacementMap>` filter.

## The Physics: Air to Glass

When a light ray travels from air ($n_1 \approx 1.0$) into crown glass ($n_2 = \text{ior} \approx 1.5$) across a curved surface normal, Snell's law relates the incident angle $\theta_i$ to the refracted angle $\theta_r$:

$$\sin(\theta_r) = \frac{\sin(\theta_i)}{\text{ior}}$$

In `bevelProfile()` inside `src/engine/refraction.ts`, we sample the surface slope across `N = 256` points along the bevel width:

```ts
const slope = q ** 3 / Math.max(1e-4, base ** 0.75);
const incident = Math.atan(slope);
const refracted = Math.asin(Math.sin(incident) / ior);
out[i] = Math.tan(incident - refracted) * thickness * (0.35 + 0.65 * height);
```

Notice the two key ingredients:
1. **Angular deflection**: $\theta_i - \theta_r$ is the angle by which the ray bends toward the surface normal. Taking $\tan(\theta_i - \theta_r)$ converts that angle into a lateral displacement per unit of optical depth.
2. **Height weighting**: `thickness * (0.35 + 0.65 * height)` scales the lateral shift by the local thickness of the glass at distance `d` from the edge. At the outer rim (`height ≈ 0`), the glass is thin; deeper into the bevel (`height → 1`), the ray travels through more material before exiting.

## Signed Distance Fields for Any Rounded Rectangle

A button, a floating tab bar, and a bottom sheet all have different aspect ratios and corner radii. Rather than hardcoding circles or ellipses, `bake()` evaluates the exact signed distance $d$ to a rounded rectangle at every pixel in the bevel band:

```ts
const qx = Math.abs(px) - (hw - radius);
const qy = Math.abs(py) - (hh - radius);
const ox = Math.max(qx, 0);
const oy = Math.max(qy, 0);
const len = Math.hypot(ox, oy);
const d = radius - (len + Math.min(Math.max(qx, qy), 0));
```

- When $d < 0$, the pixel is outside the glass.
- When $0 \le d < \text{bezel}$, the pixel lies on the curved rim, and its inward normal points along `(ox, oy)` (or the dominant axis on straight edges).
- When $d > \text{flat}$, the surface is completely flat—its displacement is zero (for a `surface`) or pure radial magnification (for a `lens`).

## Skipping the Interior Math

On a large panel, most of the pixels sit in the flat interior. Computing `Math.atan` and `Math.asin` for a million flat pixels would waste CPU time on mount. Because `bake()` precomputes `bevelProfile()` into a 256-entry `Float32Array` lookup table and short-circuits any pixel with `d > flat`, only the narrow rim band pays the per-pixel cost.

## From Vector Field to Browser Pixels

Once `(dx, dy)` are computed, they are normalized by the maximum displacement `max` and encoded into the Red and Green channels of an `ImageData` buffer (centered at `128`, where `0` is `-max` and `255` is `+max`). The SVG `<feDisplacementMap>` then reads `R` as `xChannelSelector` and `G` as `yChannelSelector` with `scale={max}`, bending the live backdrop in Chromium.

## When Each Path Runs

`useRefraction(ref, { dome: true })` hands the element to the WebGL2 engine, which works in Chrome, Safari, and Firefox. Leave `dome` out and you get the baked map described here, which bends the live page in Chromium only. Every component in the library uses the first one.
