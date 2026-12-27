---
title: "What Is New in Liquid Glass Version 5"
slug: "whats-new-in-version-5"
date: "2026-12-08"
category: "Release"
track: "Track 5: Packaging, Performance & DX"
readingTime: "2 min read"
summary: "New glass in every browser, new components, a melting menu, and what to check before you upgrade."
tags: ["release", "version-5", "upgrade", "webgl2", "ios26"]
author: "Zaki Sheriff"
---

Version 5 is the biggest change to the library so far. Install it with `npm i @zakisheriff/liquid-glass@latest`.

## The Same Glass in Every Browser

Until now, the best effects depended on a feature that only Chromium has. Version 5 draws all of its components with WebGL2 instead. Rims bend, lenses magnify, and frost looks the same in Safari, Chrome, and Firefox. Post 25 explains how. We have tested Chrome and Safari's engine so far. Firefox takes the same path, but has not been tested yet.

## Menus That Melt

`GlassMenu` now pours out of its button and gathers back into it. `GlassSelect` does the same, because it is built on it.

## New Components

- **`GlassTabDock`**: a tab bar with a search circle that opens into a field.
- **`GlassToolbar`**: related buttons on one piece of glass.
- **`GlassSelect`**: a pop-up button for choosing one option.
- **`GlassEditMenu`**: the bubble of actions over selected text.
- **`GlassActionSheet`**: a button whose choices spring out of it.
- **`GlassDatePicker`** and **`GlassTimePicker`**: a calendar, and wheels you can flick.

That makes 19 in total.

## Better Lenses

The lens in the tab bar, segmented control, switch, and slider has been rebuilt. It lifts, bends, and lands more like the real thing, and stretches as it speeds up and slows down.

## Smoother on Busy Pages

Springs now keep real time when frames are slow, where they used to run in slow motion. Scrolling in Safari's engine went from about 23 frames a second to between 55 and 60 in our tests, compared with the first build of the new engine.

## Before You Upgrade

- **It is larger.** About 109 KB of JavaScript gzipped as shipped, up from about 31 KB. Post 45 has the details.
- **Remote images need CORS.** Glass can only bend images it is allowed to read.
- **Custom shapes** made with `useRefraction` keep working. Add `dome: true` to give them the new glass.
- **Look at your own CSS.** If you styled parts inside our components, check them, because some of the inner markup has changed.
