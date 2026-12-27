---
title: "Navigating WebKit Quirks: Tile Tearing in Safari 18, Filter Boxes in 26, and Magenta Flash Prevention"
slug: "webkit-filter-quirks-safari-18-26-27"
date: "2026-12-05"
category: "Cross-Browser"
track: "Track 3: Cross-Browser Rendering & GPU Architecture"
readingTime: "2 min read"
summary: "Real-world browser workarounds inside src/engine/refraction.ts for Safari 18, iOS 26, and WebKit's GPU compositor."
tags: ["webkit", "safari", "ios", "svg-filters", "workarounds"]
author: "Zaki Sheriff"
---

Shipping SVG filters to real Apple devices means meeting WebKit bugs that no spec mentions. They are a large part of why version 5 draws its components with WebGL2 instead. The workarounds are still needed for custom lenses on the baked path. `src/engine/refraction.ts` documents and handles three distinct Safari/WebKit behaviors cleanly via feature detection.

## 1. Stale Tile Tearing in Pre-Safari 26 (`filtersTearWhileMoving`)

On WebKit before Safari 26 (iOS 18 and older), applying an SVG filter over a moving `mirrorBackdrop` element causes WebKit to paint from stale compositor tiles—tearing glyphs inside the lens into fragments as you drag.

How do you detect WebKit < 26 without brittle version-number regexes? By checking for a CSS feature that shipped in Safari 26:

```ts
function filtersTearWhileMoving(): boolean {
  if (typeof navigator === 'undefined' || typeof CSS === 'undefined') return false;
  const ua = navigator.userAgent;
  const webkit = /AppleWebKit\//.test(ua) && !/Chrom(e|ium)\/|Edg\//.test(ua);
  return webkit && !CSS.supports('anchor-name', '--lg');
}
```

## 2. Misplaced Filter Boxes in iOS 26 (`misplacesFilterBox`)

On iOS 26 (`26.0` and `26.5`), WebKit measures an SVG filter's bounding box from whatever happens to repaint or from the uncropped content inside, causing percentage/objectBoundingBox displacement maps to squash or jump frame-to-frame.

`misplacesFilterBox()` detects iOS 26 (including iPadOS, which reports `Macintosh` with `maxTouchPoints > 1`) via `CSS.supports('anchor-name', '--lg') && !CSS.supports('overflow-anchor', 'auto')` (fixed in iOS 27), and switches to `exact` pixel-unit filter layouts over the lens itself.

## 3. Magenta Flash on Filter Toggle (`canBlurAway`)

In WebKit, switching a `filter` *on* for content already resting on screen can flash an unpainted magenta tile for one frame. This one affects ordinary CSS blurs too, so it still matters. `canBlurAway()` tells the menu when it is safe to blur a layer as it changes size, and in Safari those layers fade instead.
