---
title: "Engineering GlassInput: Search Fields, Trailing Accessories, and Protecting Text Caret Gestures"
slug: "building-glass-input"
date: "2026-12-06"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "How GlassInput builds refracting text and search fields with clear buttons, trailing accessories, and conflict-free text selection."
tags: ["GlassInput", "forms", "search", "accessibility", "text-input"]
author: "Zaki Sheriff"
---

Putting a text `<input>` inside a touch-reactive glass shell introduces a classic conflict: the glass wants to swell and lean when touched, while the user needs rock-solid caret placement, double-tap word selection, and iOS Paste menus.

`GlassInput` combines `useRefraction`, `usePress`, and `editsText()`. It gives a little when you press it, by design: it grows by 3% at most and leans no more than a few pixels.

## Search Mode & Clear Button

Passing `type="search"` automatically equips `GlassInput` with a leading magnifying glass icon and a native-feeling circular clear button (`onClear` / `onChange('')`) that appears whenever the field has a value.

## Trailing Accessories

Like an iOS search bar with a microphone or filter button, `GlassInput` accepts a `trailing` React node (such as an icon button) inside the right end of the glass pill without shifting the input's vertical alignment.

## Caret & Selection Protection

In `usePress`, any `pointerdown` whose target matches `editsText()` when the field is already `document.activeElement` skips the press-swell and `selectstart` guard. That means:
- Tapping the outer glass rim or leading icon gives subtle tactile feedback.
- Dragging across text inside the input selects characters smoothly without the field sliding around under your finger.
- Holding on iOS brings up the native Paste / Look Up callout without `usePress` dismissing it.
