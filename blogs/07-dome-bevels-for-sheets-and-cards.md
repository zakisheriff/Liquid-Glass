---
title: "Dome Bevels: Designing Optical Depth for Panels of Any Size"
slug: "dome-bevels-for-sheets-and-cards"
date: "2026-12-01"
category: "Optical Physics"
track: "Track 1: Optical Physics & Refraction Engine"
readingTime: "2 min read"
summary: "Why every built-in component uses dome: true, and how the glass thickens as a panel grows."
tags: ["dome-bevel", "glass-card", "glass-sheet", "refraction", "ui-engineering"]
author: "Zaki Sheriff"
---

A button is 44 pixels tall. A sheet can fill the screen. If both used the same rim, the button would be all rim and the sheet would look like a flat sheet of plastic with a thin line round it.

## What `dome: true` Does Now

In version 5, `dome` is the switch between two ways of drawing. With it, `useRefraction` hands the element to the WebGL2 engine and returns:

```ts
if (shape.dome) return wearGlass(element, { strength: shape.strength ?? 1 });
```

`wearGlass` puts a canvas behind the element's content and leaves the element itself alone. It keeps its own markup, size, and motion. Every built-in surface works this way.

## Thicker as It Gets Bigger

The engine works out a `bulk` from the shorter side of each piece:

```ts
const bulkOf = (short: number) => clamp((short - 64) / 96);
```

Up to 64 pixels, glass is thin. By 160 pixels it is fully thick. Between the two, everything changes together: the frost gets deeper, the shadow spreads wider, and light from the surroundings bleeds further in. That is why a card reads as a slab and a button reads as a droplet without either being told which it is.

## Reading the Look From CSS

The engine does not take colours as arguments. It reads them from the computed style of its canvas holder, so the glass follows your theme like any other style. Switch to dark mode and the same card picks up the dark panel fill.

One detail to know if you write custom CSS: a component's `bezel` and `thickness` values only affect the baked path. With `dome: true` the shape comes from the element's size and corner radius, and `strength` sets how hard the rim bends.

## If WebGL2 Is Missing

The element keeps its ordinary CSS glass: a fill, a blur, and a rim. Nothing disappears, it just stops bending.
