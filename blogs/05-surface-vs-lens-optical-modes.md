---
title: "Surface vs. Lens: Why Bars Bend at the Rim While Droplets Magnify"
slug: "surface-vs-lens-optical-modes"
date: "2026-12-01"
category: "Optical Physics"
track: "Track 1: Optical Physics & Refraction Engine"
readingTime: "2 min read"
summary: "The two kinds of glass in Liquid Glass: resting surfaces, and the lenses that lift out of them."
tags: ["surface", "lens", "optics", "design-system", "refraction"]
author: "Zaki Sheriff"
---

Look closely at iOS 26 and you will find two kinds of glass:

1. **Surfaces** are what controls are made of: buttons, bars, cards, sheets. The middle stays flat so text is readable, and only the rim bends.
2. **Lenses** are what you hold: the pill of a tab bar, the knob of a switch, the thumb of a slider. At rest they look solid. Touch one and it rises into a clear droplet.

## In the Code

Surfaces go through one hook. Every component passes `dome: true`, which hands the element to the WebGL2 engine:

```tsx
useRefraction(ref, { kind: 'surface', dome: true, bezel: 22, thickness: 42 });
```

Lenses are a component of their own, placed inside a piece of glass:

```tsx
<GlassSurface bare width={63} height={28} borderRadius={14}>
  <span className="lg-switch__track" />
  <GlassLens control="switch" inset={2} value={checked ? 1 : 0} onChange={onSlide} />
</GlassSurface>
```

`bare` means the surface itself draws nothing. A switch has no glass bar behind it, only a lens over a track.

## How Each Control Uses Them

| Component | Surface | Lens |
| --- | --- | --- |
| `GlassButton`, `GlassCard`, `GlassSheet` | Yes | None |
| `GlassNav` | The bar | `tabs`, magnifies 1.16x |
| `GlassSegmented` | The bar | `segments`, no magnification |
| `GlassAgentTabBar` | The message field | `tabs`, with no bar behind it |
| `GlassSwitch` | None (`bare`) | `switch` |
| `GlassSlider` | None (`bare`) | `slider` |

## Why Surfaces Do Not Magnify

If a card enlarged everything behind it, the page would seem to jump as it scrolled underneath, and text on the card would sit over a picture that never lines up with its surroundings. Keeping the bend at the rim gives you the depth without that cost.

A lens is the opposite. You are holding it, it covers one item, and making that item bigger is the point.
