---
title: "Translating Apple's (response, dampingFraction) into Stiffness k and Damping c"
slug: "converting-apple-response-damping-to-kc"
date: "2026-12-03"
category: "Spring Physics"
track: "Track 2: Spring Physics & Tactile Interaction"
readingTime: "2 min read"
summary: "How springFrom(response, dampingFraction) maps SwiftUI/UIKit spring parameters to physical stiffness and damping constants."
tags: ["swiftui", "apple", "springs", "damping", "physics"]
author: "Zaki Sheriff"
---

If you have ever tuned springs using raw `(stiffness, damping)` pairs, you know how unintuitive they are: doubling `stiffness` changes both the speed *and* the bounciness because the critical damping threshold shifts with $\sqrt{k}$.

Apple's SwiftUI and UIKit solved this years ago by parameterizing springs with two orthogonal, human-friendly numbers:
- **`response`**: The approximate duration (in seconds) of one full oscillation period of the undamped spring. Smaller = snappier.
- **`dampingFraction`** ($\zeta$): `1.0` = critically damped (no bounce), `< 1.0` = underdamped (bouncy), `> 1.0` = overdamped.

## The Conversion Formula

In `src/engine/spring.ts`, `springFrom(response, dampingFraction)` converts Apple's pair into physical `(stiffness, damping)` for unit mass ($m = 1$):

```ts
export function springFrom(response: number, dampingFraction: number): SpringConfig {
  const w = (2 * Math.PI) / response;
  return { stiffness: w * w, damping: 2 * dampingFraction * w };
}
```

Here, $\omega_0 = \frac{2\pi}{\text{response}}$ is the undamped natural angular frequency. Since $k = \omega_0^2$ and critical damping is $c_{\text{crit}} = 2 \omega_0$, multiplying $c_{\text{crit}}$ by $\zeta$ gives $c = 2 \zeta \omega_0$.

## The Tuned `SPRINGS` Presets

Every preset in `src/engine/spring.ts` was tuned by eye against iOS 26 screen recordings:

```ts
export const SPRINGS = {
  press: springFrom(0.22, 0.86),    // Quick swell, almost no overshoot
  release: springFrom(0.42, 0.5),   // Soft settle with gentle jelly wobble
  drag: springFrom(0.12, 0.92),     // Tight finger tracking
  snap: springFrom(0.36, 0.72),     // Sliding into a slot after release
  lift: springFrom(0.26, 0.78),     // Lens inflating out of a pill
  settle: springFrom(0.45, 0.46),   // Lens deflating back: visibly wobbly
  fade: springFrom(0.3, 1),         // Critically damped color cross-fades
  jelly: springFrom(0.3, 0.3),      // Loose stretch wobble when drag stops
} as const;
```

And because `Spring.tune(next)` updates `k` and `c` in place without resetting `value` or `velocity`, a `GlassButton` can swell with crisp `press` (`0.22, 0.86`) and seamlessly hand off its momentum to `release` (`0.42, 0.5`) the instant the finger lifts.
