---
title: "The Exact Math of iOS Rubber-Banding for Overscroll and Drag Limits"
slug: "ios-rubber-banding-math"
date: "2026-12-03"
category: "Spring Physics"
track: "Track 2: Spring Physics & Tactile Interaction"
readingTime: "2 min read"
summary: "Understanding the hyperbolic rubberband(offset, dimension, constant) formula used across switches, sheets, alerts, and tab bars."
tags: ["rubber-banding", "ios", "math", "gestures", "ux"]
author: "Zaki Sheriff"
---

Every iOS user knows the tactile feeling of pulling past the end of a scroll view, pulling a `GlassSheet` above its full height, or dragging a `GlassButton` that is held in place. The element resists progressively harder the further you pull, never hits a hard brick wall, and never tears away to infinity.

In `src/engine/spring.ts`, that resistance is implemented in one 4-line function:

```ts
export function rubberband(offset: number, dimension: number, constant = 0.55): number {
  const sign = Math.sign(offset);
  const x = Math.abs(offset);
  return sign * (1 - 1 / ((x * constant) / dimension + 1)) * dimension;
}
```

## Properties of the Hyperbolic Curve

Let $f(x) = \left(1 - \frac{1}{\frac{c \cdot x}{d} + 1}\right) d$, where $x$ is the raw pointer distance past the boundary, $d$ is the `dimension` (maximum asymptote), and $c = 0.55$ is Apple's classic resistance constant:

1. **Initial slope**: At $x = 0$, $f'(0) = c = 0.55$. The element immediately moves at 55% of your finger's speed—soft enough to feel responsive, firm enough to signal you've reached an edge.
2. **Smooth asymptotic cap**: As $x \to \infty$, $\frac{1}{\frac{cx}{d} + 1} \to 0$, so $f(x) \to d$ smoothly without any `Math.min()` kink.
3. **One formula, many places**:
   - `usePress` uses `rubberband(dx, lean * 0.6, 0.4)` to cap how far a button leans toward a drag. `GlassAlert` gets its small pull from the same hook.
   - `GlassSheet` uses `rubberband(raw, height, 0.3)` when you pull it past full height.
   - The block style of `GlassSlider` uses it to stretch a few pixels past its ends.
   - The drums in `GlassDatePicker` and `GlassTimePicker` use it past their first and last rows.

## The Lenses Use a Relative

The segmented control and the switch resist in a similar way when you drag past the last item, but with their own curve inside the engine:

```ts
const resist = (excess: number) => (excess * 6.6) / (12 + 0.55 * Math.abs(excess));
```

It starts at the same 55% of your finger's speed and never gives more than 12 pixels. The tab bar does not stretch past its ends at all: its lens simply stops at the last tab.
