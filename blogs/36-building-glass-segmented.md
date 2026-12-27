---
title: "Building GlassSegmented: Radio Buttons Under a Lens"
slug: "building-glass-segmented"
date: "2026-12-06"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "How GlassSegmented reuses the tab bar's lens with different roles, sizes, and drag rules."
tags: ["glass-segmented", "lens", "radio-group", "accessibility", "ios26"]
author: "Zaki Sheriff"
---

A segmented control looks like a small tab bar. It means something different. Tabs move you to another view, while segments pick one value out of a few. `GlassSegmented` shares its code with `GlassNav` and changes the parts where that difference matters.

## Roles

`GlassNav` is a `tablist` of tabs. `GlassSegmented` is a `radiogroup` of radio buttons, so a screen reader announces it as a choice. The keyboard works as people expect from radio buttons: one tab stop, and arrow keys to change the selection.

## No Magnification

The tab bar enlarges what is under its lens by 16%. Segments hold text at a normal reading size, and enlarging a word only for the moment you drag over it looks like a mistake. So the segments lens does not magnify. It lifts, bends the bar at its edge, and lets the label through unchanged.

## Pick Up the Lens, or Tap Somewhere Else

On a tab bar, pressing any tab brings the lens to you. A segmented control is stricter, as it is on iOS:

- Press the **selected** segment and you pick up the lens. Now you can drag it.
- Press **another** segment and nothing moves until you let go. Slide off before that and you can change your mind.

Pulling the lens past either end gives a little and springs back.

## Sizes

The default suits a page. `size="sm"` is for toolbars and tight layouts. The lens grows in proportion, so the small one does not balloon over its neighbours.

## Label Widths

Segments share the width equally. If your labels vary a lot in length, shorten the long one. If you cannot, a `GlassSelect` is probably the better control.
