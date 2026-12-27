---
title: "Building GlassCard: Regular, Clear, and Control Glass"
slug: "building-glass-card"
date: "2026-12-06"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "The three kinds of GlassCard, when to use each, and how to make one respond to touch."
tags: ["glass-card", "container", "variants", "design-system", "ios26"]
author: "Zaki Sheriff"
---

`GlassCard` is the container: glass behind whatever you put in it. It looks simple, and most of the decisions are about keeping the content readable.

## Three Variants

- **`regular`** is the default. It is frosted, so text and controls stay readable over a busy photo.
- **`clear`** is nearly transparent and shows the picture behind it almost unchanged. Use it over images, with few words and white text.
- **`control`** is the same glass as buttons and bars. Use it for small panels that belong with your controls.

```tsx
<GlassCard variant="clear" interactive>
  <h3>Now Playing</h3>
</GlassCard>
```

If you are unsure, use `regular`. `clear` over plain white has nothing to show.

## Thickness Follows Size

You do not set how thick a card is. The engine works it out from the shorter side, so a small card looks like a chip of glass and a large one like a slab, with more frost and a wider shadow.

## Making It Respond

`interactive` lets a card swell and lean under your finger the way a button does. It changes the feel only. If pressing the card should *do* something, put a button or a link inside it, so the keyboard can reach it too.

## Keeping Content on Top

The glass is a canvas inside the card, behind its children. The card is its own stacking context, so the canvas can never end up above your text, and nothing on the page can slip between them.

## Cards on Cards

Try not to stack glass on glass. It costs more to draw, and two frosted layers mostly look like fog. Inside a card, plain fills and dividers read better.
