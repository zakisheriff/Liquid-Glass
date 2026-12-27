---
title: "One WebGL2 Engine for Every Piece of Glass"
slug: "painted-glass-shared-webgl2-engine"
date: "2026-12-05"
category: "Cross-Browser"
track: "Track 3: Cross-Browser Rendering & GPU Architecture"
readingTime: "2 min read"
summary: "How version 5 draws all of its glass from a single WebGL2 context, and how it knows what is behind it."
tags: ["webgl2", "canvas", "safari", "firefox", "engine"]
author: "Zaki Sheriff"
---

Glass needs to know what is behind it. A web page will not tell you: there is no way to ask the browser for the pixels under an element. That one missing feature shapes the whole engine.

## Reading the Page

So the engine works it out. It walks through the elements behind a piece of glass, reads their computed styles, and paints them into a canvas itself: backgrounds and gradients, images, borders, shadows, text, SVG, masks, and clip paths. The result is a picture of the page without the glass in it.

That picture goes to the graphics card as a texture, and the glass shader bends it.

## One Context, Many Canvases

Browsers limit how many WebGL contexts a page can have, and a page with thirty buttons would pass that quickly. The engine uses **one**. It draws each piece of glass there, then hands the result to a small canvas inside the element.

Each stage of the drawing has its own small program: one blurs, one draws surfaces, one draws lenses, and others measure brightness and blend.

## Drawing Only What Changed

Taking a picture of the page is the expensive part, so the engine avoids it:

- It keeps each picture and reuses it while it is still right.
- Observers report when something on the page changes.
- Each piece of glass remembers the values it was last drawn from, and skips the frame if they are the same.
- When nothing moves, the loop stops.

## Following the Theme

Glass takes its colour from CSS, not from arguments. The engine reads the computed fill and corner radius, so a theme switch or your own custom property reaches it without extra code.

## What It Cannot See

A page is not allowed to read everything it shows. Images from another site without permission, and the inside of an iframe from another site, cannot be painted. If you put glass over a remote image, serve it with CORS headers.

If the graphics context is lost, for example after a phone wakes up, the engine rebuilds it. If WebGL2 is missing altogether, the CSS glass underneath is still there.
