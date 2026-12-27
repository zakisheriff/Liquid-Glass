---
title: "Engineering GlassAlert: Modal Focus Trapping, Pull-to-Stretch Resistance, and Adaptive Button Stacking"
slug: "building-glass-alert"
date: "2026-12-07"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "How GlassAlert recreates iPhone-style modal alerts with spring pop-ins, rubber-banded pull resistance, and accessible focus locking."
tags: ["GlassAlert", "modals", "accessibility", "focus-trap", "rubberband"]
author: "Zaki Sheriff"
---

`GlassAlert` brings the classic iOS modal dialog to React—a compact refracting card centered over a dimmed scrim for short confirmations and questions.

## Adaptive Button Layout

Two buttons sit side by side. Three or more stack vertically. Actions support `role: 'cancel'` (bolded) and `role: 'destructive'` (using `--lg-alert-red` for higher contrast against the grey glass button surface).

## Tactile Pull Resistance

Try dragging a `GlassAlert` on iOS and it gives slightly under your finger before springing back into place. `GlassAlert` uses `usePress` with very small numbers for this (`lean: 9`), so it moves a few pixels and no more.

## A Real Dialog

The alert is a native `<dialog>` opened with `showModal()`, with the `alertdialog` role. The browser then does the hard parts: it blocks the page behind, keeps keyboard focus inside, and puts the alert above everything else.

- `Escape`, or a tap on the backdrop, calls `onClose()`.
- Focus goes back to where it was when the alert closes.
- `container` keeps the alert inside a frame, for previews.
