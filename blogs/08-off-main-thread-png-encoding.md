---
title: "Eliminating Frame Drops: Off-Main-Thread toBlob Encoding for Baked Refraction Maps"
slug: "off-main-thread-png-encoding"
date: "2026-12-01"
category: "Performance"
track: "Track 1: Optical Physics & Refraction Engine"
readingTime: "2 min read"
summary: "Why canvas.toDataURL() makes an animation stutter, and how async toBlob() encoding avoids it for baked glass."
tags: ["performance", "canvas", "toBlob", "frame-drops", "refraction"]
author: "Zaki Sheriff"
---

The built-in components no longer need baked images. Custom shapes that use `useRefraction` without `dome` still do: each one gets a displacement map and a rim image that match its size. How you turn those into images matters more than how you calculate them.

## Why `toDataURL()` Blocks

`HTMLCanvasElement.toDataURL()` is **synchronous**. It compresses the whole picture, turns it into base64, and only then hands control back. On a large panel that is long enough to miss a frame, and it lands exactly when the panel is trying to animate in.

## The `toBlob()` Pipeline

`encode()` in `src/engine/refraction.ts` uses `canvas.toBlob()` instead:

```ts
function encode(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((done) => {
    if (typeof canvas.toBlob !== 'function' || typeof FileReader !== 'function') {
      return done(canvas.toDataURL());
    }
    canvas.toBlob((blob) => {
      if (!blob) return done(canvas.toDataURL());
      const reader = new FileReader();
      reader.onload = () => done(reader.result as string);
      reader.onerror = () => done(canvas.toDataURL());
      reader.readAsDataURL(blob);
    });
  });
}
```

The browser can take a copy of the pixels and do the compression in the background, so the main thread stays free for the animation. It also means the same scratch canvas can be reused straight away for the next image.

## Waiting Without Hanging

`whenBaked()` resolves once nothing is left to bake, or after 160 milliseconds, whichever comes first. `GlassSheet` and `GlassAlert` call it before they animate in, so any baked glass inside them is ready on the first frame. If there is none, it resolves right away.

## Queued Work

Bakes do not all run at once. Glass near the viewport goes first and the rest waits for the browser to be idle, so a long page does not pay for shapes nobody has scrolled to yet.
