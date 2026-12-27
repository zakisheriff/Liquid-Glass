---
title: "Small Lenses: How the Switch Knob and Slider Thumb Refract"
slug: "minifying-lenses-and-anisotropic-zoom"
date: "2026-12-02"
category: "Optical Physics"
track: "Track 1: Optical Physics & Refraction Engine"
readingTime: "2 min read"
summary: "How the switch and slider lenses grow, show more track than they cover, and settle back into a white knob."
tags: ["glass-switch", "glass-slider", "lens", "optics", "refraction"]
author: "Zaki Sheriff"
---

The knob of a `GlassSwitch` and the thumb of a `GlassSlider` are the smallest lenses in the library. At rest they are plain white pills, 37 by 24 pixels. Touch one and it swells into clear glass.

They share one set of numbers, and differ from the large tab bar lens in a few deliberate ways.

## Growing a Lot, Quickly

```ts
switch: { ...SMALL, grow: [21, 43 / 3], warp: [50, 9, 50] },
slider: { ...SMALL, grow: [20.35, 13.2], warp: [50, 0, 0] },
```

A lifted switch knob is about 58 by 38 pixels, taller than the 28 pixel track it sits on. That overhang is what makes it feel like it left the surface. A 60 by 38 pixel lens is also just big enough to see through under a fingertip.

## The Edge of the Track Curves

There is no text under these lenses, so nothing needs magnifying (`magnify: 1`). What you see instead is the end of the track. The rim's bend pulls the coloured track inward, so its edge curves inside the glass. That curve is the whole effect: it tells you the knob is see-through and has thickness.

## Lenses See Past Their Own Edge

A CSS `backdrop-filter` can only read what is directly behind an element. A rim that pulls the picture inward needs to read a little *outside* it. The engine has its own copy of the area around the glass, with a margin, so there is always something real to show.

If you build a custom shrinking lens with the baked path (`zoom` below 1), the `copy` option solves the same problem by drawing from a live copy of the element.

## Back to White

On release, the lens shrinks and its white face fades back in over the clear glass. The size and the fade run on separate springs, so the knob is still settling into place as it turns solid.
