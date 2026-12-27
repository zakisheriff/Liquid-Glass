---
title: "Building GlassSpinner: Eight Spokes and No JavaScript"
slug: "building-glass-spinner"
date: "2026-12-08"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "The smallest component in the library: an Apple-style spinner that runs entirely in CSS."
tags: ["glass-spinner", "loading", "css", "accessibility", "ios26"]
author: "Zaki Sheriff"
---

Not everything needs an engine. `GlassSpinner` is the Apple-style loading indicator, with eight spokes that light up in turn, and it runs entirely in CSS.

```tsx
<GlassSpinner />
<GlassSpinner size="lg" aria-label="Loading messages" />
```

## Eight Spokes

The markup is eight empty spans. Each is turned to its own angle, and all share one fading animation with a different start time. That offset is what makes the light appear to travel round the circle.

Because it is CSS, it needs no React state and no frame loop.

## Sizes

`sm` is 16 pixels, `md` is 20, and `lg` is 32. The small ones fit inside a button or next to a line of text.

## Saying What Is Loading

It has the `progressbar` role and is called "Loading" by default. If there is more than one on the page, give each a better name with `aria-label`. The spokes are hidden from screen readers.

## Reduced Motion

For people who turn motion down, the spokes stop and stay at graded brightness, so it still reads as a spinner.

## When Not to Use It

A spinner says something is happening, not how long it will take. If you know the progress, show it. If content is about to fill a known space, a placeholder of the same size is calmer, and the page will not jump.
