---
title: "Extending the Library: Building Custom Glass Surfaces with useRefraction, usePress, and createSpring"
slug: "building-custom-glass-components-with-engine-primitives"
date: "2026-12-08"
category: "Architecture"
track: "Track 5: Packaging, Performance & DX"
readingTime: "2 min read"
summary: "How to use the exported engine primitives—useRefraction, usePress, createSpring, springFrom, SPRINGS, and haptic—to build custom Liquid Glass components."
tags: ["useRefraction", "usePress", "createSpring", "custom-components", "api"]
author: "Zaki Sheriff"
---

While `@zakisheriff/liquid-glass` ships 19 ready-to-use components, `src/index.ts` also exports the core engine primitives so you can build custom refracting widgets—like floating media players, custom dials, or bespoke badges—with the exact same physics.

## Exported Engine API

```tsx
import {
  useRefraction,
  usePress,
  createSpring,
  springFrom,
  SPRINGS,
  haptic,
  setGlassQuality,
} from '@zakisheriff/liquid-glass';
```

## Example: A Custom Refracting Pill Badge

```tsx
'use client';

import { useRef } from 'react';
import { useRefraction, usePress, haptic } from '@zakisheriff/liquid-glass';

export function GlassBadge({ label, onClick }: { label: string; onClick?: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);

  // 1. Add tactile swell, drag lean, and jelly release
  usePress(ref, { grow: 0.14, lean: 8 });

  // 2. Glass drawn by the WebGL2 engine, the same in every browser
  useRefraction(ref, { kind: 'surface', dome: true, bezel: 16, thickness: 28, strength: 1 });

  return (
    <button
      ref={ref}
      type="button"
      className="lg-glass"
      data-liquid-glass=""
      style={{ borderRadius: 999, padding: '10px 18px' }}
      onClick={() => {
        haptic();
        onClick?.();
      }}
    >
      {label}
    </button>
  );
}
```

With just `usePress`, `useRefraction`, and `className="lg-glass"`, your component gets the same glass as the built-in ones, the light and dark theme, and support for reduced motion.

## Why `dome: true`

It is the switch between two kinds of drawing. With it, the element is drawn like every component in the library, in Chrome, Safari, and Firefox. Without it, the bend is baked into an SVG filter that affects the live page in Chromium only. Leave it out only if that is what you want.
