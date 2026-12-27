---
title: "Building GlassToolbar and GlassActionSheet"
slug: "building-glass-toolbar-and-action-sheet"
date: "2026-12-07"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "Buttons that share one piece of glass, and a button whose choices spring out of it."
tags: ["glass-toolbar", "glass-action-sheet", "popover", "accessibility", "ios26"]
author: "Zaki Sheriff"
---

These two solve neighbouring problems. A toolbar shows a few actions all the time. An action sheet hides them until you ask.

## GlassToolbar: One Piece of Glass

Three round buttons in a row look like three separate things. In iOS 26, related buttons share a single pill of glass, and that says they belong together.

```tsx
<GlassToolbar
  aria-label="Photo"
  items={[
    { label: 'Share', icon: <Share />, onSelect: share },
    { label: 'Favourite', icon: <Heart />, active: liked, onSelect: toggleLike },
    { label: 'Delete', icon: <Trash />, onSelect: remove },
  ]}
/>
```

- `label` is the text, or the accessible name when there is an icon.
- `active` marks a toggle as on, and tells screen readers.
- One item with an icon makes a circle.
- Heights are 36, 44, and 52 pixels, the same as `GlassButton`.

Press anywhere and the whole pill responds, since it is one object.

## GlassActionSheet: Out of the Button

On older iPhones an action sheet slid up from the bottom, far from what you tapped. In iOS 26 it springs out of the button itself, with an arrow pointing back at it. Version 5 works that way.

```tsx
<GlassActionSheet
  message="This photo will be deleted from all your devices."
  actions={[{ label: 'Delete Photo', role: 'destructive', onSelect: remove }]}
  destructive
>
  Delete
</GlassActionSheet>
```

It *is* the button. Other props, such as `variant` or `size`, go to the `GlassButton` it renders.

There is no Cancel button and no dimmed page. Tap outside or press Escape and it goes away. It opens above the button by default, and flips when there is no room.

## Which One to Use

- A few actions people use often: `GlassToolbar`.
- Confirming one action, or choosing how to do it: `GlassActionSheet`.
- A longer list of commands: `GlassMenu`.
- Something that must be answered before going on: `GlassAlert`.
