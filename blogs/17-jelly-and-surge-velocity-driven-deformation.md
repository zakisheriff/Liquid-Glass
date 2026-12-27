---
title: "Jelly and Surge: Velocity- and Acceleration-Driven Droplet Deformation"
slug: "jelly-and-surge-velocity-driven-deformation"
date: "2026-12-03"
category: "Spring Physics"
track: "Track 2: Spring Physics & Tactile Interaction"
readingTime: "2 min read"
summary: "How createJelly and createSurge in src/engine/spring.ts deform lifted lenses based on pointer velocity and acceleration."
tags: ["jelly", "surge", "velocity", "acceleration", "droplet-physics"]
author: "Zaki Sheriff"
---

Static scaling looks mechanical. When you flick a droplet across the screen, it should elongate as it accelerates, glide smoothly at cruise speed, compress slightly as it brakes into its target slot, and wobble once or twice before coming to rest.

`src/engine/spring.ts` has two building blocks for this: `createJelly()` and `createSurge()`. The lenses in version 5 have their own motion, built on the same idea (see post 19), so today these two are internal helpers. The maths is worth knowing if you build something similar.

## `createJelly`: Velocity-Driven Stretch

`createJelly(onUpdate, max, speed)` wraps a loose underdamped spring (`SPRINGS.jelly = springFrom(0.3, 0.3)`):

```ts
feed(velocity: number, reach = max) {
  spring.set(reach * Math.tanh(Math.abs(velocity) / speed));
}
```

Using `Math.tanh()` provides natural saturation: slow drags stretch linearly with speed, while a violent flick asymptotically approaches `reach` without ever smearing the pill into an unreadable noodle. When the finger stops (`velocity → 0`), the low damping fraction (`0.3`) makes the stretch overshoot into negative values (briefly taller and narrower) before settling.

## `createSurge`: Acceleration-Driven Deformation

While `createJelly` reacts to *speed*, `createSurge` reacts to *change in speed* (acceleration):

```ts
const before = pace;
pace += (Math.abs(velocity) - pace) * (1 - Math.exp(-step / 0.035));
gain += ((pace - before) / step - gain) * (1 - Math.exp(-step / 0.03));
if (velocity === 0) gain = 0;
spring.set(reach * Math.tanh(gain / scale));
```

Because `pointermove` events arrive at irregular intervals (especially on 60Hz vs 120Hz touch digitizers or over USB mice), taking a raw finite difference `(v2 - v1) / dt` would be unbearably noisy. `createSurge` applies two cascaded exponential low-pass filters (`τ = 35ms` for `pace`, `τ = 30ms` for `gain`), producing a clean, physical acceleration signal that stretches the droplet at takeoff and squishes it on braking.
