---
title: "Live DOM Mirroring: Bending a Copy of the Page in Safari and Firefox"
slug: "live-dom-mirroring-for-safari-and-firefox"
date: "2026-12-05"
category: "Cross-Browser"
track: "Track 3: Cross-Browser Rendering & GPU Architecture"
readingTime: "2 min read"
summary: "How mirrorBackdrop() gives custom lenses something to refract, and why the built-in components moved on from it."
tags: ["dom-mirroring", "safari", "firefox", "lens", "mirror"]
author: "Zaki Sheriff"
---

When a browser cannot bend what is behind an element, there is a workaround: put a copy of the page *inside* the element and bend that. `src/engine/mirror.ts` does this with `mirrorBackdrop()`.

## Cloning Without Side Effects

A copy of live markup can cause trouble, so `clone()` cleans it first. It removes ids, tab stops, and form fields, and marks the copy `inert` and `aria-hidden`. Screen readers and the keyboard never find it. It also adds `data-lg-copy`, so your CSS can style the copy differently from the original.

## Rebuilding the Background

If you only copy the icons, they float on nothing. `backdropChain()` walks up from the glass, collects every background it passes, and stops at the first solid one. Those are placed behind the copy in the same order.

## No Work at Rest

`mirrorBackdrop` takes an `active()` function. While it returns false, the copy is hidden and the loop stops. While it returns true, only styles that changed are written.

## Why the Components Left It Behind

Up to version 4 this drew the lenses of the tab bar, switch, and slider in Safari and Firefox. It worked, but it had limits:

- The copy doubled the elements on the page wherever a lens was used.
- An SVG filter over moving content hit a series of WebKit bugs (post 27).
- The copy could only show what its author thought to include.

In version 5 the components are drawn by the WebGL2 engine, which reads the page and paints its own picture of it. There is no second copy of your interface in the document to keep in sync, apart from the selected look of the items in a bar.

`mirrorBackdrop` still runs for custom lenses that use the baked SVG path outside Chromium, through the `copy` option of `useRefraction`.
