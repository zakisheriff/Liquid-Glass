---
title: "Building GlassMenu: A Button That Melts Into Its List"
slug: "building-glass-menu-and-popover"
date: "2026-12-06"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "How GlassMenu merges two pieces of glass so a button pours into its menu, and gathers back when it closes."
tags: ["glass-menu", "morphing", "springs", "accessibility", "ios26"]
author: "Zaki Sheriff"
---

On iOS 26 a menu does not appear next to its button. The button turns into it. `GlassMenu` does the same: the pill shrinks to a drop, the drop pours into a growing panel, and on closing it all gathers back.

## Two Pieces of Glass That Merge

The button and the panel are two separate surfaces inside one `GlassGroup`. The group has a `merge` distance of 16 pixels. Within that distance the shader blends their outlines into one shape, so they stretch toward each other, join, and separate like drops of water.

Nothing in the page changes shape to do this. The two pieces only move and resize. The liquid look comes from drawing them together.

## Two Sets of Timing

Opening uses a livelier spring than closing: `(0.35, 0.75)` against `(0.49, 0.8)`. Around those, shorter curves handle the details: when the button dips, when its label fades, how the rows come into focus, and the small hop as the button lands again. Icon buttons have their own set, because a circle melts differently from a pill.

In Safari, layers that change size fade instead of blurring, to avoid a one-frame flash.

## Press, Slide, Release

You can tap to open and tap to choose. You can also do it in one movement: hold, slide down to a row, and let go. The menu opens after 110 milliseconds of holding. A highlight glides between rows as you move.

## Rows

```tsx
<GlassMenu
  aria-label="Photo actions"
  icon={<Ellipsis />}
  items={[
    { label: 'Share', icon: <Share />, onSelect: share },
    { label: 'Duplicate', onSelect: duplicate },
    { label: 'Delete', destructive: true, separator: true, onSelect: remove },
  ]}
/>
```

Rows can be checked, destructive, or disabled. `separator` draws a line above a row to start a new group. `compact` ones sit side by side in a row of icons at the top.

`align` sets which edge the menu grows from, and it flips when there is no room.

## Keyboard

Arrow keys, Home, and End move through the rows, Enter chooses, and Escape closes. Focus returns to the button.

## The Other Pop-Up

Date pickers and action sheets use a different internal component, `Popover`. It keeps the button in place and springs a panel out beside it.
