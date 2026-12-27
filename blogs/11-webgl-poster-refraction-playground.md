---
title: "Building a 60fps WebGL Refraction Playground with Chromatic Aberration and Fresnel Glow"
slug: "webgl-poster-refraction-playground"
date: "2026-12-02"
category: "Optical Physics"
track: "Track 1: Optical Physics & Refraction Engine"
readingTime: "2 min read"
summary: "How demo/components/lensOptics.ts renders a large interactive draggable droplet over an oversized typography poster in WebGL."
tags: ["webgl", "glsl", "playground", "chromatic-aberration", "fresnel"]
author: "Zaki Sheriff"
---

On the `@zakisheriff/liquid-glass` homepage, the lens demo lets you drag a large pill-shaped water droplet across an oversized poster with bold typography and gradients—and it works identically in Chrome, Safari, and Firefox.

It does not use the library's engine. `demo/components/lensOptics.ts` mounts a dedicated WebGL1 quad (`mountLensOptics`) that renders both the poster and the refracting lens in a single GPU pass.

## Single-Pass Poster + Lens Shader

Instead of compositing a DOM element over a background, `lensOptics.ts` draws the poster into an offscreen 2D `<canvas>` (`source`) and uploads it as a `sampler2D poster` texture. On every frame, the fragment shader evaluates the signed distance to the pill:

```glsl
vec2 local = p - center;
float radius = size.y * .5;
vec2 q = abs(local) - (size * .5 - radius);
vec2 corner = max(q, 0.);
float distance = length(corner) + min(max(q.x, q.y), 0.) - radius;
```

Inside `distance < 1.`:
1. **Interior clarity**: `center + local / 1.07` applies a gentle `1.07x` magnification across the center.
2. **Quadratic edge curl**: `float bend = radius * .9 * pow(1. - t, 2.);` pushes sampling coordinates along the outward normal near the rim, curling letters into smooth arcs.
3. **Three-tap dispersion**: Red, green, and blue channels sample `ray - normal * split`, a midpoint average, and `ray + normal * split`.
4. **Anti-aliased edge**: `mix(color, glass, 1. - smoothstep(-.5, .75, distance))` blends the droplet boundary cleanly over 1.25px without MSAA.

## Why `preserveDrawingBuffer: true` Is Enabled

Look at the context creation flags in `lensOptics.ts`:

```ts
const gl = canvas.getContext('webgl', {
  alpha: false,
  antialias: false,
  depth: false,
  preserveDrawingBuffer: true,
});
```

Why `preserveDrawingBuffer: true`? Because glass *above* this canvas needs a picture of what is underneath it. The library's engine takes that picture itself. Without `preserveDrawingBuffer: true`, the browser clears the WebGL drawing buffer after compositing, so anything that reads the canvas between frames can find it blank.

## Sleeping When Nothing Moves

The loop stops after about half a second of stillness and starts again when the lens, the page, or the theme changes. A droplet nobody is touching costs no frames.
