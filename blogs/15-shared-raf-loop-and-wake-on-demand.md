---
title: "One requestAnimationFrame Loop to Rule Them All: Zero Idle CPU When Springs Settle"
slug: "shared-raf-loop-and-wake-on-demand"
date: "2026-12-03"
category: "Spring Physics"
track: "Track 2: Spring Physics & Tactile Interaction"
readingTime: "2 min read"
summary: "How src/engine/spring.ts runs all active springs on a single shared rAF loop and stops completely at rest."
tags: ["raf", "performance", "springs", "architecture", "cpu"]
author: "Zaki Sheriff"
---

On a page full of glass, every button, card, and field that responds to touch holds four springs (`sx`, `sy`, `tx`, `ty`), and menus and popovers add their own. If each spring started its own `requestAnimationFrame` loop—or worse, kept polling at 60Hz while idle—the main thread would burn battery and trigger hundreds of redundant style recalculations.

`src/engine/spring.ts` solves this with a **single module-level `Set<State>`** and a wake-on-demand `requestAnimationFrame` loop.

## Wake on `set()` or `impulse()`, Sleep on Settle

```ts
const active = new Set<State>();
let frame = 0;
```

- When a spring is created via `createSpring()`, it is **not** added to `active`. Zero rAF callbacks run.
- Calling `spring.set(target)` or `spring.impulse(velocity)` adds the spring to `active` and calls `wake()`, which schedules `requestAnimationFrame(loop)` only if `frame === 0`.
- Inside `loop()`, once a spring satisfies both `Math.abs(s.value - s.target) < 1e-4` and `Math.abs(s.velocity) < 1e-3`, it snaps cleanly to `s.target`, zeroes its velocity, and deletes itself from `active`.
- When `active.size === 0`, `loop()` does not schedule another frame. At rest, the springs cost nothing.

## Two Subtle Concurrency Bugs Avoided

Look closely at `loop()` in `src/engine/spring.ts`:

```ts
for (const s of [...active]) {
  step(s, dt);
  ...
  s.onUpdate(s.value, s.velocity);
}
if (active.size && !frame) frame = requestAnimationFrame(loop);
```

1. **Snapshot iteration (`[...active]`)**: A spring's `onUpdate` callback can wake *another* spring (for example, a drag feeding a `createJelly` stretch). Iterating over a snapshot ensures the newly woken spring waits for the next frame instead of being stepped twice in the same tick.
2. **Double-queue guard (`!frame`)**: If `onUpdate` wakes a spring when `active` was about to empty, `wake()` already queued `frame`. Checking `if (active.size && !frame)` guarantees there is never more than one pending `requestAnimationFrame` callback.

A third one was fixed in version 5. A spring woken from inside a step used to restart the shared clock. On a slow page that swallowed the frame's time, over and over, and everything stood still. `wake()` now leaves the clock alone while a step is running.

## Not the Only Loop

The WebGL2 engine that draws the glass and moves the lenses runs its own loop, built on the same rule: it wakes for a reason, and stops when nothing is changing.
