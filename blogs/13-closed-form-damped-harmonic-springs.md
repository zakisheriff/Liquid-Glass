---
title: "Zero-Drift Animation: Solving Damped Harmonic Springs Analytically in JavaScript"
slug: "closed-form-damped-harmonic-springs"
date: "2026-12-03"
category: "Spring Physics"
track: "Track 2: Spring Physics & Tactile Interaction"
readingTime: "2 min read"
summary: "Why src/engine/spring.ts solves the second-order ODE x'' + c x' + k x = 0 in closed form instead of using semi-implicit Euler integration."
tags: ["spring-physics", "ode", "animation", "math", "zero-drift"]
author: "Zaki Sheriff"
---

Most JavaScript spring libraries use numerical integration—typically semi-implicit Euler or Verlet—stepping `v += a * dt; x += v * dt` every frame. That works for loose animations, but it has two notorious flaws:
1. **Timestep dependence**: A stiff spring (`stiffness > 600`) at 60Hz (`dt = 16.6ms`) behaves differently than at 120Hz (`dt = 8.3ms`), and can even explode if a background tab resumes with a large `dt`.
2. **Energy drift**: Numerical integrators add or lose energy over time, altering how many times a jelly droplet wobbles before settling.

In `src/engine/spring.ts`, `step(s, dt)` solves the damped harmonic oscillator **analytically in closed form** for every frame.

## The Three Regimes of $x'' + c x' + k x = 0$

Let $x = \text{value} - \text{target}$, $v = \text{velocity}$, $\text{half} = c / 2$, and the discriminant $\Delta = (c / 2)^2 - k$.

### 1. Critically Damped ($|\Delta| < 10^{-6}$)
$$x(t) = e^{-\frac{c}{2} t} \left(x_0 + \left(v_0 + \frac{c}{2} x_0\right) t\right)$$
Fastest possible return to `target` without overshooting. Used for colour cross-fades (`SPRINGS.fade`) and for closing sheets and popovers.

### 2. Overdamped ($\Delta > 0$)
With real roots $r_1 = -\text{half} + \sqrt{\Delta}$ and $r_2 = -\text{half} - \sqrt{\Delta}$:
$$x(t) = a e^{r_1 t} + b e^{r_2 t}$$
Heavy, viscous settling with zero bounce.

### 3. Underdamped ($\Delta < 0$) — The Jelly Wobble
With angular frequency $\omega = \sqrt{-\Delta}$:
$$x(t) = e^{-\frac{c}{2} t} \left(x_0 \cos(\omega t) + \frac{v_0 + \frac{c}{2} x_0}{\omega} \sin(\omega t)\right)$$

Because this is the exact analytical solution, you can pass *any* `dt`—8.3ms on a ProMotion display, 16.6ms on a 60Hz monitor, or 50ms during a heavy layout—and the spring lands on the **exact** same curve every time, with zero numerical drift.

## Clamping `dt` to `0.25s`

`loop()` clamps `dt = Math.min(0.25, Math.max(0, (time - last) / 1000))`. It used to stop at `0.064`, which had a side effect: on a busy machine, any frame slower than 64ms lost the rest of its time, and springs ran in slow motion. Since every step is solved exactly, a slow frame can safely take its whole time at once, so springs now keep real time.

The quarter-second limit is still there for one case. If you leave the tab for ten seconds and come back, the animation should not have finished before you see it.
