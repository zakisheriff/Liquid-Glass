---
title: "Respecting prefers-reduced-motion and Ensuring Accessible Contrast Over Arbitrary Backdrops"
slug: "reduced-motion-and-high-contrast-glass"
date: "2026-12-08"
category: "Accessibility"
track: "Track 5: Packaging, Performance & DX"
readingTime: "2 min read"
summary: "How @zakisheriff/liquid-glass handles prefers-reduced-motion in springs and WebGL lenses, plus contrast guidelines for translucent UIs."
tags: ["accessibility", "reduced-motion", "contrast", "a11y", "wcag"]
author: "Zaki Sheriff"
---

Tactile spring physics and optical refraction should never come at the expense of motion sensitivity or legibility.

## `prefers-reduced-motion: reduce` Across Every Layer

In `src/engine/spring.ts`:

```ts
export function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}
```

When `prefersReducedMotion()` is true:
- Every `createSpring().set(target)` snaps **immediately** to `target` with `velocity = 0` without queuing a `requestAnimationFrame` loop.
- The WebGL2 engine checks the same setting and stops surfaces and lenses from stretching.

## Reduced Transparency and Increased Contrast

Two more settings change the glass itself. With `prefers-reduced-transparency`, it becomes at least 88% opaque and more frosted. With `prefers-contrast: more`, that rises to 96%, which is close to a solid panel. Both follow the system setting, with nothing for you to configure.

## Contrast Over Arbitrary Backdrops

Translucent glass inherits whatever sits behind it. To keep text legible:
- `GlassCard` defaults to `regular`, which is frosted, rather than `clear`.
- Dark mode uses `--lg-brightness: 0.74` to gently tamp down bright background highlights behind white text.
- Destructive alert buttons use `--lg-alert-red` (`#d70015` in light mode) for stronger contrast on grey glass plates.
- Every icon-only control (`GlassButton`, `GlassToolbar`, `GlassNav`) is designed to require `aria-label` or visible text, and all sliders, switches, and tablists expose full keyboard navigation.
