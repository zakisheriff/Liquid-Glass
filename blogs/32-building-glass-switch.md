---
title: "Building GlassSwitch: A Lens on a Track, in a Real Button"
slug: "building-glass-switch"
date: "2026-12-06"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "How GlassSwitch tells a tap from a drag from a key press, and keeps a proper switch role underneath."
tags: ["glass-switch", "accessibility", "lens", "react", "ios26"]
author: "Zaki Sheriff"
---

A switch has two states and one job, and it is surprisingly hard to get right. It has to work with a tap, a drag, a drag that changes its mind, a keyboard, and a screen reader.

## The Structure

`GlassSwitch` is a real `<button role="switch">` with `aria-checked`. Inside it is a 63 by 28 pixel area that holds a coloured track and a lens:

```tsx
<GlassSurface bare width={63} height={28} borderRadius={14}>
  <span className="lg-switch__track" />
  <GlassLens control="switch" inset={2} value={checked ? 1 : 0} onChange={onSlide} />
</GlassSurface>
```

The knob is not an element you could find and style. It is the lens: solid white at rest, clear glass while it is held.

## Tap, Drag, or Both

Press and the knob swells. Let go without moving, and it flips. Drag, and the state changes as soon as you pull five pixels past the far end, without waiting for you to let go. Drag back and it changes back. That matches iOS, where you can feel the switch flip under your finger.

Past the ends, the knob resists. It never gives more than 12 pixels, however far you pull.

## The Double Toggle

A pointer press on a button also fires a `click`. If the lens flips the switch and the click flips it again, nothing appears to happen.

The component notes when a press began with a pointer and ignores the click that follows. A click with no pointer before it came from the keyboard or a screen reader, and flips the switch normally. So Space, Enter, and VoiceOver all work, and none of them count twice.

## Feedback

A flip triggers a haptic tick on devices that support it, and the track's colour fades between its two states. Set `tint` to replace the green.
