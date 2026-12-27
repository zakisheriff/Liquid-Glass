---
title: "Specular Rims: Lighting the Edge of the Glass"
slug: "specular-rim-highlights-and-fresnel-lighting"
date: "2026-12-01"
category: "Optical Physics"
track: "Track 1: Optical Physics & Refraction Engine"
readingTime: "2 min read"
summary: "How Liquid Glass lights a rim: the bright side, the soft return, and why a thin dark line matters as much."
tags: ["specular", "fresnel", "lighting", "rim", "glsl"]
author: "Zaki Sheriff"
---

Bending alone does not make something look like glass. Put a clear lens over a plain grey page and it vanishes, because there is nothing for it to bend. What you actually see is light on the edge.

## Two Highlights

Every rim in the WebGL2 engine is lit by one light and its return from the far side. `gleam()` handles both:

```glsl
float gleam(float depth, float along, float scale) {
  float a = degrees(acos(min(abs(along), 1.0)));
  float near = max(1.0 - a / 80.0, 0.0);
  float far = max(1.0 - a / 52.0, 0.0);
  float sharp = 1.57 * exp(-1.35 * depth) * clamp((1.0 - depth) * scale + 0.5, 0.0, 1.0);
  float soft = 0.4 * pow(max(1.0 - depth / 8.0, 0.0), 2.6);
  return sharp * near * (0.82 + 0.18 * near * near * near) + soft * far;
}
```

`sharp` is a line about a pixel wide, right on the edge. `soft` is a dim glow that reaches eight pixels in. Both depend on the angle between the edge and the light, and because the angle uses `abs()`, the opposite side of the glass lights up too.

## The Highlight Takes the Page's Colour

The highlight is not painted white. `glint()` brightens whatever colour is already under it and pushes its saturation up slightly. Over a sunset the rim glows orange. Over a plain page it is nearly white.

## The Dark Line

Just outside the glass there is a thin line that darkens the page. You rarely notice it, but without it glass over a pale background has no edge at all. It is weaker where the bright highlight is strongest, so the two never fight.

## A Second Version in the Demo

The large droplet on the home page has its own shader in `demo/components/lensOptics.ts`, with a separate Fresnel term:

```glsl
float fresnel = pow(1. - t, 3.);
float light = pow(abs(dot(normal, normalize(vec2(-.65, -1.)))), 3.);
glass = mix(glass, vec3(.9, .96, 1.), fresnel * .16);
```

Real glass reflects more at steep angles, so a faint cool tint gathers toward the rim. It is a good small file to read if you want to learn how this works.
