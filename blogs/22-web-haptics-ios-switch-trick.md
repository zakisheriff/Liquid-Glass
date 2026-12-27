---
title: "Tactile Feedback on the Web: Vibration API on Android and the Hidden <input switch> Trick on iOS 18+"
slug: "web-haptics-ios-switch-trick"
date: "2026-12-04"
category: "Interaction"
track: "Track 2: Spring Physics & Tactile Interaction"
readingTime: "2 min read"
summary: "How src/engine/haptics.ts triggers native Taptic Engine feedback on iOS Safari 18+ and Vibration API pulses on Android without console warnings."
tags: ["haptics", "ios18", "safari", "vibration-api", "mobile-web"]
author: "Zaki Sheriff"
---

Visual spring physics is only half of tactile feedback; on mobile devices, a subtle physical tick when a `GlassSwitch` flips or a `GlassNav` lens crosses into a new tab completes the iOS feel.

On Android, `navigator.vibrate(8)` works out of the box. On iOS Safari, however, Apple has never exposed `navigator.vibrate`. Yet in `src/engine/haptics.ts`, `haptic()` triggers genuine Taptic Engine feedback on iOS 18+!

## The Hidden `<input type="checkbox" switch>` Trick

In Safari 18, Apple introduced HTML `<input type="checkbox" switch>`—and wired native Taptic Engine selection haptics directly to user-initiated toggles of that control.

`haptic()` exploits this cleanly:

```ts
if (!label?.isConnected) {
  label = document.createElement('label');
  label.setAttribute('aria-hidden', 'true');
  label.style.cssText = 'position:fixed;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;left:-9px;top:-9px';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.setAttribute('switch', '');
  input.tabIndex = -1;
  label.append(input);
  document.body.append(label);
}
label.click();
```

Clicking the `<label>` inside a user gesture handler (`pointerdown` / `pointerup`) toggles the off-screen switch and fires the native iOS selection tick, while `aria-hidden="true"` and `tabIndex = -1` keep it invisible to screen readers and keyboard navigation.

## Avoiding Chrome Console Warnings

Calling `navigator.vibrate()` on desktop Chrome or without a coarse pointer logs a noisy intervention warning in DevTools. `haptic()` checks `matchMedia('(pointer: coarse)').matches` first, so desktop browsers skip the call silently.
