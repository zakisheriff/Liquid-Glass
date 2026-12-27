---
title: "Building GlassSelect and GlassEditMenu"
slug: "building-glass-select-and-edit-menu"
date: "2026-12-07"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "A pop-up button that never changes width, and the bubble of actions iOS shows over selected text."
tags: ["glass-select", "glass-edit-menu", "menu", "accessibility", "ios26"]
author: "Zaki Sheriff"
---

Two small components with one thing in common: most of the work went into making sure nothing jumps.

## GlassSelect

```tsx
<GlassSelect
  aria-label="Sort by"
  options={['Newest', 'Oldest', { value: 'az', label: 'Name A–Z' }]}
  value={sort}
  onChange={setSort}
/>
```

Options can be plain strings, or objects with a label, an icon, and `disabled`.

It is a `GlassMenu` underneath, so the button melts into its list and gathers back. Check marks sit on the left, as on iOS.

### A Width That Holds Still

If the button were as wide as the current choice, picking another would resize it, and everything beside it would shift. So the button is always as wide as its *longest* option. CSS does this with a hidden copy of that text, and no measuring is needed.

### What Screen Readers Hear

The button's name joins your label and the current value: "Sort by, Newest". The options are announced as a set where one is checked.

## GlassEditMenu

This is the Copy, Look Up, Translate bubble. You decide when it is open and where it goes:

```tsx
<GlassEditMenu
  open={selecting}
  onClose={() => setSelecting(false)}
  items={[
    { label: 'Copy', onSelect: copy },
    { label: 'Look Up', onSelect: lookUp },
    { label: 'Translate', onSelect: translate },
    { label: 'Share', onSelect: share },
  ]}
  style={{ position: 'absolute', left: x, top: y }}
/>
```

It shows three items at a time, and `pageSize` changes that. When there are more, an arrow leads to the next page.

It pops in with a small bounce and leaves quickly without one. Closing is never the interesting part, so it should not make anyone wait. Escape closes it.

Positioning is left to you because only your app knows where the selection is.
