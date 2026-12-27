---
title: "Deduplicating Optical Maps: Size, DPR, and Shape Caching in useRefraction"
slug: "refraction-caching-and-key-normalization"
date: "2026-12-01"
category: "Performance"
track: "Track 1: Optical Physics & Refraction Engine"
readingTime: "2 min read"
summary: "How useRefraction caches displacement maps and SVG filter definitions across dozens of identically sized glass components."
tags: ["caching", "useRefraction", "memory", "svg-defs", "performance"]
author: "Zaki Sheriff"
---

This post covers baked glass: custom shapes that call `useRefraction` without `dome`. Imagine a screen with 15 custom badges of the exact same size. If every one ray-traced its own displacement map and injected its own `<filter>` into `<defs>`, you would waste both CPU time and megabytes of duplicated PNG data URLs.

`src/engine/refraction.ts` prevents this with a module-level `Promise<Baked>` cache:

```ts
const cache = new Map<string, Promise<Baked>>();
```

## What Goes into the Cache Key?

Every call to `useRefraction(ref, shape)` measures the element's CSS box (`width`, `height`, and `borderRadius`) and builds a deterministic cache key from:
- Rounded dimensions (`width`, `height`, `radius`)
- `kind`, `bezel`, `thickness`, `dome`, `ior`, `zoom`, `zoomX`, `dispersion`, `prism`, `strength`, `stretch`, `curl`, `inset`
- Rendering mode flags (`pad`, `simple`, `fringe`, `box`, `exact`)
- `devicePixelRatio`

Because the cache stores the **`Promise<Baked>`** rather than only the resolved value, even 15 badges mounting in the same React commit share a single `bake()` invocation. The first instance kicks off the computation; the other 14 await the exact same promise.

## Shared `<defs>` Container

All generated `<filter>` and `<mask>` elements live inside a single hidden `<svg data-liquid-glass-defs>` appended once to `document.body`:

```ts
export function container(): SVGDefsElement {
  if (defs?.isConnected) return defs;
  const root = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', 'data-liquid-glass-defs': '' });
  root.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  defs = el('defs', {});
  root.append(defs);
  document.body.append(root);
  return defs;
}
```

## Why Nothing Recalculates on Scroll

Once a shape is baked and its CSS custom properties (`--lg-refraction`, `--lg-rim`) are applied, scrolling the page never triggers `bake()` again. `ResizeObserver` only re-runs `useRefraction` if the element's layout dimensions actually change.

## What the Built-In Components Do

They are drawn live by the WebGL2 engine, so there is no map to cache. Its version of the same idea is a signature: each piece of glass remembers the values it was last drawn from, and if none of them changed it keeps the picture it has.
