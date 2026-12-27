---
title: "Designing Light and Dark Liquid Glass Tokens: Luminance, Contrast, and Rim Opacity"
slug: "light-and-dark-glass-material-tokens"
date: "2026-12-05"
category: "Design Systems"
track: "Track 3: Cross-Browser Rendering & GPU Architecture"
readingTime: "2 min read"
summary: "How src/styles/base.css tunes fill opacity, brightness, saturation, rim opacity, and outline contrast between light and dark themes."
tags: ["design-tokens", "dark-mode", "css-variables", "contrast", "theming"]
author: "Zaki Sheriff"
---

You cannot create dark-mode Liquid Glass simply by inverting white fills to black. Black translucent fills over dark photography turn muddy, while bright white specular rims look like harsh neon outlines.

In `src/styles/base.css`, `:where(:root, [data-theme='light'])` and `:where([data-theme='dark'])` calibrate every optical parameter separately.

## Material Density & Brightness

- **Light mode**: `--lg-fill: rgb(255 255 255 / 0.46)`, `--lg-brightness: 1.08`, `--lg-saturate: 1.5`. The glass lifts background brightness slightly so dark labels (`rgb(0 0 0 / 0.88)`) stay crisp.
- **Dark mode**: `--lg-fill: rgb(112 118 134 / 0.24)`, `--lg-brightness: 0.74`, `--lg-saturate: 1.45`. Notice the fill is a cool slate grey rather than pure black, and `--lg-brightness: 0.74` gently dims bright photos behind the glass so white text (`rgb(255 255 255 / 0.96)`) remains effortlessly readable.

## Rim Opacity & Clear Lens Contours

- In light mode, `--lg-rim-opacity: 1` and `--lg-outline: rgb(20 30 50 / 0.07)` give clear lenses (`--lg-lens-fill: rgb(255 255 255 / 0.1)`) a delicate slate contour so they don't vanish over white surfaces.
- In dark mode, `--lg-rim-opacity: 0.5` halves the specular rim brightness, and `--lg-lens-fill: rgb(28 28 30 / 0.3)` deepens the droplet interior.

## Zero-Specificity `:where()` Selectors

The WebGL2 engine reads these values too. It takes the computed fill of each element, so changing a token changes the drawn glass, not only the CSS fallback.

Wrapping theme tokens in `:where(...)` keeps selector specificity at `0`, making it trivial for any application to override `--lg-accent`, `--lg-fill`, or `--lg-blur` in its own stylesheet without `!important`.
