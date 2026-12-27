---
title: "What the Bar Shows Under the Lens: Avoiding Double Icons"
slug: "what-the-bar-shows-under-the-lens"
date: "2026-12-03"
category: "Rendering"
track: "Track 2: Spring Physics & Tactile Interaction"
readingTime: "2 min read"
summary: "How a lens draws its own version of each icon without the original showing through behind it."
tags: ["lens", "tab-bar", "clip-path", "optics", "webgl2"]
author: "Zaki Sheriff"
---

A lens over an icon has a problem that real glass does not. The icon is already on the page. If the lens draws a bent, larger copy on top, you see both: the copy, and the original peeking out around it.

## Two Layers

A `LiquidBar`, which both `GlassNav` and `GlassSegmented` are built on, renders its items twice:

```tsx
<div className="lg-bar__list" role="tablist">{items}</div>
<GlassLens value={index} onChange={pick}>
  <div className="lg-bar__list lg-bar__list--lit">{lit}</div>
</GlassLens>
```

The first list is the real one, with real buttons. The second is the selected look, and only ever shows inside the lens. On a tab bar it uses each item's `activeIcon`, so an outline icon fills in exactly as far as the glass covers it.

## Painting the Lens

The engine draws the second list into a small canvas, at least two pixels for every point on screen, and uploads it as a texture. The shader then builds the lens from the back forward: the page, the bar's own glass, and finally the lit items, each with its own bend.

Because the lens is painted over the bar and is solid where it covers it, the original icon underneath is hidden by the picture on top. There is no hole to cut.

## The Icon That Went Missing

An early build of version 5 had a neat bug. The bar hid its selected icon, trusting the lens to draw it. As soon as you dragged the lens away, that tab was empty.

The fix was to let the bar know when its lens has left. `markAway` sets `data-lens-away` while the lens is held, or is more than a pixel and a half from its place, and the bar shows its own icon again until it returns.

## Without WebGL2

If the browser cannot draw the lens, the same markup still works. The lit list is clipped to the shape of the pill, and the bar's own list gets a matching hole through CSS `clip-path`. You lose the bend and keep the control.
