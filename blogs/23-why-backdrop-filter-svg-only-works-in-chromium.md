---
title: "Why backdrop-filter: url(#svg) Only Works in Chromium, and What We Do Instead"
slug: "why-backdrop-filter-svg-only-works-in-chromium"
date: "2026-12-05"
category: "Cross-Browser"
track: "Track 3: Cross-Browser Rendering & GPU Architecture"
readingTime: "2 min read"
summary: "SVG refraction in backdrop-filter works in one browser engine. Version 5 draws its glass with WebGL2 so all of them get it."
tags: ["backdrop-filter", "safari", "firefox", "chromium", "webgl2"]
author: "Zaki Sheriff"
---

Write `backdrop-filter: url(#my-displacement-filter) blur(2px)` and you might expect it to work wherever `backdrop-filter` does. It does not. **Only Chromium** runs an SVG filter there.

- **Safari** and **Firefox** support `blur()` and `saturate()` in `backdrop-filter`, but not `url(#...)`.
- **Chrome and Edge on iPhone** use Apple's WebKit underneath, so they behave like Safari.

## Detecting It

`canRefractBackdrop()` answers the question for custom shapes:

```ts
export function canRefractBackdrop(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /Chrom(e|ium)\/|Edg\//.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
}
```

The second test matters. Without it, Chrome on an iPhone would be treated as Chromium and get glass that never bends.

## From Three Paths to One

Earlier versions had a path for each case: SVG filters in Chromium, live copies of the page for lenses in Safari and Firefox, and a separate WebGL layer for their resting surfaces. Each looked slightly different, and every bug had to be found three times.

Version 5 draws every built-in component the same way in every browser. A shared WebGL2 engine keeps its own picture of what is behind the glass and bends that. `backdrop-filter` is no longer involved, so it does not matter who supports what.

## Where the SVG Path Still Runs

It is still there for shapes you build with `useRefraction` when you leave out `dome`. In Chromium those bend the live page. Elsewhere they show a blur and a lit rim.

If you want your own component to look the same everywhere, pass `dome: true`.

## Without WebGL2

If WebGL2 is not available, components fall back to plain CSS glass: a translucent fill, a blur, and a rim.
