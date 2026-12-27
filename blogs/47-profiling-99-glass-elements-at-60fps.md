---
title: "Profiling Glass: Finding the Slow Part of a Frame"
slug: "profiling-99-glass-elements-at-60fps"
date: "2026-12-08"
category: "Performance"
track: "Track 5: Packaging, Performance & DX"
readingTime: "2 min read"
summary: "What made version 5 stutter while scrolling in Safari, how we measured it, and what fixed it."
tags: ["performance", "profiling", "safari", "webgl2", "frame-budget"]
author: "Zaki Sheriff"
---

At 60 frames a second you have about 16 milliseconds to do everything. The first working build of version 5 did not make it. On the demo page, Safari's engine scrolled at around 23 frames a second.

## It Was Not the Shader

The obvious suspect was the graphics work: refraction, blur, and colour splitting for dozens of pieces of glass. It was not that.

The time went into taking pictures of the page. Before glass can bend anything, the engine has to read the elements behind it and paint them into a canvas. A scroll puts something new behind every bar and button at once, so it did that many times per frame.

## Five Fixes

1. **A budget.** During a scroll, taking pictures may use about 5 milliseconds of a frame. Glass that is off screen, or whose last picture still covers it, waits.
2. **Bigger pictures for pinned glass.** A bar fixed to the screen sees new content constantly. It now captures 440 pixels extra above and below, so one picture lasts for many frames of scrolling.
3. **Smaller pictures under frost.** Glass that blurs heavily hides fine detail, so its picture is taken at normal density instead of Retina.
4. **No reading back what we drew.** The engine's own canvases, and any that are off screen, are skipped.
5. **Leaving still glass alone.** When you scroll, only glass that is pinned moves relative to the page. The rest keeps its drawing.

## The Result

On a Retina Mac, testing with Safari's engine:

| | Before | After |
| --- | --- | --- |
| Scrolling the page | about 23 fps | 55 to 60 fps |
| Dragging the tab bar | about 43 fps | 55 to 60 fps |

Chrome ran at about 120, with small dips.

It is not perfect. Very fast scrolling and switching themes can still drop frames in Safari. Phones vary, so test on the ones your users have.

## What to Take From It

Measure before you optimise. We would have spent days on a shader that was already fast enough.
