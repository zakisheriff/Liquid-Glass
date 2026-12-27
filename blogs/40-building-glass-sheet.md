---
title: "Engineering GlassSheet: Spring Entrances, Velocity Flick Dismissal, and Multi-Detent Expansion"
slug: "building-glass-sheet"
date: "2026-12-06"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "How GlassSheet implements iOS bottom sheets with medium/large detents, velocity-aware flick dismissal, and container scoping."
tags: ["GlassSheet", "bottom-sheet", "detents", "gestures", "modals"]
author: "Zaki Sheriff"
---

A `GlassSheet` is one of the most complex UI surfaces on iOS: it slides up from the bottom with a spring entrance, dims the background at full height, supports dragging between half-height (`'medium'`) and full-screen (`'large'`) detents, and dismisses when dragged past a threshold or flicked downward with enough velocity.

## Multi-Detent Architecture

Pass `detents={['medium', 'large']}` and `GlassSheet` opens at the first detent (half height) with a grabber at the top:
- Dragging upward snaps smoothly to `'large'`.
- Dragging downward from `'large'` steps back to `'medium'`; dragging or flicking downward from the lowest detent dismisses the sheet and calls `onClose()`.
- Pulling *above* `'large'` applies `rubberband()` resistance so the sheet never detaches from the bottom of the screen.

## Velocity-Aware Flick Dismissal

If a user flicks the sheet down quickly by just `40px`, it should dismiss immediately rather than snapping back just because it didn't cross `50%` height. `GlassSheet` tracks the speed of the drag and works out where the sheet is heading: its last position plus 180 milliseconds at that speed. It snaps to whichever detent is closest to that point. A downward flick faster than 0.9 pixels per millisecond closes it, and so does ending up well below the lowest detent.

## Ready Before It Moves

A sheet is the largest piece of glass on the page. If it started rising before its glass was drawn, you would see a plain panel turn into glass halfway up. So it waits a few frames for the first drawing, then rises. The wait has a limit, so a slow device still gets its sheet.

## Scoped `container` Mode for Embedded Previews

Normally a sheet portals to `document.body` (`position: fixed`). Passing `container={phoneRef.current}` scopes the sheet inside an app frame or phone mockup—powering the interactive demos on `liquidglass.theatom.lk`.
