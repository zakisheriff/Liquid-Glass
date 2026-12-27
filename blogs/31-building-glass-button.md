---
title: "Engineering GlassButton: Pill-to-Circle Morphing, Five Material Variants, and Link Semantics"
slug: "building-glass-button"
date: "2026-12-06"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "How GlassButton combines usePress, useRefraction, five material variants, icon-only circular sizing, and polymorphic anchor rendering."
tags: ["GlassButton", "react", "components", "accessibility", "variants"]
author: "Zaki Sheriff"
---

`GlassButton` is the foundational interactive control in `@zakisheriff/liquid-glass`. It looks like a simple pill, yet it packs five material variants, three height presets (`36px`, `44px`, `52px`), polymorphic `<button>`/`<a>` rendering, press feedback, and glass that bends the page at its rim in every browser.

## Five Material Variants

1. `glass` (default): Frosted translucent material (`--lg-fill`) with full rim refraction.
2. `clear`: Lower material density (`--lg-clear-amount`) for media overlays and busy photography.
3. `tinted`: Regular glass with a colored label (`tint`, defaulting to `--lg-accent`).
4. `tinted-filled`: A soft tinted wash with a matching colored label.
5. `filled`: Solid vibrant fill with high-contrast foreground text—ideal for primary CTAs.

Adding `destructive` switches the label (or fill on `filled`) to `--lg-red` for irreversible actions.

## Automatic Pill-to-Circle Morphing

Pass `icon={<PlusIcon />}` with no `children`, and `GlassButton` automatically switches to a square aspect ratio with `999px` border radius—turning into a crisp circular icon button. Because there is no visible text, TypeScript/docs remind developers to provide an `aria-label`.

## Polymorphic `href` Support

When `href` is passed, `GlassButton` renders a native `<a>` element instead of `<button>` so Cmd/Ctrl-click, middle-click, and hover URL previews work natively. Meanwhile, `usePress` cancels `dragstart` so dragging a glass link doesn't trigger the browser's ghost-link drag preview.

## How Strong the Bend Is

`intensity` runs from 1 (subtle) to 10 (heavy), with 5 as the default. It scales how hard the rim bends what is behind it, so a large button on a photo can look thicker than a small one in a toolbar.
