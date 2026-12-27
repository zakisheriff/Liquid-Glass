---
title: "Building GlassTabDock: A Tab Bar That Folds Into Search"
slug: "building-glass-tab-dock"
date: "2026-12-08"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "How the search circle beside a tab bar opens into a field while the tabs shrink to a single icon."
tags: ["glass-tab-dock", "search", "tab-bar", "ios26", "accessibility"]
author: "Zaki Sheriff"
---

Many iOS 26 apps put search in its own glass circle at the end of the tab bar. Tap it and the two trade places: the circle opens into a field, and the tabs fold into one round button. `GlassTabDock` is that pair.

```tsx
<GlassTabDock
  items={tabs}
  activeIndex={tab}
  onChange={setTab}
  searchIcon={<Magnifier />}
  searchPlaceholder="Search songs"
  onSearch={setQuery}
  aria-label="Main"
/>
```

## Two States, One Row

Closed, it is a normal `GlassNav` with a circle beside it, and everything that bar can do still works. Open, you see three pieces: a coin with the icon of the tab you came from, the search field, and a close button.

The coin matters. It tells you where you will return to, and tapping it takes you there.

## The iPhone Keyboard

Safari on iOS only opens the keyboard if you focus the field *during* the tap. Wait for an animation to finish and focus it then, and the field looks ready but no keyboard appears.

So the input is always in the page, hidden and out of the tab order, and the dock focuses it in the same tap that starts the animation.

## Hidden Means Hidden

While search is open, the tabs are `inert`. While it is closed, the coin and the close button are. Neither the keyboard nor a screen reader can reach a control you cannot see.

Escape closes search, clears the text, and puts focus back on the search button.

## Controlled or Not

Leave out `searchValue` and the dock keeps the text itself, calling `onSearch` on every change. Pass it to control the text yourself.
