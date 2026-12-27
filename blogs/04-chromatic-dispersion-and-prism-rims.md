---
title: "Chromatic Dispersion on the Web: Splitting Red, Green, and Blue Rays at Glass Rims"
slug: "chromatic-dispersion-and-prism-rims"
date: "2026-12-01"
category: "Optical Physics"
track: "Track 1: Optical Physics & Refraction Engine"
readingTime: "2 min read"
summary: "How Liquid Glass splits colour at a glass rim, in the WebGL2 lens and in baked SVG filters."
tags: ["chromatic-dispersion", "prism", "optics", "glsl", "svg-filters"]
author: "Zaki Sheriff"
---

Real glass does not bend every wavelength equally. Blue light bends a little more than red, so a curved rim splits a white edge into thin coloured fringes. Get the amount wrong and it looks like a broken TV. Get it right and most people never notice it, they just believe the glass.

## Where You See It

In version 5, the split shows on the lens that lifts out of a tab bar, a segmented control, a switch, or a slider. The resting glass of buttons, bars, and cards has it turned off (`dispersion: 0`), because fringes behind text make the text harder to read.

## Seven Samples, Not Three

The simple way is to sample the picture three times: once for red, once for green, once for blue. On a thick rim that leaves three separate ghosts of every edge.

The lens shader takes seven samples along the rim and shares them between the channels:

```glsl
for (int i = -3; i <= 3; i++) {
  if (i == 0) continue;
  float k = float(i);
  fan += whole(q + slide * k / 3.0, rest)
    * vec3(max(k, 0.0) / 6.0, (3.0 - abs(k)) / 9.0, max(-k, 0.0) / 6.0);
}
color = mix(color, fan, split);
```

Red comes from one end of the fan, blue from the other, and green from the middle. Each channel's weights add up to one, so a flat colour passes through unchanged and only edges pick up colour.

## Only While It Is Lifted

`split` is multiplied by how far the lens has risen, and fades to zero a short way in from the rim. At rest there is no fringe at all, so labels stay clean. As your finger lifts the lens, the colour arrives with it.

## The Baked Version

`useRefraction` also supports dispersion for custom lenses in the SVG path, through `dispersion` (0 to 1) and `prism`. An `<feDisplacementMap>` takes a single scale, so the filter runs one displacement per colour channel, isolates each with `<feColorMatrix>`, and adds the results back together.

That costs three filter passes instead of one, which is why it stays off unless you ask for it.
