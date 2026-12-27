---
title: "Keeping 60fps on Mid-Range Phones: The Automatic Refraction Quality Governor"
slug: "refraction-quality-governor"
date: "2026-12-05"
category: "Performance"
track: "Track 3: Cross-Browser Rendering & GPU Architecture"
readingTime: "2 min read"
summary: "How Liquid Glass keeps frame rates up: the governor for baked SVG glass, and the pacing inside the WebGL2 engine."
tags: ["quality", "performance", "intersection-observer", "scroll", "60fps"]
author: "Zaki Sheriff"
---

A page of glass that runs easily on a new laptop can struggle on a mid-range phone. The library has two systems that watch for this: one for baked SVG glass, and one inside the WebGL2 engine that draws the built-in components.

## Baked Glass: `quality.ts`

This governs shapes that use `useRefraction` without `dome`. It does three things on its own.

### 1. Scroll Pausing (`data-lg-scrolling`)
On any scroll event (captured at `document` level so nested sheets and panels count too), `quality.ts` sets `html[data-lg-scrolling]` and clears it `140ms` after scrolling stops. While `data-lg-scrolling` is present, CSS disables heavy resting `backdrop-filter: url(#...)` refraction—keeping `blur()` and the baked specular rim, which looks identical in motion.

### 2. Offscreen Culling (`data-lg-offscreen`)
A shared `IntersectionObserver` with `rootMargin: '25% 0px'` tags any glass element well outside the viewport with `data-lg-offscreen`, suspending its refraction until it is about to scroll back into view.

### 3. Live Frame-Budget Probing (`probe()`)
At startup, `guess()` checks `navigator.deviceMemory <= 4` or `navigator.hardwareConcurrency <= 4`. Even if a device passes that check, during the first two scrolls `probe()` measures `requestAnimationFrame` gaps for up to 2 seconds. If more than `20%` of frames exceed `26ms`, it automatically switches `html[data-lg-quality="low"]`: resting surfaces keep blur + rim, while interactive lenses still refract while held!

You can override this with `setGlassQuality('high' | 'low' | 'auto')`.

## Built-In Components: Pacing

The WebGL2 engine measures the gap between its own frames. If several in a row are late, it takes new pictures of the page less often, in up to four steps. When frames are on time again it steps back up, and waits longer before trying if the last attempt failed. Glass and lenses keep moving the whole time. Only the picture behind them refreshes more slowly.

Scrolling gets one more rule. Pictures may use about 5 milliseconds of each frame, and glass that is off screen, or whose last picture still covers it, waits its turn.
