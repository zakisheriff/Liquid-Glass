---
title: "Preventing Stray Text Selection During Long-Press Drags on iOS and Desktop"
slug: "selection-guarding-and-touch-ownership"
date: "2026-12-04"
category: "Interaction"
track: "Track 2: Spring Physics & Tactile Interaction"
readingTime: "2 min read"
summary: "How src/engine/selection.ts and touchmove/dragstart guards stop iOS and desktop browsers from hijacking long-press glass gestures."
tags: ["selection", "touch", "ios", "pointer-events", "ux"]
author: "Zaki Sheriff"
---

Nothing breaks the illusion of a physical glass control faster than dragging a `GlassButton` or `GlassNav` pill and watching the browser highlight half the page's text in blue—or on Safari, pop up a floating link preview and steal the pointer.

`src/engine/selection.ts` and `src/engine/press.ts` work together to give interactive glass clean gesture ownership without breaking real text editing.

## `guardSelection(el)`

When you long-press a control on iOS, WebKit initiates a text selection and happily extends it into neighboring labels if your finger drifts. `guardSelection()` hooks four capture-phase listeners:
1. On `pointerdown` inside `el`, if the target is **not** a text-editing field, it sets `held = true` and clears any active `window.getSelection()` range.
2. On `document`'s `selectstart` (capture phase), if `held` is true, it calls `event.preventDefault()`.
3. On `pointerup` / `pointercancel`, it resets `held = false` and clears any stray range.

## Respecting Text Inputs with `editsText()`

Inside `GlassInput` or `GlassAgentTabBar`, a user *wants* to long-press text to move the caret or open the iOS Paste menu. `editsText(target)` checks:

```ts
const TEXT_FIELD =
  'input:not([type="range"], [type="checkbox"], [type="radio"], [type="button"], [type="submit"], [type="color"], [type="file"]), textarea, [contenteditable]:not([contenteditable="false"])';
```

If `editsText(event.target)` is true and the field is `document.activeElement`, `usePress` steps aside completely—moving the glass while typing would dismiss the native iOS Paste/Autocorrect callout!

## Blocking Browser Native Drag (`dragstart`) and Older iOS Scroll (`touchmove`)

In `usePress`:
- `dragstart` calls `event.preventDefault()` (unless editing text), stopping Safari and Chrome from dragging an `<a>` or `<img>` inside a `GlassButton`.
- `touchmove` (`passive: false`) calls `event.preventDefault()` while `pointer` is active, ensuring older iOS versions that ignore CSS `touch-action` don't scroll the page mid-drag.
