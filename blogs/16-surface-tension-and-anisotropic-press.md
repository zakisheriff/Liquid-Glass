---
title: "Taffy Physics: Implementing Surface Tension, Lean, and Anisotropic Stretch in usePress"
slug: "surface-tension-and-anisotropic-press"
date: "2026-12-03"
category: "Spring Physics"
track: "Track 2: Spring Physics & Tactile Interaction"
readingTime: "2 min read"
summary: "How usePress makes glass buttons and cards swell on touch, stretch toward a drag, pin their trailing edge, and wobble on release."
tags: ["usePress", "surface-tension", "touch", "css-scale", "springs"]
author: "Zaki Sheriff"
---

When you press and drag a Liquid Glass button on iOS 26, it doesn't slide rigidly like a hockey puck. It behaves like a drop of water held by surface tension: the near edge reaches toward your finger like taffy while the trailing edge stays anchored, and the whole drop squishes laterally to conserve volume.

`src/engine/press.ts` implements this in `usePress()` using four synchronized springs (`sx`, `sy`, `tx`, `ty`) driving CSS `scale` and `translate` directly on the DOM node—bypassing React re-renders completely.

## Natural Swell Sizing

Small circular icon buttons need more relative growth than wide cards, or a wide card would blow up off the screen:

```ts
const natural = Math.min(0.22, Math.max(0.07, 9 / Math.sqrt(w * h)));
const amount = (grow ?? natural) * (event.pointerType === 'mouse' ? 0.75 : 1);
```

- A `44×44` circular button swells by ~20.5%.
- A `300×200` card swells by the `7%` floor.
- Mouse clicks swell at `75%` of touch intensity so desktop interactions feel crisp rather than exaggerated.

## Directional Blending Without Axis Flipping

During a drag (`track()`), `usePress` avoids hard `if (Math.abs(dx) > Math.abs(dy))` switches that would cause the shape to snap if you drag diagonally. Instead, it blends along the unit vector squared:

```ts
const cx = dist ? (dx / dist) ** 2 : 0;
const cy = dist ? (dy / dist) ** 2 : 0;
```

Notice $c_x + c_y = 1$ always! A horizontal drag puts `100%` of the stretch into `sx` and compresses `sy` by `-0.35 * ex` (volume conservation); a $45^\circ$ diagonal drag splits it `50/50` smoothly.

## Pinning the Trailing Edge

How do you make the *leading* edge reach toward the finger while the *trailing* edge stays put? By translating the center by half the added stretch:

```ts
const tx = Math.sign(dx) * (reach * cx * base) / 2 + rubberband(dx, lean * 0.6, 0.4);
```

Since `scale` expands symmetrically around the center by `reach / 2` on each side, shifting the center by `+reach / 2` cancels the expansion on the trailing edge and doubles it on the leading edge!
