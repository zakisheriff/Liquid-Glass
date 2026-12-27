---
title: "No Runtime Dependencies: What Is in the Bundle"
slug: "zero-dependency-31kb-bundle-architecture"
date: "2026-12-08"
category: "Architecture"
track: "Track 5: Packaging, Performance & DX"
readingTime: "2 min read"
summary: "What Liquid Glass weighs in version 5, why it grew, and how the package is put together."
tags: ["bundle-size", "tsup", "zero-dependencies", "esm", "packaging"]
author: "Zaki Sheriff"
---

Install `@zakisheriff/liquid-glass` and you get one package. React and React DOM are peers, so your app's own copies are used. Nothing else comes along.

## The Size, Plainly

This post used to say 31 KB. That was true of version 4. Version 5 is bigger:

| | Gzipped |
| --- | --- |
| JavaScript, as shipped | about 109 KB |
| JavaScript, after your bundler minifies it | about 85 KB |
| CSS | about 10 KB |

These come from a build made just before release. Your own number depends on your bundler.

## Where It Went

Nearly all of the growth is the WebGL2 engine. It reads the page, paints its own picture of it, and bends that picture, and it takes a lot of code to paint text, gradients, masks, and SVG faithfully.

In exchange, glass bends in Safari, Chrome, and Firefox alike. Version 4 was lighter because it leaned on a browser feature only Chromium has.

If every kilobyte counts on your page, weigh that up. For one frosted header, a line of CSS with `backdrop-filter: blur()` may be all you need.

## How It Is Built

- **tsup** bundles the source into an ES module and a CommonJS file, with type declarations.
- CSS is one file that you import once.
- The output is not minified, so stack traces stay readable. Your bundler minifies it with the rest of your app.
- The components are client components, marked with `'use client'`, so they work in the Next.js App Router.

## Loading It Later

If glass only appears on one route, load it there. With Next.js, `next/dynamic` keeps it out of the first page load.
