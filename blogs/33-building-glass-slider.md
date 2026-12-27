---
title: "Engineering GlassSlider: Continuous Lens Thumbs vs. Control Center Block Sliders"
slug: "building-glass-slider"
date: "2026-12-06"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "How GlassSlider supports both thin tracks with magnifying lens thumbs and Control Center-style block sliders with overscroll stretch."
tags: ["GlassSlider", "control-center", "range-input", "accessibility", "physics"]
author: "Zaki Sheriff"
---

`GlassSlider` wears two very different hats in iOS 26:
1. **Track Slider (`showThumb={true}`, default)**: A slim rail whose thumb lifts into a clear lens that bends the rail beneath it as you scrub.
2. **Control Center Block (`showThumb={false}`)**: A thick rounded well (for brightness, volume, or display controls) that fills with solid light, displays an icon and rounded percentage label, and stretches elastically when pulled past `min` or `max`.

## Continuous Precision by Default (`step="any"`)

Unlike HTML `<input type="range">` (which defaults to `step="1"`), `GlassSlider` defaults to `step="any"`. Scrubbing across `0–100` calls `onChange` with smooth floating-point values so the thumb and fill never stutter in 1% jumps. Passing a numeric `step` (e.g., `step={5}`) snaps cleanly to fixed increments.

## Native Keyboard & Screen Reader Semantics

Under the visual glass track sits a real `<input type="range">` synchronized with `min`, `max`, `step`, and `value`. That means:
- `ArrowLeft` / `ArrowRight`, `PageUp` / `PageDown`, `Home`, and `End` work out of the box.
- Screen readers announce the exact value and range without custom ARIA state machines.

## The Thumb Is a Lens

At rest the thumb is a white pill of 37 by 24 pixels. Hold it and it grows into clear glass of about 57 by 37, so you see the filled part of the rail bend inside it. It is drawn by the WebGL2 engine and looks the same in every browser.

The input does not have to be hit exactly. A press within 12 pixels of the thumb picks it up, and then you move it relative to where you started, so it never jumps to your finger. A tap anywhere else on the rail glides the thumb there. Let go while moving and it carries on a little way, like a scroll.

## The Block Version

The block style does not use a lens. Dragging anywhere on it changes the value relative to your finger, and past either end the whole block stretches with `rubberband()` before it springs back.
