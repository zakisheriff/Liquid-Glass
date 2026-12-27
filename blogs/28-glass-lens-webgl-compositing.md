---
title: "Compositing a Glass Lens: Page, Bar, Icons, and Light in One Shader"
slug: "glass-lens-webgl-compositing"
date: "2026-12-05"
category: "GPU Architecture"
track: "Track 3: Cross-Browser Rendering & GPU Architecture"
readingTime: "2 min read"
summary: "The order in which a lifted lens is built up, and why every layer bends by a different amount."
tags: ["webgl2", "lens", "compositing", "glsl", "tab-bar"]
author: "Zaki Sheriff"
---

A lifted lens looks like one thing. It is really a stack, and the order decides whether it looks like glass or like a sticker.

## Three Pictures In

The lens shader receives three textures:

1. **The page** behind the bar.
2. **The bar's own glass**, just drawn by the surface shader.
3. **The items**: a sharp copy of the icons and labels, drawn at two pixels per point or more.

Using the finished glass bar as an input is what makes this work. A lens on a tab bar is glass on glass, so it has to bend a bar that is already frosted.

## Built From the Back

For each point inside the droplet:

- Look up the page and the bar at a bent position, and combine them.
- Mix in the solid resting pill, by however much the lens has settled.
- Darken a thin inner ring at the top, which gives it thickness.
- Draw the items on top, with their own bend and magnification.
- Split the colours near the rim.
- Add the highlight last, so nothing covers it.

## Colour Without a Fixed Tint

The resting pill is not a grey with some transparency. `pillOf()` works out its colour from what is underneath, darker over a light bar and lighter over a dark one. That keeps it visible over any page.

The selected icon gets the same care when it uses the vibrant style: its colour shifts with what shows through, so it stays readable as the page scrolls.

## Outside the Edge

The lens also draws a little past its own outline: a soft shadow below, and a thin dark line that separates it from a pale bar. Its canvas is therefore larger than the lens, and moves with it in whole pixels so the picture never blurs from being placed between two of them.
