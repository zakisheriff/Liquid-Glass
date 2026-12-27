---
title: "Building GlassNav: The iOS 26 Tab Bar"
slug: "building-glass-nav"
date: "2026-12-06"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "A tab bar with a lens you can tap, drag, and steer with the keyboard, built on the shared LiquidBar."
tags: ["glass-nav", "tab-bar", "lens", "accessibility", "ios26"]
author: "Zaki Sheriff"
---

The floating tab bar is the first thing most people picture when they think of iOS 26. `GlassNav` is that bar: a pill of glass, a row of tabs, and a lens that marks the selected one.

```tsx
<GlassNav
  items={[
    { icon: <House />, activeIcon: <HouseFill />, label: 'Home' },
    { icon: <Star />, activeIcon: <StarFill />, label: 'Saved' },
  ]}
  activeIndex={tab}
  onChange={setTab}
  aria-label="Main"
/>
```

## Built on `LiquidBar`

`GlassNav`, `GlassSegmented`, and the tabs of `GlassAgentTabBar` share one internal component. `LiquidBar` puts a list of buttons on a glass surface and a `GlassLens` over it. What differs is the size, the roles, and what the lens shows.

That sharing pays off. A fix to dragging or to keyboard support lands in all three.

## Icons Fill In Under the Glass

Give an item an `activeIcon` and the lens draws that version. Drag slowly across an outline star and it fills in exactly as far as the lens covers it. Without `activeIcon`, the lens shows the normal icon in the accent colour.

## Tap or Drag

A tap sends the lens gliding to the tab. A press on any tab picks the lens up there, and you can carry on dragging along the bar. The tab under the lens becomes the selected one as you pass, with a haptic tick each time. At the ends, the lens stops.

## Keyboard and Screen Readers

The items are real buttons with the `tab` role inside a `tablist`. Only the selected one is a tab stop. Arrow keys move along the bar and wrap at the ends, and Home and End jump. The lens's own copy of the icons is hidden from assistive technology, so nothing is read twice.

## Options

- `showLabels` puts text under each icon.
- `intensity` from 1 to 10 sets how strongly the bar bends.
- For a tab bar with search beside it, see `GlassTabDock`.
