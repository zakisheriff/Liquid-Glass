---
title: "Smooth Frost: Cubic B-Spline Sampling in GLSL"
slug: "cubic-b-spline-mip-sampling-in-glsl"
date: "2026-12-05"
category: "GPU Architecture"
track: "Track 3: Cross-Browser Rendering & GPU Architecture"
readingTime: "2 min read"
summary: "Why blurred glass shows squares when it is enlarged, and the four-sample trick that removes them."
tags: ["glsl", "b-spline", "mipmap", "blur", "webgl2"]
author: "Zaki Sheriff"
---

Blurring is expensive, so nobody blurs at full size. You shrink the picture, blur the small one, and stretch it back over the glass. The stretching is where it goes wrong.

## The Problem With Linear Sampling

Graphics cards enlarge textures by blending the four nearest pixels in straight lines. On a photograph you would not notice. On a soft gradient you see it at once: a grid of faint squares, and lines that shimmer as the page scrolls underneath.

## A Smoother Curve

A cubic B-spline blends the nearest sixteen pixels with weights that fade in and out gradually. There are no corners in the curve, so there are no lines in the picture.

```glsl
vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0;
vec2 w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
vec2 w3 = f3 / 6.0;
vec2 w2 = 1.0 - w0 - w1 - w3;
```

## Sixteen Pixels, Four Reads

Reading sixteen pixels for every point would be slow. But the card already blends neighbours for free. If you ask for a point *between* two pixels, placed according to their weights, one read returns both in the right proportion.

So the shader pairs the weights, moves its four reads to the matching positions, and gets the full result:

```glsl
vec2 a = w0 + w1;
vec2 b = w2 + w3;
vec2 u = (p - 0.5 + w1 / a) / size;
vec2 v = (p + 1.5 + w3 / b) / size;
```

## Where It Is Used

The frosted body of cards and sheets, the soft colour that bleeds in from around a panel, and the outline of custom shapes all go through `spline()`.

Clear, unblurred parts use ordinary sampling. A B-spline softens slightly, which is what you want for frost and not what you want for text.

## One Last Touch

A smooth gradient can still show bands, because a screen only has 256 steps per colour. The shader adds noise of less than one step to break them up. You cannot see the noise. You can see it when it is missing.
